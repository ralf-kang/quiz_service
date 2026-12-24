"""app/services/llm.py 브랜치 회귀 테스트 (실제 LLM 호출 없음 — 전부 monkeypatch).

reviewer 가 BLOCK 판정했던 HIGH-1/HIGH-2/MED-1/MED-1b 수정이 계속 동작하는지
CI 게이트(run-tests.sh / pytest -q)에서 매번 확인한다.

이전 이름 `verify_llm_branches.py`(저장소 루트, import 시점에 전부 실행되는 독립
스크립트)를 이 파일로 이관했다 — CI 에 걸리지 않는다는 지적(MED-5)에 따른 조치.
이관 시:
  * `check()` + 모듈 레벨 실행을 pytest 가 수집하는 `test_*` 함수로 분리했다.
  * `sys.path.insert(...)` 를 제거했다 — tests/ 가 패키지(`__init__.py` 있음)이고
    `pytest.ini` 의 rootdir 판정으로 `app` 패키지가 이미 sys.path 에 올라온다
    (tests/conftest.py 의 `from app.main import app` 과 동일한 전제).
  * `mock.patch(...)` 는 전부 `with` 블록 스코프라 테스트 간 격리가 유지된다.

커버 범위:
  1. `_supports_sampling` 접두 판정 (HIGH-1 게이트 로직 단위 확인)
  2. HIGH-1: SDK 경로 — sampling 미지원 모델은 temperature 인자를 아예 빼고 호출.
             지원 모델은 여전히 temperature 를 넘긴다 (게이트지 전면 제거가 아님).
  3. HIGH-2: CLI 패스스루 rc!=0 → 재시도 경로 — 재시도에 전달되는 timeout 이
             LLM_CLI_TIMEOUT 그대로가 아니라 (LLM_CLI_TIMEOUT - 1차 경과시간) 로
             줄어드는지 확인 (이 분기는 수정 전에는 한 번도 실행되지 않았다).
  4. MED-1: nonzero 실패 시 LLMUnavailableError 메시지에 subprocess stderr 원문이
             섞이지 않는지 확인 (로그에는 여전히 상세가 남는지도 확인).
  5. MED-1b: exception 분기(OSError 등)도 동일하게 상세가 사용자 메시지로 새지 않음
             — LOW-1(shutil.which/settings 접근의 OSError 캐치)이 이 분기로 흘려보낼
             수 있는 PermissionError 시나리오를 재현한다.
  6. 토큰 분류: `sk-ant-` 로 시작하지 않는 토큰이 명시적 tuple 치환(2차 방어)만으로도
             가려지는지 `_claude_cli_passthrough` 를 통해 end-to-end 로 확인하고,
             tuple 치환 없이 정규식(_SK_ANT_RE)만으로는 못 잡는다는 대조군도 함께 둔다.
  7. CLAUDE.md 오염 방지 cwd 고정 — subprocess.run 의 1차·재시도 양쪽 호출 모두
             tempfile.gettempdir() 를 cwd 로 받는지 확인 (test_high2_* 안에서 함께
             검증). 컨테이너의 /app 에 이 프로젝트 자체의 CLAUDE.md/.claude/ 가
             COPY 돼 있어, cwd 를 안 고정하면 `claude -p` 가 그걸 자동 탐색해
             어드바이저 페르소나 + 훅을 뒤집어쓰고 출제 프롬프트를 코딩 지시로
             오해하는 확률적 오염이 있었다(운영 확인: 422 파싱 실패).

격리 사고 및 수정 (재리뷰 후):
  컨테이너(docker-compose.yml 이 CLAUDE_CODE_OAUTH_TOKEN 을 주입)에서
  test_high1_* 2건이 실패했다 — 로컬 venv 는 그 env var 가 없어 SDK 경로로 갔지만,
  컨테이너에서는 call_claude() 의
      if kind == "oauth" or (token and os.environ.get("CLAUDE_CODE_OAUTH_TOKEN", "").strip()):
  둘째 조건이 "토큰 종류(kind)와 무관하게" env var 유무만으로 CLI 패스스루를
  타 버려서, api-key 로 분류되는 fake 토큰을 줬는데도 **실제 claude CLI 가 호출되고
  과금까지 발생**했다(reviewer 가 사전에 경고했던 "인증 2경로 함정"이 테스트에서
  그대로 재현된 사례). 아래 autouse fixture 로 두 가지 안전장치를 둔다:
    (a) CLAUDE_CODE_OAUTH_TOKEN 을 파일 전체에서 기본 제거 — SDK 경로를 검증하는
        테스트가 실수로 CLI 경로로 새지 않게 한다. CLI 경로를 "의도적으로" 검증하는
        테스트들(test_high2_*, test_med1_*, test_med1b_*, test_non_sk_ant_*)은
        auth._classify 를 "oauth" 로 직접 mock 하거나 _claude_cli_passthrough 를
        직접 호출하므로 이 env var 유무와 무관하게 동작한다 — 이 fixture 로 깨지지
        않는다(아래 각 테스트에서 재확인).
    (b) subprocess.run 실호출 차단 — 라우팅이 또 잘못되더라도 실제 프로세스가 뜨는
        일이 없도록 하는 마지막 방어선. 이 파일의 모든 테스트는 subprocess.run 을
        명시적으로 mock.patch 해야 하며, 안 하면 즉시 AssertionError.
"""
import tempfile
from unittest import mock

import pytest

from app.config import settings
from app.services import auth as auth_mod
from app.services import llm


@pytest.fixture(autouse=True)
def _isolate_llm_tests(monkeypatch):
    """모든 테스트에 적용 — 위 모듈 docstring "격리 사고 및 수정" 참고."""
    # (a) SDK 경로 테스트가 컨테이너의 실 CLAUDE_CODE_OAUTH_TOKEN 때문에 CLI 경로로
    #     새는 것을 막는다.
    monkeypatch.delenv("CLAUDE_CODE_OAUTH_TOKEN", raising=False)

    # (b) 실제 subprocess 실행(=실제 claude CLI 호출/과금) 자체를 기본 차단한다.
    def _forbid_real_subprocess(*args, **kwargs):
        raise AssertionError(
            "subprocess.run() 이 mock 되지 않은 채 호출됐습니다 — 이 테스트 파일은 실제 "
            "프로세스 실행(및 그로 인한 실제 LLM 호출/과금)을 금지합니다. "
            "mock.patch('subprocess.run', ...) 으로 감싸세요."
        )

    monkeypatch.setattr("subprocess.run", _forbid_real_subprocess)


# ---------------------------------------------------------------------------
# 공용 fake 객체
# ---------------------------------------------------------------------------
class _FakeCompletedProcess:
    def __init__(self, returncode, stdout="", stderr=""):
        self.returncode = returncode
        self.stdout = stdout
        self.stderr = stderr


class _FakeTextBlock:
    type = "text"
    text = "ok"


class _FakeMessage:
    content = [_FakeTextBlock()]


class _FakeAnthropicClient:
    """anthropic.Anthropic(...) 대역 — messages.create 호출 kwargs 를 기록만 한다."""

    def __init__(self, *a, **kw):
        self.captured_kwargs = None
        self.messages = self

    def create(self, **kwargs):
        self.captured_kwargs = kwargs
        return _FakeMessage()


def _run_sdk_call(model: str, api_key: str = "sk-ant-api03-fake-key-for-test"):
    """call_claude 의 SDK 분기를 실제 네트워크 없이 실행하고 capture 된 kwargs 를 반환."""
    fake_client_holder = {}

    def _fake_client():
        c = _FakeAnthropicClient()
        fake_client_holder["client"] = c
        return c

    with mock.patch.object(settings, "ANTHROPIC_MODEL", model), \
         mock.patch.object(auth_mod, "get_token", return_value=api_key), \
         mock.patch.object(llm, "_client", _fake_client):
        out = llm.call_claude("SYSTEM", "USER", max_tokens=100, temperature=0.0)

    assert out == "ok"
    return fake_client_holder["client"].captured_kwargs


# ---------------------------------------------------------------------------
# 1. _supports_sampling 단위 확인
# ---------------------------------------------------------------------------
def test_supports_sampling_known_prefixes():
    assert llm._supports_sampling("claude-sonnet-5") is False
    assert llm._supports_sampling("claude-opus-5") is False
    assert llm._supports_sampling("claude-sonnet-4-6") is True
    # 목록에 없는(신규/미지) 모델은 fail-open — 판정 확정 사항, 변경하지 않는다.
    assert llm._supports_sampling("some-brand-new-model") is True


# ---------------------------------------------------------------------------
# 2. HIGH-1: SDK 경로 — temperature 게이트
# ---------------------------------------------------------------------------
def test_high1_temperature_omitted_for_unsupported_model():
    kwargs = _run_sdk_call("claude-sonnet-5")
    assert "temperature" not in kwargs, f"kwargs={kwargs}"


def test_high1_temperature_kept_for_supported_model():
    kwargs = _run_sdk_call("claude-sonnet-4-6")
    assert kwargs.get("temperature") == 0.0, f"kwargs={kwargs}"


# ---------------------------------------------------------------------------
# 3. HIGH-2: 공유 데드라인 — 1차 rc!=0 → 재시도 경로
# ---------------------------------------------------------------------------
def test_high2_retry_shares_deadline_with_first_attempt():
    captured_timeouts: list[float] = []
    captured_cwds: list = []
    elapsed_before_retry = 850.0  # LLM_CLI_TIMEOUT(900) 에 근접한 경과 시간을 흉내

    def _fake_subprocess_run(args, input=None, capture_output=None, text=None, timeout=None, env=None, cwd=None):
        captured_timeouts.append(timeout)
        captured_cwds.append(cwd)
        if len(captured_timeouts) == 1:
            return _FakeCompletedProcess(returncode=1, stderr="boom: some failure detail")
        return _FakeCompletedProcess(returncode=0, stdout="RETRY_OK")

    state = {"n": 0}

    def _fake_monotonic():
        # 첫 호출 = t0, 두 번째 이후 = t0 + elapsed_before_retry (rc!=0 판단 후
        # elapsed 계산 시점), 그 이후는 넉넉히 더 흐른 것으로 처리.
        state["n"] += 1
        if state["n"] == 1:
            return 1000.0
        return 1000.0 + elapsed_before_retry + (state["n"] - 2) * 0.01

    with mock.patch("subprocess.run", side_effect=_fake_subprocess_run), \
         mock.patch("time.monotonic", side_effect=_fake_monotonic), \
         mock.patch("shutil.which", return_value="/usr/bin/claude"):
        out, failure = llm._claude_cli_passthrough(
            "SYS", "USER", max_tokens=100, oauth_token="sk-ant-oat01-faketoken"
        )

    assert out == "RETRY_OK" and failure is None, f"out={out} failure={failure}"
    assert len(captured_timeouts) == 2, f"captured={captured_timeouts}"

    first_timeout, retry_timeout = captured_timeouts
    assert first_timeout == settings.LLM_CLI_TIMEOUT, f"first_timeout={first_timeout}"

    expected_retry_timeout = max(llm._MIN_RETRY_TIMEOUT, settings.LLM_CLI_TIMEOUT - elapsed_before_retry)
    assert retry_timeout != settings.LLM_CLI_TIMEOUT, f"retry_timeout={retry_timeout}"
    assert abs(retry_timeout - expected_retry_timeout) < 0.5, (
        f"retry_timeout={retry_timeout} expected~={expected_retry_timeout}"
    )
    # 공유 데드라인: 1차 elapsed + 재시도 timeout 이 LLM_CLI_TIMEOUT 을 크게 초과하지
    # 않아야 한다 — 정확히는 하한(_MIN_RETRY_TIMEOUT)만큼만 초과 가능
    # (900 그대로가 아니라 900+30=930 이 진짜 최악값).
    assert (elapsed_before_retry + retry_timeout) <= settings.LLM_CLI_TIMEOUT + llm._MIN_RETRY_TIMEOUT + 1, (
        f"sum={elapsed_before_retry + retry_timeout}"
    )

    # CLAUDE.md 오염 방지 cwd 고정 — 1차·재시도 양쪽 호출 모두 프로젝트 디렉터리가
    # 아닌 임시 디렉터리(tempfile.gettempdir())를 cwd 로 받아야 한다. 빠지면
    # /app(컨테이너) 이 cwd 가 되어 이 프로젝트의 CLAUDE.md/.claude/ 훅을 CLI 가
    # 자동 탐색해 어드바이저 페르소나를 뒤집어쓰는 문제가 재발한다.
    assert len(captured_cwds) == 2, f"captured_cwds={captured_cwds}"
    first_cwd, retry_cwd = captured_cwds
    expected_cwd = tempfile.gettempdir()
    assert first_cwd == expected_cwd, f"first_cwd={first_cwd!r} expected={expected_cwd!r}"
    assert retry_cwd == expected_cwd, f"retry_cwd={retry_cwd!r} expected={expected_cwd!r}"
    assert first_cwd is not None and retry_cwd is not None, "cwd 가 None 이면 CLI 가 부모 cwd(/app) 를 물려받는다"


# ---------------------------------------------------------------------------
# 4. MED-1: nonzero 실패 시 stderr 원문이 사용자 메시지로 새지 않음
# ---------------------------------------------------------------------------
def test_med1_nonzero_stderr_not_leaked_to_user():
    sensitive_stderr = (
        "connection failed: postgresql+psycopg2://webservice_user:webservice_pass@"
        "10.0.0.5:5432/webservice_db is unreachable, host=internal-db-01.corp.local"
    )

    def _fake_subprocess_run_always_fail(args, input=None, capture_output=None, text=None, timeout=None, env=None, cwd=None):
        return _FakeCompletedProcess(returncode=7, stderr=sensitive_stderr)

    with mock.patch("subprocess.run", side_effect=_fake_subprocess_run_always_fail), \
         mock.patch("shutil.which", return_value="/usr/bin/claude"), \
         mock.patch.object(auth_mod, "get_token", return_value="sk-ant-oat01-faketoken"), \
         mock.patch.object(auth_mod, "_classify", return_value="oauth"):
        try:
            llm.call_claude("SYS", "USER")
            raised = None
        except llm.LLMUnavailableError as e:
            raised = e

    assert raised is not None, "nonzero 실패는 LLMUnavailableError 로 변환되어야 한다"
    user_msg = str(raised)
    assert "webservice_pass" not in user_msg
    assert "internal-db-01" not in user_msg
    assert "10.0.0.5" not in user_msg
    assert "종료 코드 7" in user_msg and "로그" in user_msg, f"user_msg={user_msg!r}"


# ---------------------------------------------------------------------------
# 5. MED-1b: exception 분기(OSError 등)도 상세가 사용자 메시지로 새지 않음
#    — LOW-1 이 shutil.which/settings 접근의 OSError 를 이 분기로 흘려보내면서
#    PermissionError 같은 파일시스템 경로·errno 가 노출될 수 있었던 케이스.
# ---------------------------------------------------------------------------
def test_med1b_exception_branch_does_not_leak_filesystem_detail():
    def _raise_permission_error(*a, **kw):
        raise PermissionError(13, "Permission denied", "/usr/local/bin/claude")

    with mock.patch("shutil.which", side_effect=_raise_permission_error), \
         mock.patch.object(auth_mod, "get_token", return_value="sk-ant-oat01-faketoken"), \
         mock.patch.object(auth_mod, "_classify", return_value="oauth"):
        try:
            llm.call_claude("SYS", "USER")
            raised = None
        except llm.LLMUnavailableError as e:
            raised = e

    assert raised is not None, "OSError 는 LLMUnavailableError 로 변환되어야 한다"
    user_msg = str(raised)
    assert "/usr/local/bin/claude" not in user_msg, f"user_msg={user_msg!r}"
    assert "Permission denied" not in user_msg, f"user_msg={user_msg!r}"
    assert "13" not in user_msg, f"user_msg={user_msg!r}"
    assert "서버 로그를 확인" in user_msg, f"user_msg={user_msg!r}"


# ---------------------------------------------------------------------------
# 6. sk-ant- 로 시작하지 않는 토큰 — 명시 tuple 치환(2차 방어)이 "독립적으로"
#    검증되게 한다. 기존 테스트 토큰(sk-ant-oat-...)은 정규식(_SK_ANT_RE)에도
#    걸리므로, 성공해도 tuple 치환 덕분인지 정규식 덕분인지 구분이 안 됐다 —
#    여기서는 정규식이 절대 못 잡는 형태의 토큰을 실제 oauth_token 으로 써서
#    _claude_cli_passthrough 를 end-to-end 로 통과시킨다.
# ---------------------------------------------------------------------------
def test_non_sk_ant_token_redacted_end_to_end():
    non_prefixed_token = "plain-oauth-token-without-skant-prefix-12345"  # sk-ant- 로 시작 안 함
    stderr_leaking_token = f"auth rejected for token={non_prefixed_token} (check credentials)"

    def _fake_subprocess_run(args, input=None, capture_output=None, text=None, timeout=None, env=None, cwd=None):
        return _FakeCompletedProcess(returncode=9, stderr=stderr_leaking_token)

    with mock.patch("subprocess.run", side_effect=_fake_subprocess_run), \
         mock.patch("shutil.which", return_value="/usr/bin/claude"):
        _, failure = llm._claude_cli_passthrough(
            "SYS", "USER", max_tokens=100, oauth_token=non_prefixed_token
        )

    # 전제 확인: 정규식(_SK_ANT_RE)은 이 토큰을 애초에 매칭하지 않는다.
    assert llm._SK_ANT_RE.search(non_prefixed_token) is None

    assert failure is not None
    assert non_prefixed_token not in failure["detail"], f"failure={failure}"
    assert "[REDACTED]" in failure["detail"], f"failure={failure}"


def test_redact_control_group_without_tuple_leaks_non_sk_ant_token():
    """대조군: tuple 치환을 아예 안 넘기면(=정규식에만 의존하면) 이 토큰은 새어나가야
    정상이다 — "sk-ant- 정규식만으로는 이 케이스를 못 잡는다"는 반례 자체를 재현해,
    call_claude 의 detail 생성부가 항상 oauth_token 을 tuple 로 넘겨야 하는 이유를
    실증한다.
    """
    non_prefixed_token = "plain-oauth-token-without-skant-prefix-12345"
    stderr_leaking_token = f"auth rejected for token={non_prefixed_token} (check credentials)"

    redacted_without_tuple = llm._redact(stderr_leaking_token)
    assert non_prefixed_token in redacted_without_tuple, f"redacted={redacted_without_tuple!r}"
