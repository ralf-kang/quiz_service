"""Anthropic Claude wrapper. Graceful when API key absent.

루프백 디버깅 모드에서는 토큰이 없을 때 로컬 `claude` CLI 를 패스스루로 호출해
사용자의 Claude Code 세션을 그대로 재사용한다.
"""
import json
import logging
import os
import re
import shutil
import subprocess
import tempfile
import time
from typing import Optional

from ..config import settings

logger = logging.getLogger(__name__)

# 라우터에서 `Host:` 헤더를 보고 루프백 여부를 판정해 이 플래그를 켠다.
_loopback_request: bool = False

_SK_ANT_RE = re.compile(r"sk-ant-[A-Za-z0-9_\-]+")

# rc!=0 재시도에 원래 예산(LLM_CLI_TIMEOUT)을 통째로 다시 주지 않기 위한 하한.
# 1차 시도가 예산을 거의 다 쓴 뒤 실패해도 재시도가 0초를 받아 즉시 timeout 나는
# 것을 막는 용도 — HIGH-2 참고.
_MIN_RETRY_TIMEOUT = 30

# temperature/top_p/top_k 같은 sampling 파라미터를 비기본값으로 받으면 400 을
# 반환하는 모델 세대의 알려진 접두. Claude Sonnet 5, Opus 5, Opus 4.8/4.7,
# Fable 5 계열이 해당하며 claude-sonnet-4-6 이하 세대는 계속 지원한다.
# 목록에 없는(신규/미지) 모델은 안전하게 "지원한다"로 간주해 기존 호출을 막지
# 않는다 — 이 목록은 알려진 예외만 추적하는 용도다. 신규 모델이 나올 때마다
# 갱신이 필요하다.
_NO_SAMPLING_MODEL_PREFIXES = (
    "claude-sonnet-5",
    "claude-opus-5",
    "claude-opus-4-8",
    "claude-opus-4-7",
    "claude-fable-5",
)


def _supports_sampling(model: str) -> bool:
    """model 이 temperature/top_p/top_k 같은 sampling 파라미터를 지원하면 True.

    Sonnet 5, Opus 5, Opus 4.8/4.7, Fable 5 세대는 이 파라미터들을 비기본값으로
    넘기면 400 을 반환한다(해당 세대에서 샘플링 파라미터 자체가 제거됨).
    grader.py/verifier.py/explain_summarizer.py/scope_analyzer.py 는 채점·검증의
    결정론성을 노리고 의도적으로 temperature=0.0 을 쓰므로, 이 값 자체를 없애지
    않고 "지원하지 않는 모델일 때만 생략"하는 게이트로만 사용한다.
    """
    m = (model or "").strip().lower()
    return not m.startswith(_NO_SAMPLING_MODEL_PREFIXES)


def _redact(text: str, secrets: tuple = ()) -> str:
    """에러 메시지·로그에 토큰류가 섞여 들어가지 않도록 정제 후 400자로 자른다."""
    if not text:
        return ""
    cleaned = text
    for s in secrets:
        if s:
            cleaned = cleaned.replace(s, "[REDACTED]")
    cleaned = _SK_ANT_RE.sub("[REDACTED]", cleaned)
    return cleaned[:400]


class LLMUnavailableError(RuntimeError):
    """Raised when the Anthropic API key is not configured."""


def set_loopback(flag: bool) -> None:
    """현재 처리 중인 요청이 루프백에서 들어왔는지 표시 (요청별 컨텍스트 변수 대용 — 단일 프로세스 단일 호출 가정)."""
    global _loopback_request
    _loopback_request = bool(flag)


def _claude_cli_passthrough(
    system: str, user: str, max_tokens: int, oauth_token: str
) -> tuple[Optional[str], Optional[dict]]:
    """`claude -p` 비대화형 모드 호출.

    프롬프트는 argv 가 아니라 stdin 으로 전달한다.

    oauth_token: CLAUDE_CODE_OAUTH_TOKEN 값 — env 에 명시적으로 주입해 컨테이너·스케줄러
    양 경로 모두 인증이 보장되게 한다. ANTHROPIC_API_KEY 는 충돌 방지를 위해 unset.

    max_tokens: CLI 경로에는 대응 옵션이 없어 이 함수 안에서는 사용되지 않는다.
    quiz_gen.py 가 난이도별로 계산해 넘기는 12000/9000/6000/4096 티어링은
    oauth(CLI 패스스루) 경로에서는 전부 무시된다 — api-key(SDK) 경로에서만 반영된다.

    반환: (text, failure) 튜플.
      * 성공 시 (응답 텍스트, None)
      * 실패 시 (None, failure) — failure 는
        {"reason": "not_found"|"timeout"|"nonzero"|"empty"|"exception",
         "detail": str, "elapsed": float, "returncode": Optional[int]}
        call_claude 가 reason 별로 서로 다른 한국어 메시지를 만든다.
    """
    try:
        cli = shutil.which("claude")
        timeout = settings.LLM_CLI_TIMEOUT
    except OSError as e:
        # LOW-1: PATH 탐색/설정 접근에서 나는 드문 OSError 를 잡아 503(LLMUnavailableError)
        # 로 변환한다 — 여기서 안 잡으면 call_claude 밖으로 새어나가 500 으로 노출된다.
        return None, {
            "reason": "exception",
            "detail": _redact(f"{type(e).__name__}: {e}", (oauth_token,)),
            "elapsed": 0.0, "returncode": None,
        }
    if not cli:
        return None, {"reason": "not_found", "detail": "", "elapsed": 0.0, "returncode": None}

    prompt = f"{system}\n\n---\n\n{user}"
    env = os.environ.copy()
    env["CLAUDE_CODE_OAUTH_TOKEN"] = oauth_token
    env.pop("ANTHROPIC_API_KEY", None)
    env.setdefault("CI", "1")  # 일부 CLI 가 비대화형 출력으로 전환

    # cwd 고정: `claude -p` 는 cwd 에서 위로 올라가며 CLAUDE.md 를 자동 탐색하고
    # .claude/settings.json 의 훅(UserPromptSubmit 등)도 로드한다. Dockerfile 의
    # `COPY . .` 로 이 프로젝트 자체의 CLAUDE.md/.claude/(어드바이저 라우팅 룰북 +
    # 훅)가 /app 에 그대로 들어가 있고, 이 프로세스가 부모 uvicorn 의 cwd(/app)를
    # 물려받으므로 CLI 가 "나는 어드바이저다" 페르소나 + 훅을 뒤집어쓴다. 매번은
    # 아니지만(운영 확인: 정상 2회 후 1회 오염) 출제 프롬프트를 코딩 작업 지시로
    # 오해해 문항 JSON 대신 메타 분석을 반환하는 확률적 오염이 발생했다(422 파싱
    # 실패). 이 호출 경로는 프롬프트를 stdin 으로만 받고 도구 사용이 없는
    # 1-turn 호출이라 /app 가 전혀 필요 없다 — 프로젝트와 무관한 임시 디렉터리로
    # cwd 를 고정해 CLAUDE.md 탐색 경로 자체를 끊는다.
    # `--bare` 는 쓰지 않는다: CLAUDE.md 자동탐색은 꺼지지만 OAuth/keychain 인증을
    # 완전히 무시하고 ANTHROPIC_API_KEY/apiKeyHelper 만 허용하므로, 구독 OAuth
    # 토큰(CLAUDE_CODE_OAUTH_TOKEN)을 쓰는 이 서비스의 인증 방식과 정면 충돌한다.
    cli_cwd = tempfile.gettempdir()
    if not (os.path.isdir(cli_cwd) and os.access(cli_cwd, os.W_OK)):
        logger.warning(
            "CLI 패스스루용 임시 cwd(%s) 를 쓸 수 없어 cwd 지정 없이 진행합니다 "
            "(CLAUDE.md 자동탐색 오염 방어가 비활성화됨).", cli_cwd,
        )
        cli_cwd = None

    t0 = time.monotonic()

    def _run(args):
        """subprocess.run 을 감싸 (CompletedProcess|None, timed_out, exc) 로 정규화."""
        try:
            proc = subprocess.run(
                args,
                input=prompt,
                capture_output=True,
                text=True,
                timeout=timeout,
                env=env,
                cwd=cli_cwd,
            )
            return proc, False, None
        except subprocess.TimeoutExpired:
            return None, True, None
        except Exception as e:  # 예: BrokenPipeError 등 예기치 못한 subprocess 예외
            return None, False, e

    proc, timed_out, exc = _run(
        [cli, "-p", "--model", settings.ANTHROPIC_MODEL, "--output-format", "text"]
    )

    if timed_out:
        return None, {
            "reason": "timeout", "detail": "",
            "elapsed": time.monotonic() - t0, "returncode": None,
        }
    if exc is not None:
        return None, {
            "reason": "exception",
            "detail": _redact(f"{type(exc).__name__}: {exc}", (oauth_token,)),
            "elapsed": time.monotonic() - t0, "returncode": None,
        }

    if proc.returncode != 0:
        # 일부 옵션이 안 맞을 수 있으니 최소 옵션으로 재시도
        logger.warning(
            "claude CLI 1차 호출 실패 (rc=%s): %s — 최소 옵션으로 재시도",
            proc.returncode, _redact(proc.stderr or "", (oauth_token,)),
        )
        # HIGH-2: 공유 데드라인. 재시도가 LLM_CLI_TIMEOUT 예산을 통째로 다시 받으면
        # 호출당 최악값이 1차+재시도=1800초가 되고, quiz_gen.py 가 call_claude 를
        # 생성 흐름에서 2회 호출하므로 /generate 한 건이 최대 3600초까지 늘어나
        # DB 커넥션(app/db.py 기본 pool_size=5+overflow=10)을 그만큼 오래 묶는다.
        # 1차 시도가 소비한 시간을 빼서 재시도에 남은 예산만 준다 — 단, 0초에
        # 가까운 값을 주면 재시도가 시작하자마자 timeout 나므로 최소 하한을 둔다.
        elapsed_before_retry = time.monotonic() - t0
        timeout = max(_MIN_RETRY_TIMEOUT, settings.LLM_CLI_TIMEOUT - elapsed_before_retry)
        proc2, timed_out2, exc2 = _run([cli, "-p"])
        if timed_out2:
            return None, {
                "reason": "timeout", "detail": "",
                "elapsed": time.monotonic() - t0, "returncode": None,
            }
        if exc2 is not None:
            return None, {
                "reason": "exception",
                "detail": _redact(f"{type(exc2).__name__}: {exc2}", (oauth_token,)),
                "elapsed": time.monotonic() - t0, "returncode": None,
            }
        proc = proc2
        if proc.returncode != 0:
            # 재시도(최종 시도)의 returncode/stderr 를 보고한다.
            return None, {
                "reason": "nonzero",
                "detail": _redact(proc.stderr or "", (oauth_token,)),
                "elapsed": time.monotonic() - t0, "returncode": proc.returncode,
            }

    elapsed = time.monotonic() - t0
    out = (proc.stdout or "").strip()
    if not out:
        return None, {"reason": "empty", "detail": "", "elapsed": elapsed, "returncode": proc.returncode}
    return out, None


def _client():
    from . import auth

    token = auth.get_token()
    if not token:
        raise LLMUnavailableError(
            "Claude 인증이 필요합니다. 화면 우측 상단의 'Claude 로그인' 버튼으로 키를 등록하세요."
        )
    import anthropic
    return anthropic.Anthropic(api_key=token)


def call_claude(system: str, user: str, max_tokens: int = 4096, temperature: float = 0.4) -> str:
    """LLM 호출 — 토큰 종류에 따라 경로를 선택한다.

    * oauth (sk-ant-oat 또는 CLAUDE_CODE_OAUTH_TOKEN 환경변수):
        → `_claude_cli_passthrough` 사용 (구독 인증, 루프백 여부 무관).
        auto_gen 스케줄러 포함 모든 경로에서 동작.
    * api-key (sk-ant-api03):
        → Anthropic Python SDK (_client) 사용.
    * 토큰 없음:
        → LLMUnavailableError.

    _loopback_request / set_loopback 플래그는 하위 호환성을 위해 유지되나
    새 라우팅에서는 참조하지 않는다.
    """
    from . import auth

    token = auth.get_token()
    kind = auth._classify(token) if token else None

    # oauth 토큰(구독) → CLI 패스스루 (루프백·스케줄러 모두 동일 경로)
    if kind == "oauth" or (token and os.environ.get("CLAUDE_CODE_OAUTH_TOKEN", "").strip()):
        effective_token = os.environ.get("CLAUDE_CODE_OAUTH_TOKEN", "").strip() or token
        out, failure = _claude_cli_passthrough(system, user, max_tokens, oauth_token=effective_token)
        if failure is None:
            return out

        reason = failure["reason"]
        elapsed = failure.get("elapsed", 0.0)
        detail = failure.get("detail", "")
        returncode = failure.get("returncode")

        if reason == "not_found":
            # PATH/토큰 문제가 실제 원인인 유일한 분기 — 나머지는 CLI 는 찾았지만 실행이
            # 실패한 경우라 이 메시지를 재사용하면 오진이 된다.
            logger.error("claude CLI 를 PATH 에서 찾을 수 없습니다.")
            raise LLMUnavailableError(
                "claude CLI 패스스루 호출에 실패했습니다. 컨테이너에 `claude` 가 PATH 에 있고 "
                "CLAUDE_CODE_OAUTH_TOKEN 이 올바르게 주입되었는지 확인하세요."
            )
        if reason == "timeout":
            logger.error(
                "claude CLI 패스스루 타임아웃 (%.1fs, 제한 %ss)", elapsed, settings.LLM_CLI_TIMEOUT
            )
            # 실제 subprocess 타임아웃은 항상 설정된 제한 시간에서 발생하므로
            # (elapsed 는 측정 오차가 섞일 수 있어) 메시지에는 설정값을 쓴다.
            raise LLMUnavailableError(
                f"LLM 생성 시간이 {settings.LLM_CLI_TIMEOUT}초를 초과했습니다. "
                "문항 수나 난이도를 낮추거나 잠시 후 다시 시도하세요."
            )
        if reason == "empty":
            logger.error(
                "claude CLI 가 빈 응답을 반환했습니다 (rc=%s, %.1fs)", returncode, elapsed
            )
            raise LLMUnavailableError(
                "LLM 이 빈 응답을 반환했습니다. 잠시 후 다시 시도하세요."
            )
        if reason == "nonzero":
            # MED-1: subprocess 는 os.environ.copy() 를 상속하므로 stderr 에
            # DATABASE_URL·내부 경로·호스트명 등이 섞여 나올 수 있다. 상세는
            # 서버 로그에만 남기고, 브라우저로 가는 메시지는 일반화한다.
            logger.error(
                "claude CLI 호출 실패 (rc=%s, %.1fs): %s", returncode, elapsed, detail
            )
            raise LLMUnavailableError(
                f"claude CLI 호출이 실패했습니다 (종료 코드 {returncode}). "
                "서버 로그를 확인하세요."
            )
        # reason == "exception" — subprocess 실행 자체에서 예기치 못한 예외가 발생한 경우.
        # MED-1b: LOW-1 이 shutil.which/settings 접근의 OSError 를 이 분기로 흘려보내면서
        # PermissionError 같은 파일시스템 경로·errno 가 섞인 문자열이 생길 수 있다.
        # MED-1 과 동일하게 상세는 로그에만 남기고 사용자 메시지는 일반화한다.
        logger.error("claude CLI 호출 중 예외 발생 (%.1fs): %s", elapsed, detail)
        raise LLMUnavailableError(
            "claude CLI 호출 중 예기치 못한 오류가 발생했습니다. 서버 로그를 확인하세요."
        )

    # api-key → SDK 경로
    if kind in ("api-key", "unknown") and token:
        import anthropic

        client = _client()
        create_kwargs = {
            "model": settings.ANTHROPIC_MODEL,
            "max_tokens": max_tokens,
            "system": system,
            "messages": [{"role": "user", "content": user}],
        }
        # HIGH-1: Claude Sonnet 5 등 신세대 모델은 temperature/top_p/top_k 를
        # 비기본값으로 받으면 400 을 반환한다. temperature 자체를 없애면
        # grader.py/verifier.py 등이 의도한 temperature=0.0 결정론성이 구세대
        # 모델에서도 사라지므로, 미지원 모델일 때만 인자에서 뺀다(게이트).
        if _supports_sampling(settings.ANTHROPIC_MODEL):
            create_kwargs["temperature"] = temperature
        else:
            logger.debug(
                "모델 %s 는 sampling 파라미터를 지원하지 않아 temperature=%.2f 를 "
                "생략합니다 (호출부가 결정론성을 기대했다면 이 모델에서는 보장되지 "
                "않습니다).",
                settings.ANTHROPIC_MODEL, temperature,
            )
        try:
            msg = client.messages.create(**create_kwargs)
        except anthropic.AuthenticationError as e:
            raise LLMUnavailableError(
                "Claude 인증 실패: API 키가 올바르지 않거나 권한이 없습니다. 우측 상단 [Claude 로그인] 으로 다시 등록하세요."
            ) from e
        except anthropic.RateLimitError as e:
            raise LLMUnavailableError(
                "Claude API 호출 한도에 도달했습니다. 잠시 후 다시 시도하세요."
            ) from e
        except anthropic.APIConnectionError as e:
            raise LLMUnavailableError(
                "Claude API 서버에 연결할 수 없습니다. 네트워크를 확인하세요."
            ) from e
        except anthropic.APIStatusError as e:
            raise LLMUnavailableError(
                f"Claude API 오류 ({e.status_code}): {getattr(e, 'message', str(e))}"
            ) from e

        parts = []
        for block in msg.content:
            if getattr(block, "type", None) == "text":
                parts.append(block.text)
        return "".join(parts).strip()

    # 토큰 없음
    raise LLMUnavailableError(
        "Claude 인증이 필요합니다. 화면 우측 상단의 'Claude 로그인' 버튼으로 키를 등록하세요."
    )


def parse_json_block(text: str) -> Optional[dict | list]:
    """Pull the first JSON object/array out of a model response."""
    if not text:
        return None

    # Strip ```json fences
    cleaned = text.strip()
    if cleaned.startswith("```"):
        cleaned = cleaned.strip("`")
        if cleaned.lower().startswith("json"):
            cleaned = cleaned[4:]
        cleaned = cleaned.strip()

    try:
        return json.loads(cleaned)
    except Exception:
        pass

    # Fallback: scan for the first balanced { ... } or [ ... ]
    for opener, closer in (("{", "}"), ("[", "]")):
        start = cleaned.find(opener)
        if start < 0:
            continue
        depth = 0
        for i in range(start, len(cleaned)):
            ch = cleaned[i]
            if ch == opener:
                depth += 1
            elif ch == closer:
                depth -= 1
                if depth == 0:
                    candidate = cleaned[start : i + 1]
                    try:
                        return json.loads(candidate)
                    except Exception:
                        break
    return None
