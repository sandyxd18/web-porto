import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "Portfolio API"
    SECRET_KEY: str = os.getenv("SECRET_KEY", "super-secret-key-change-in-prod")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days

    # Login cookie. Behind HTTPS (Cloudflare Tunnel) set COOKIE_SECURE=true, and
    # set COOKIE_DOMAIN to the parent domain (e.g. ".example.com") so a login on
    # the admin subdomain also turns on edit mode on the portfolio subdomain.
    # Leave COOKIE_DOMAIN empty for localhost.
    COOKIE_DOMAIN: str = ""
    COOKIE_SECURE: bool = False

    DB_USER: str = os.getenv("DB_USER", "portfolio")
    DB_PASSWORD: str = os.getenv("DB_PASSWORD", "portfolio")
    DB_HOST: str = os.getenv("DB_HOST", "db")
    DB_PORT: str = os.getenv("DB_PORT", "5432")
    DB_NAME: str = os.getenv("DB_NAME", "portfolio")

    @property
    def DATABASE_URL(self) -> str:
        return f"postgresql+asyncpg://{self.DB_USER}:{self.DB_PASSWORD}@{self.DB_HOST}:{self.DB_PORT}/{self.DB_NAME}"

    MINIO_ROOT_USER: str = os.getenv("MINIO_ROOT_USER", "minioadmin")
    MINIO_ROOT_PASSWORD: str = os.getenv("MINIO_ROOT_PASSWORD", "minioadmin")
    MINIO_ENDPOINT: str = os.getenv("MINIO_ENDPOINT", "http://minio:9000")
    MINIO_EXTERNAL_ENDPOINT: str = os.getenv("MINIO_EXTERNAL_ENDPOINT", "http://localhost:9000")
    MINIO_BUCKET: str = os.getenv("MINIO_BUCKET", "portfolio-media")

    ALLOWED_ORIGINS: list[str] = [
        "http://localhost:8080",
        "http://localhost:3000",
        "http://localhost:3001",
        "http://localhost",
        "http://127.0.0.1:8080",
        "http://portfolio.localhost",
        "http://admin.localhost",
        "http://portfolio.localhost:8080",
        "http://admin.localhost:8080",
    ]

settings = Settings()
