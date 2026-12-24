"""X-Forwarded-For 위조로 관리자 로그인 IP 잠금을 우회할 수 없는지 확인.

uvicorn 기본값(proxy_headers=True, forwarded_allow_ips=127.0.0.1)에서는 127.0.0.1 에서 온
요청의 X-Forwarded-For 가 request.client.host 가 된다. 운영 실행 인자(Dockerfile CMD)에
--no-proxy-headers 가 있어야 하며, 실제 uvicorn 프로세스를 띄워 동작으로 확인한다.
"""

import json
import os
import re
import socket
import subprocess
import sys
import time
from pathlib import Path

import httpx
import pytest

ROOT = Path(__file__).resolve().parent.parent
PIN = "proxy-test-pin-0000"


def _dockerfile_cmd() -> list[str]:
    text = (ROOT / "Dockerfile").read_text(encoding="utf-8")
    m = re.search(r"^CMD\s+(\[.*\])\s*$", text, re.M)
    assert m, "Dockerfile CMD (exec form) not found"
    return json.loads(m.group(1))


def test_dockerfile_cmd_disables_proxy_headers():
    assert "--no-proxy-headers" in _dockerfile_cmd()


def test_compose_uvicorn_commands_disable_proxy_headers():
    text = (ROOT / "docker-compose.yml").read_text(encoding="utf-8")
    lines = [l for l in text.splitlines() if re.search(r"^\s*exec uvicorn ", l)]
    assert len(lines) == 2
    assert all("--no-proxy-headers" in l for l in lines)


def _free_port() -> int:
    while True:
        with socket.socket() as s:
            s.bind(("127.0.0.1", 0))
            port = s.getsockname()[1]
        if not 3000 <= port <= 3050:
            return port


def _uvicorn_args(cmd: list[str], port: int) -> list[str]:
    assert cmd[0] == "uvicorn"
    args = list(cmd[1:])
    args[args.index("--host") + 1] = "127.0.0.1"
    args[args.index("--port") + 1] = str(port)
    return [sys.executable, "-m", "uvicorn", *args]


def _run_spoof_scenario(cmd: list[str]) -> tuple[int, int]:
    """잠근 뒤 XFF 만 바꿔 올바른 PIN 을 보낸다. (잠금 직후 상태, XFF 위조 상태) 반환."""
    port = _free_port()
    env = dict(os.environ, ADMIN_PIN=PIN, AUTO_GEN_ENABLED="false")
    proc = subprocess.Popen(
        _uvicorn_args(cmd, port), cwd=ROOT, env=env,
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    try:
        base = f"http://127.0.0.1:{port}"
        deadline = time.monotonic() + 30
        while True:
            try:
                httpx.get(base + "/", timeout=1)
                break
            except httpx.HTTPError:
                if proc.poll() is not None or time.monotonic() > deadline:
                    pytest.fail("uvicorn did not start")
                time.sleep(0.2)
        url = base + "/api/admin/login"
        for _ in range(5):
            httpx.post(url, json={"pin": "wrong"}, timeout=5)
        locked = httpx.post(url, json={"pin": PIN}, timeout=5).status_code
        spoofed = httpx.post(
            url, json={"pin": PIN}, headers={"X-Forwarded-For": "203.0.113.77"}, timeout=5
        ).status_code
        return locked, spoofed
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=10)
        except subprocess.TimeoutExpired:
            proc.kill()


@pytest.mark.critical
def test_xff_spoof_does_not_bypass_lockout_with_production_cmd():
    locked, spoofed = _run_spoof_scenario(_dockerfile_cmd())
    assert locked == 429
    assert spoofed == 429


def test_control_xff_spoof_bypasses_without_flag():
    """대조군: 옵션을 빼면 우회가 재현되어야 한다(위 시험이 실제로 무언가를 검사함을 보장)."""
    cmd = [a for a in _dockerfile_cmd() if a != "--no-proxy-headers"]
    locked, spoofed = _run_spoof_scenario(cmd)
    assert locked == 429
    assert spoofed == 200
