"""관리자 가드(require_admin) + 관리자 토큰 만료 시험.

실제 자격증명(app.services.auth)과 DB 는 건드리지 않는다.
client host 는 루프백이 아닌 값을 써서 loopback 우회가 시험을 오염시키지 않게 한다.
"""

import pytest
from fastapi.testclient import TestClient

from app.db import get_db
from app.main import app
from app.routers import admin
from app.services import auth as auth_svc

TEST_PIN = "test-pin-0000"
BODY = {"api_key": "sk-ant-api03-dummy"}


class FakeClock:
    def __init__(self) -> None:
        self.now = 1000.0

    def __call__(self) -> float:
        return self.now

    def advance(self, sec: float) -> None:
        self.now += sec


class FakeSession:
    def __init__(self, obj=None) -> None:
        self.obj = obj
        self.deleted = []
        self.commits = 0

    def get(self, model, key):
        return self.obj

    def delete(self, obj) -> None:
        self.deleted.append(obj)

    def commit(self) -> None:
        self.commits += 1


@pytest.fixture()
def clock(monkeypatch):
    monkeypatch.setenv("ADMIN_PIN", TEST_PIN)
    c = FakeClock()
    monkeypatch.setattr(admin, "_token_clock", c)
    admin._login_limiter.clear()
    admin._ACTIVE_ADMIN_TOKENS.clear()
    yield c
    admin._login_limiter.clear()
    admin._ACTIVE_ADMIN_TOKENS.clear()


@pytest.fixture()
def calls(monkeypatch):
    rec = {"set": [], "clear": 0}
    monkeypatch.setattr(auth_svc, "set_token", lambda *a, **k: rec["set"].append((a, k)))
    monkeypatch.setattr(auth_svc, "clear_token", lambda: rec.__setitem__("clear", rec["clear"] + 1))
    monkeypatch.setattr(auth_svc, "status", lambda: {"configured": False})
    return rec


@pytest.fixture()
def db():
    sess = FakeSession(None)
    app.dependency_overrides[get_db] = lambda: sess
    yield sess
    app.dependency_overrides.pop(get_db, None)


@pytest.fixture()
def client():
    return TestClient(app, client=("10.9.9.9", 50000))


def _login(client) -> str:
    r = client.post("/api/admin/login", json={"pin": TEST_PIN})
    assert r.status_code == 200
    return r.json()["token"]


def _h(token: str) -> dict:
    return {"X-Admin-Token": token}


def test_ttl_constant_pinned():
    assert admin.ADMIN_TOKEN_TTL_SEC == 8 * 60 * 60


# a. 인증 없음 -> 403
def test_no_auth_is_403(clock, calls, client):
    assert client.post("/api/auth/claude", json=BODY).status_code == 403
    assert client.post("/api/auth/claude").status_code == 403  # body 없음도 422 가 아니라 403
    assert client.delete("/api/auth/claude").status_code == 403
    # DB override 없이도 403 이 먼저 나와야 한다.
    app.dependency_overrides.pop(get_db, None)
    assert client.delete("/api/user/someone").status_code == 403
    assert calls["set"] == []
    assert calls["clear"] == 0


# b. 잘못된 토큰 -> 403
def test_wrong_token_is_403(clock, calls, client):
    _login(client)
    h = _h("adm_bogus")
    assert client.post("/api/auth/claude", json=BODY, headers=h).status_code == 403
    assert client.post("/api/auth/claude", headers=h).status_code == 403
    assert client.delete("/api/auth/claude", headers=h).status_code == 403
    assert client.delete("/api/user/someone", headers=h).status_code == 403
    assert calls["set"] == []
    assert calls["clear"] == 0


# c. 올바른 토큰 -> 통과
def test_valid_token_passes(clock, calls, db, client):
    h = _h(_login(client))
    assert client.post("/api/auth/claude", json=BODY, headers=h).status_code == 200
    assert len(calls["set"]) == 1
    assert client.delete("/api/auth/claude", headers=h).status_code == 200
    assert calls["clear"] == 1
    # 사용자 없음 -> 인증은 통과하고 404
    assert client.delete("/api/user/ghost", headers=h).status_code == 404
    assert db.deleted == []


def test_valid_token_deletes_existing_user(clock, calls, client):
    sess = FakeSession(object())
    app.dependency_overrides[get_db] = lambda: sess
    try:
        h = _h(_login(client))
        r = client.delete("/api/user/u1", headers=h)
    finally:
        app.dependency_overrides.pop(get_db, None)
    assert r.status_code == 200
    assert r.json() == {"deleted": "u1"}
    assert len(sess.deleted) == 1
    assert sess.commits == 1


# e. 만료
def test_token_expires_after_ttl(clock, calls, db, client):
    token = _login(client)
    h = _h(token)
    ttl = admin.ADMIN_TOKEN_TTL_SEC
    clock.advance(ttl - 1)
    assert client.delete("/api/user/ghost", headers=h).status_code == 404  # 아직 유효
    assert client.get("/api/admin/status", headers=h).status_code == 200
    # 사용해도 연장되지 않는다.
    clock.advance(1)
    assert client.delete("/api/user/ghost", headers=h).status_code == 403
    assert token not in admin._ACTIVE_ADMIN_TOKENS


def test_status_applies_same_expiry(clock, client):
    token = _login(client)
    h = _h(token)
    assert client.get("/api/admin/status", headers=h).status_code == 200
    clock.advance(admin.ADMIN_TOKEN_TTL_SEC)
    assert client.get("/api/admin/status", headers=h).status_code == 403
    assert token not in admin._ACTIVE_ADMIN_TOKENS


# f. logout
def test_logout_revokes_token(clock, calls, client):
    token = _login(client)
    h = _h(token)
    assert client.post("/api/auth/claude", json=BODY, headers=h).status_code == 200
    assert client.post("/api/admin/logout", headers=h).status_code == 200
    assert token not in admin._ACTIVE_ADMIN_TOKENS
    assert client.post("/api/auth/claude", json=BODY, headers=h).status_code == 403
    # 이미 없는 토큰으로 logout 해도 오류 없음
    assert client.post("/api/admin/logout", headers=h).status_code == 200
