"""관리/디버깅 전용 엔드포인트.

일반 익명 사용자에게는 노출되지 않으며, 관리자 로그인(PIN 인증)을 통과한 세션에 한해
Google Drive 동기화, MCP 상태, 시스템 모니터링 정보를 제공합니다.
"""
import os
import secrets
from typing import Optional
from pydantic import BaseModel
from fastapi import APIRouter, HTTPException, Header, Request

from ..config import settings
from ..services import auto_gen

router = APIRouter(prefix="/api/admin", tags=["admin"])

_LOOPBACK_HOSTS = {"localhost", "127.0.0.1", "::1", "0.0.0.0"}

# 메모리 기반 관리자 활성 세션 토큰 저장소 (단일 인스턴스)
_ACTIVE_ADMIN_TOKENS = set()


def _get_admin_pin() -> str:
    return os.environ.get("ADMIN_PIN", "admin1234")


def _is_loopback(request: Request) -> bool:
    client_host = (request.client.host if request.client else "") or ""
    raw_host = request.headers.get("host", "")
    host = raw_host.split(":", 1)[0]
    return client_host in _LOOPBACK_HOSTS and host in _LOOPBACK_HOSTS


def _verify_admin(request: Request, x_admin_token: Optional[str] = Header(None)) -> bool:
    if _is_loopback(request):
        return True
    if x_admin_token and x_admin_token in _ACTIVE_ADMIN_TOKENS:
        return True
    return False


class AdminLoginRequest(BaseModel):
    pin: str


class AdminLoginResponse(BaseModel):
    ok: bool
    token: Optional[str] = None
    msg: str


@router.post("/login", response_model=AdminLoginResponse)
def admin_login(req: AdminLoginRequest):
    """관리자 PIN 검증 후 세션 토큰 발급."""
    expected_pin = _get_admin_pin()
    if req.pin == expected_pin:
        token = "adm_" + secrets.token_hex(16)
        _ACTIVE_ADMIN_TOKENS.add(token)
        return AdminLoginResponse(ok=True, token=token, msg="관리자 인증에 성공하였습니다.")
    raise HTTPException(status_code=401, detail="관리자 PIN 번호가 올바르지 않습니다.")


@router.post("/logout")
def admin_logout(x_admin_token: Optional[str] = Header(None)):
    """관리자 세션 만료."""
    if x_admin_token and x_admin_token in _ACTIVE_ADMIN_TOKENS:
        _ACTIVE_ADMIN_TOKENS.remove(x_admin_token)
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
