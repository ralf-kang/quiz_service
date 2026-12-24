"""기동 시점 필수 환경변수 검사.

필수 값이 비어 있거나 알려진 기본값이면 앱 기동을 멈춘다.
로그·예외 메시지에는 변수 **이름만** 남기고 값은 절대 남기지 않는다.
"""
import logging
import os

logger = logging.getLogger(__name__)

# 이름 -> 허용하지 않는 값 (공개된 옛 기본값 등)
REQUIRED_ENV: dict[str, frozenset[str]] = {
    "ADMIN_PIN": frozenset({"admin1234"}),
}


def env_problem(name: str) -> str | None:
    """문제가 있으면 사유(값 미포함), 없으면 None."""
    value = (os.environ.get(name) or "").strip()
    if not value:
        return "not set"
    if value in REQUIRED_ENV.get(name, frozenset()):
        return "uses a known default value"
    return None


def assert_required_env() -> None:
    problems = [(name, why) for name in REQUIRED_ENV if (why := env_problem(name))]
    if not problems:
        return
    for name, why in problems:
        logger.critical("startup env check failed: %s %s", name, why)
    names = ", ".join(name for name, _ in problems)
    raise RuntimeError(f"required environment variable(s) invalid: {names}")
