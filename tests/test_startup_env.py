"""기동 시점 ADMIN_PIN 필수 검사 (app/startup_env.py)."""

import logging

import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.startup_env import assert_required_env


@pytest.mark.parametrize("value", [None, "", "  ", "admin1234"])
def test_startup_refuses_missing_or_default_pin(monkeypatch, caplog, value):
    if value is None:
        monkeypatch.delenv("ADMIN_PIN", raising=False)
    else:
        monkeypatch.setenv("ADMIN_PIN", value)
    with caplog.at_level(logging.CRITICAL):
        with pytest.raises(RuntimeError, match="ADMIN_PIN"):
            with TestClient(app):
                pass
    assert "ADMIN_PIN" in caplog.text
    if value and value.strip():
        assert value not in caplog.text


def test_startup_ok_with_real_pin(monkeypatch):
    monkeypatch.setenv("ADMIN_PIN", "s3cret-test-value")
    with TestClient(app) as c:
        assert c.get("/").status_code == 200


def test_error_message_does_not_leak_value(monkeypatch):
    monkeypatch.setenv("ADMIN_PIN", "admin1234")
    with pytest.raises(RuntimeError) as ei:
        assert_required_env()
    assert "admin1234" not in str(ei.value)
