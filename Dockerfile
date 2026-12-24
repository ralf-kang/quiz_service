FROM python:3.12-slim
WORKDIR /app
ENV PYTHONUNBUFFERED=1 PIP_NO_CACHE_DIR=1

# Claude CLI 설치 — 구독 OAuth 토큰(CLAUDE_CODE_OAUTH_TOKEN)으로 claude -p 패스스루 사용
RUN apt-get update && apt-get install -y --no-install-recommends curl ca-certificates \
    && curl -fsSL https://claude.ai/install.sh | bash \
    && ln -sf /root/.local/bin/claude /usr/local/bin/claude \
    && apt-get purge -y curl && apt-get autoremove -y && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
EXPOSE 8000
# --no-proxy-headers: uvicorn 기본값(proxy_headers=True, forwarded_allow_ips=127.0.0.1)이면
# 127.0.0.1 에서 온 요청의 X-Forwarded-For 가 request.client.host 가 되어 IP 기준
# 관리자 로그인 잠금을 우회할 수 있다. 앞단 프록시가 없으므로 끈다.
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--no-proxy-headers"]
