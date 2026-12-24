"""관리/디버깅 전용 엔드포인트.

일반 익명 사용자에게는 노출되지 않으며, 관리자 로그인(PIN 인증)을 통과한 세션에 한해
Google Drive 동기화, MCP 상태, 시스템 모니터링 정보를 제공합니다.
"""
import math
import os
import secrets
import threading
import time
from typing import Optional
from pydantic import BaseModel
from fastapi import APIRouter, HTTPException, Header, Request

from ..config import settings
from ..startup_env import env_problem
from ..services import auto_gen

router = APIRouter(prefix="/api/admin", tags=["admin"])

_LOOPBACK_HOSTS = {"localhost", "127.0.0.1", "::1", "0.0.0.0"}

# 메모리 기반 관리자 활성 세션 토큰 저장소 (단일 인스턴스)
_ACTIVE_ADMIN_TOKENS: dict[str, float] = {}  # 토큰 -> 만료 시각(_token_clock 기준)

# 토큰 유효기간: 발급 시점부터 절대값. 사용해도 연장하지 않는다.
ADMIN_TOKEN_TTL_SEC = 8 * 60 * 60

# 시험에서 monkeypatch 할 수 있도록 호출 시점에 모듈 속성으로 읽는다.
_token_clock = time.monotonic


def _get_admin_pin() -> str:
    # 코드 기본값 없음. 비었거나 옛 기본값이면 기동 단계(app.startup_env)에서 막힌다.
    return os.environ.get("ADMIN_PIN", "")


def _is_loopback(request: Request) -> bool:
    client_host = (request.client.host if request.client else "") or ""
    raw_host = request.headers.get("host", "")
    host = raw_host.split(":", 1)[0]
    return client_host in _LOOPBACK_HOSTS and host in _LOOPBACK_HOSTS


def _verify_admin(request: Request, x_admin_token: Optional[str] = Header(None)) -> bool:
    if _is_loopback(request):
        return True
    if x_admin_token:
        exp = _ACTIVE_ADMIN_TOKENS.get(x_admin_token)
        if exp is not None:
            if _token_clock() >= exp:
                _ACTIVE_ADMIN_TOKENS.pop(x_admin_token, None)
                return False
            return True
    return False


def require_admin(request: Request, x_admin_token: Optional[str] = Header(None)) -> None:
    """라우트 dependencies 용 관리자 가드. 통과하지 못하면 403."""
    if not _verify_admin(request, x_admin_token):
        raise HTTPException(403, "관리자 로그인이 필요한 기능입니다.")


class AdminLoginRequest(BaseModel):
    pin: str


class AdminLoginResponse(BaseModel):
    ok: bool
    token: Optional[str] = None
    msg: str


class _LoginRateLimiter:
    """IP 기준 관리자 로그인 시도 횟수 제한 (인메모리, 단일 인스턴스 전제).

    규칙: 같은 IP 에서 ``window_sec`` 안에 ``max_failures`` 번 실패하면 그 IP 를
    ``lockout_sec`` 동안 잠근다. 잠긴 동안에는 PIN 을 평가하지 않고 429 를 돌려준다
    (맞는 PIN 도 거부). 로그인에 성공하면 그 IP 의 실패 기록을 지운다.
    """

    def __init__(self, max_failures: int, window_sec: float, lockout_sec: float, clock=time.monotonic):
        self.max_failures = max_failures
        self.window_sec = window_sec
        self.lockout_sec = lockout_sec
        self.clock = clock
        self._lock = threading.Lock()
        # ip -> {"first": 첫 실패 시각, "count": 실패 횟수, "locked_until": 잠금 해제 시각}
        self._entries: dict = {}

    def _prune(self, now: float) -> None:
        expired = [
            ip for ip, e in self._entries.items()
            if e["locked_until"] <= now and now - e["first"] >= self.window_sec
        ]
        for ip in expired:
            del self._entries[ip]

    def _retry_after_locked(self, ip: str, now: float) -> int:
        e = self._entries.get(ip)
        if e and e["locked_until"] > now:
            return max(1, math.ceil(e["locked_until"] - now))
        return 0

    def _record_failure_locked(self, ip: str, now: float) -> None:
        e = self._entries.get(ip)
        if e is None or now - e["first"] >= self.window_sec:
            e = {"first": now, "count": 0, "locked_until": 0.0}
            self._entries[ip] = e
        e["count"] += 1
        if e["count"] >= self.max_failures:
            e["locked_until"] = now + self.lockout_sec
            # 잠금이 풀리면 처음부터 다시 센다.
            e["first"] = now + self.lockout_sec - self.window_sec
            e["count"] = 0

    def attempt(self, ip: str, verify) -> tuple:
        """잠금 확인 → ``verify()`` → 성공 시 초기화 / 실패 시 기록을 한 락 안에서 처리.

        동시 요청이 잠금 확인만 먼저 통과해 한도를 넘겨 시도하는 경합을 막는다.
        반환: ``(retry_after, ok)``. ``retry_after > 0`` 이면 잠김(verify 미호출).
        """
        with self._lock:
            now = self.clock()
            self._prune(now)
            retry_after = self._retry_after_locked(ip, now)
            if retry_after:
                return retry_after, False
            if verify():
                self._entries.pop(ip, None)
                return 0, True
            self._record_failure_locked(ip, now)
            return 0, False

    def clear(self) -> None:
        with self._lock:
            self._entries.clear()


ADMIN_LOGIN_MAX_FAILURES = 5
ADMIN_LOGIN_WINDOW_SEC = 15 * 60
ADMIN_LOGIN_LOCKOUT_SEC = 15 * 60

_login_limiter = _LoginRateLimiter(
    max_failures=ADMIN_LOGIN_MAX_FAILURES,
    window_sec=ADMIN_LOGIN_WINDOW_SEC,
    lockout_sec=ADMIN_LOGIN_LOCKOUT_SEC,
)


def _pin_matches(given: str, expected: str) -> bool:
    # 상수 시간 비교. str 그대로 넘기면 비ASCII 입력에서 TypeError 가 나므로 bytes 로 비교한다.
    return secrets.compare_digest(given.encode("utf-8"), expected.encode("utf-8"))


def _client_ip(request: Request) -> str:
    # 이 함수가 X-Forwarded-For 를 직접 읽지는 않지만, uvicorn 은 기본값
    # (proxy_headers=True, forwarded_allow_ips=127.0.0.1)으로 127.0.0.1 에서 온 요청의
    # X-Forwarded-For 값을 request.client.host 에 대신 넣어 준다. 그러면 IP 기준 잠금을
    # 헤더 위조로 우회할 수 있으므로 Dockerfile·docker-compose.yml 의 uvicorn 은
    # --no-proxy-headers 로 띄운다(앞단 프록시 없음). 실행 방식을 바꿀 때 이 옵션을 유지할 것.
    return (request.client.host if request.client else "") or "unknown"


@router.post("/login", response_model=AdminLoginResponse)
def admin_login(req: AdminLoginRequest, request: Request):
    """관리자 PIN 검증 후 세션 토큰 발급 (IP 기준 시도 횟수 제한)."""
    ip = _client_ip(request)
    expected_pin = _get_admin_pin()
    # 기동 검사를 우회한 경우(테스트 등)에도 빈 PIN 이나 옛 기본값으로는 로그인되지 않게 한다.
    pin_usable = env_problem("ADMIN_PIN") is None
    retry_after, ok = _login_limiter.attempt(ip, lambda: pin_usable and _pin_matches(req.pin, expected_pin))
    if retry_after:
        raise HTTPException(
            status_code=429,
            detail="로그인 시도가 너무 많습니다. 잠시 후 다시 시도해주세요.",
            headers={"Retry-After": str(retry_after)},
        )
    if ok:
        token = "adm_" + secrets.token_hex(16)
        _ACTIVE_ADMIN_TOKENS[token] = _token_clock() + ADMIN_TOKEN_TTL_SEC
        return AdminLoginResponse(ok=True, token=token, msg="관리자 인증에 성공하였습니다.")
    raise HTTPException(status_code=401, detail="관리자 PIN 번호가 올바르지 않습니다.")


@router.post("/logout")
def admin_logout(x_admin_token: Optional[str] = Header(None)):
    """관리자 세션 만료."""
    if x_admin_token:
        _ACTIVE_ADMIN_TOKENS.pop(x_admin_token, None)
    return {"ok": True, "msg": "로그아웃되었습니다."}


@router.get("/status")
def admin_status(request: Request, x_admin_token: Optional[str] = Header(None)):
    """관리자 전용 시스템 / 파이프라인 / MCP 상태 조회."""
    if not _verify_admin(request, x_admin_token):
        raise HTTPException(status_code=403, detail="관리자 로그인이 필요한 기능입니다.")

    try:
        from pipeline.gdrive_sync import find_local_gdrive_path
        gdrive = find_local_gdrive_path()
    except Exception:
        gdrive = None

    return {
        "ok": True,
        "is_admin": True,
        "gdrive_detected": bool(gdrive),
        "gdrive_path": gdrive,
        "mcp_configured": True,
        "auto_gen_enabled": settings.AUTO_GEN_ENABLED,
        "app_version": os.environ.get("APP_VERSION", "2.0.0-companion"),
    }


@router.post("/sync-gdrive")
def admin_sync_gdrive(request: Request, x_admin_token: Optional[str] = Header(None)):
    """관리자 전용 Google Drive 소스 패키지 수동 동기화 트리거."""
    if not _verify_admin(request, x_admin_token):
        raise HTTPException(status_code=403, detail="관리자 로그인이 필요합니다.")

    try:
        from pipeline.gdrive_sync import sync_all_packages_to_gdrive
        synced = sync_all_packages_to_gdrive()
        return {"ok": True, "synced_files": len(synced), "files": synced}
    except Exception as e:
        return {"ok": False, "error": str(e)}


@router.post("/auto-gen/run")
def auto_gen_run(request: Request):
    """수동 트리거: 즉시 1회 round 를 실행하고 결과 반환 (loopback 전용)."""
    if not _is_loopback(request):
        raise HTTPException(403, "loopback only")
    result = auto_gen.run_auto_round(
        limit=settings.AUTO_GEN_LIMIT_PER_ROUND,
        n_questions=settings.AUTO_GEN_QUESTIONS,
    )
    return {
        "interval_sec": settings.AUTO_GEN_INTERVAL_SEC,
        "enabled": settings.AUTO_GEN_ENABLED,
        **result,
    }
