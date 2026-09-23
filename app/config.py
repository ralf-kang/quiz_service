from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    DATABASE_URL: str = "postgresql+psycopg2://webservice_user:webservice_pass@localhost:5432/webservice_db"
    ANTHROPIC_API_KEY: str = ""
    # 현행 세대 모델(claude-sonnet-5)로 전환 — 단가가 4-6 대비 낮음($2/$10 vs $3/$15 per MTok).
    # 속도 근거 아님: 실측 호출시간은 4-6과 15% 내외 차이로, 동일 입력에서도 97~600초로
    # 편차가 크므로 그 안에 묻히는 수준이다.
    ANTHROPIC_MODEL: str = "claude-sonnet-5"
    MAX_UPLOAD_MB: int = 50
    CHUNK_SIZE: int = 1000

    # 자동 문제 생성 스케줄러 (in-process APScheduler)
    AUTO_GEN_ENABLED: bool = True
    AUTO_GEN_INTERVAL_SEC: int = 600          # 10분
    AUTO_GEN_LIMIT_PER_ROUND: int = 5         # 한 cycle 처리 최대 대상 수
    AUTO_GEN_QUESTIONS: int = 3               # 대상별 생성 문항 수

    LLM_CLI_TIMEOUT: int = 900                # claude CLI 패스스루 타임아웃(초)


settings = Settings()
