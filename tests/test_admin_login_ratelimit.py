"""POST /api/admin/login 시도 횟수 제한 테스트 (IP 기준 + 잠금 시간)."""

import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.routers import admin

TEST_PIN = "test-pin-0000"
WRONG = {"pin": "wrong"}
RIGHT = {"pin": TEST_PIN}


class FakeClock:
    def __init__(self) -> None:
        self.now = 1000.0

    def __call__(self) -> float:
        return self.now

    def advance(self, sec: float) -> None:
        self.now += sec


@pytest.fixture()
def clock(monkeypatch):
    monkeypatch.setenv("ADMIN_PIN", TEST_PIN)
    c = FakeClock()
    monkeypatch.setattr(admin._login_limiter, "clock", c)
    admin._login_limiter.clear()
    admin._ACTIVE_ADMIN_TOKENS.clear()
    yield c
    admin._login_limiter.clear()
    admin._ACTIVE_ADMIN_TOKENS.clear()


def _client(ip: str) -> TestClient:
    return TestClient(app, client=(ip, 50000))


MAX = admin.ADMIN_LOGIN_MAX_FAILURES
LOCK = admin.ADMIN_LOGIN_LOCKOUT_SEC


def test_correct_pin_still_works(clock):
    r = _client("10.0.0.1").post("/api/admin/login", json=RIGHT)
    assert r.status_code == 200
    assert r.json()["ok"] is True
    assert r.json()["token"].startswith("adm_")


def test_lockout_after_max_failures(clock):
    c = _client("10.0.0.2")
    for _ in range(MAX):
        assert c.post("/api/admin/login", json=WRONG).status_code == 401
    r = c.post("/api/admin/login", json=WRONG)
    assert r.status_code == 429
    assert int(r.headers["Retry-After"]) == LOCK


def test_correct_pin_rejected_while_locked(clock):
    c = _client("10.0.0.3")
    for _ in range(MAX):
        c.post("/api/admin/login", json=WRONG)
    r = c.post("/api/admin/login", json=RIGHT)
    assert r.status_code == 429
    assert "token" not in r.text


def test_lock_expires(clock):
    c = _client("10.0.0.4")
    for _ in range(MAX):
        c.post("/api/admin/login", json=WRONG)
    clock.advance(LOCK - 1)
    r = c.post("/api/admin/login", json=RIGHT)
    assert r.status_code == 429
    assert r.headers["Retry-After"] == "1"
    clock.advance(1)
    assert c.post("/api/admin/login", json=RIGHT).status_code == 200


def test_counter_restarts_after_lock_expires(clock):
    c = _client("10.0.0.5")
    for _ in range(MAX):
        c.post("/api/admin/login", json=WRONG)
    clock.advance(LOCK)
    # 풀린 직후 한 번 틀렸다고 바로 다시 잠기지 않는다.
    assert c.post("/api/admin/login", json=WRONG).status_code == 401
    assert c.post("/api/admin/login", json=RIGHT).status_code == 200


def test_success_resets_failures(clock):
    c = _client("10.0.0.6")
    for _ in range(MAX - 1):
        assert c.post("/api/admin/login", json=WRONG).status_code == 401
    assert c.post("/api/admin/login", json=RIGHT).status_code == 200
    for _ in range(MAX - 1):
        assert c.post("/api/admin/login", json=WRONG).status_code == 401
    assert c.post("/api/admin/login", json=RIGHT).status_code == 200


def test_failures_outside_window_are_forgotten(clock):
    c = _client("10.0.0.7")
    for _ in range(MAX - 1):
        c.post("/api/admin/login", json=WRONG)
    clock.advance(admin.ADMIN_LOGIN_WINDOW_SEC)
    assert c.post("/api/admin/login", json=WRONG).status_code == 401
    assert c.post("/api/admin/login", json=RIGHT).status_code == 200


def test_other_ip_not_affected(clock):
    attacker = _client("10.0.0.8")
    for _ in range(MAX):
        attacker.post("/api/admin/login", json=WRONG)
    assert attacker.post("/api/admin/login", json=RIGHT).status_code == 429
    assert _client("10.0.0.9").post("/api/admin/login", json=RIGHT).status_code == 200


def test_no_code_default_pin(clock, monkeypatch):
    monkeypatch.delenv("ADMIN_PIN", raising=False)
    assert admin._get_admin_pin() == ""


@pytest.mark.parametrize("value", [None, "", "   ", "admin1234"])
def test_unusable_pin_never_logs_in(clock, monkeypatch, value):
    """기동 검사를 우회했더라도 빈 PIN·옛 기본값으로는 로그인되지 않는다."""
    if value is None:
        monkeypatch.delenv("ADMIN_PIN", raising=False)
    else:
        monkeypatch.setenv("ADMIN_PIN", value)
    c = _client("10.0.1.1")
    for pin in ["", "   ", "admin1234"]:
        assert c.post("/api/admin/login", json={"pin": pin}).status_code in (401, 429)


def test_concurrent_attempts_cannot_exceed_limit():
    """동시에 몰려온 실패 시도도 정확히 max_failures 번만 PIN 평가가 이뤄져야 한다."""
    import threading
    import time
    from concurrent.futures import ThreadPoolExecutor

    limiter = admin._LoginRateLimiter(max_failures=5, window_sec=900, lockout_sec=900)
    evaluated = []
    guard = threading.Lock()

    def slow_wrong_pin() -> bool:
        with guard:
            evaluated.append(1)
        time.sleep(0.02)
        return False

    with ThreadPoolExecutor(max_workers=20) as ex:
        results = list(ex.map(lambda _: limiter.attempt("10.9.9.9", slow_wrong_pin), range(20)))

    assert len(evaluated) == 5
    assert sum(1 for retry, ok in results if retry) == 15
    assert not any(ok for _, ok in results)


# ---------------------------------------------------------------------------
# 정책 고정: 상수를 모듈에서 읽지 않고 리터럴로 단언한다(5회 / 900초 변이 검출).
# ---------------------------------------------------------------------------
def test_policy_constants_are_pinned():
    assert admin.ADMIN_LOGIN_MAX_FAILURES == 5
    assert admin.ADMIN_LOGIN_WINDOW_SEC == 900
    assert admin.ADMIN_LOGIN_LOCKOUT_SEC == 900
    assert admin._login_limiter.max_failures == 5
    assert admin._login_limiter.window_sec == 900
    assert admin._login_limiter.lockout_sec == 900


def test_policy_behaviour_with_literals(clock):
    c = _client("10.0.2.1")
    for _ in range(4):
        assert c.post("/api/admin/login", json=WRONG).status_code == 401
    clock.advance(899)  # 900초 창 안: 다섯 번째 실패에서 잠겨야 한다
    assert c.post("/api/admin/login", json=WRONG).status_code == 401
    r = c.post("/api/admin/login", json=RIGHT)
    assert r.status_code == 429
    assert r.headers["Retry-After"] == "900"
    clock.advance(899)
    assert c.post("/api/admin/login", json=RIGHT).status_code == 429
    clock.advance(1)
    assert c.post("/api/admin/login", json=RIGHT).status_code == 200


@pytest.mark.parametrize("pin", ["관리자", "\u00e9", "x" * 1000])
def test_non_ascii_or_long_pin_is_401_not_500(clock, pin):
    assert _client("10.0.2.2").post("/api/admin/login", json={"pin": pin}).status_code == 401


def test_pin_compare_uses_compare_digest(clock, monkeypatch):
    calls = []
    real = admin.secrets.compare_digest

    def spy(a, b):
        calls.append((type(a), type(b)))
        return real(a, b)

    monkeypatch.setattr(admin.secrets, "compare_digest", spy)
    assert _client("10.0.2.3").post("/api/admin/login", json=RIGHT).status_code == 200
    assert calls == [(bytes, bytes)]
