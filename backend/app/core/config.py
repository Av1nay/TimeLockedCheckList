"""
Application configuration and environment settings
"""

from pydantic_settings import BaseSettings
from typing import Optional


class Settings(BaseSettings):
    """Application settings from environment variables"""

    # Project info
    PROJECT_NAME: str = "Time-Locked Daily Checklist"
    PROJECT_VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"
    ENVIRONMENT: str = "development"  # development, staging, production

    # Server
    HOST: str = "0.0.0.0"
    PORT: int = 8000
    DEBUG: bool = True
    RELOAD: bool = True
    WORKERS: int = 4

    # Database
    DATABASE_URL: str = "sqlite:///./locked_checklist.db"
    DATABASE_ECHO: bool = False
    DATABASE_POOL_SIZE: int = 20
    DATABASE_MAX_OVERFLOW: int = 10

    # Redis
    REDIS_URL: str = "redis://localhost:6379/0"

    # JWT
    SECRET_KEY: str = "your-secret-key-change-this-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 15
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    # CORS
    CORS_ORIGINS: list = [
        "http://localhost:3000",
        "http://localhost:3001",
        "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:8081",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:3001",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:5174",
    ]
    CORS_CREDENTIALS: bool = True
    CORS_METHODS: list = ["*"]
    CORS_HEADERS: list = ["*"]

    # Timezone
    DEFAULT_TIMEZONE: str = "UTC"

    # Audio/TTS Settings
    TTS_DEFAULT_LANGUAGE: str = "en"
    TTS_DEFAULT_VOICE: str = "natural"
    TTS_DEFAULT_SPEED: str = "normal"
    TTS_DEFAULT_PITCH: str = "normal"
    TTS_DEFAULT_VOLUME: int = 80

    # Cloud TTS (optional)
    GOOGLE_TTS_ENABLED: bool = False
    GOOGLE_TTS_API_KEY: Optional[str] = None
    AWS_POLLY_ENABLED: bool = False
    AWS_REGION: Optional[str] = None
    AWS_ACCESS_KEY_ID: Optional[str] = None
    AWS_SECRET_ACCESS_KEY: Optional[str] = None

    # S3 for audio storage
    S3_BUCKET_NAME: Optional[str] = None
    S3_REGION: Optional[str] = None

    # Notification settings
    NOTIFICATION_CHECK_INTERVAL_MINUTES: int = 1  # Check for alerts every minute
    ALERT_BEFORE_TASK_MINUTES: int = 5  # Alert 5 min before task

    # Email (optional)
    SMTP_SERVER: Optional[str] = None
    SMTP_PORT: int = 587
    SMTP_USER: Optional[str] = None
    SMTP_PASSWORD: Optional[str] = None
    EMAILS_FROM_EMAIL: Optional[str] = None

    # Logging
    LOG_LEVEL: str = "INFO"
    LOG_FILE: Optional[str] = None

    # Rate limiting
    RATE_LIMIT_ENABLED: bool = True
    RATE_LIMIT_REQUESTS: int = 100
    RATE_LIMIT_PERIOD_SECONDS: int = 60

    class Config:
        env_file = ".env"
        case_sensitive = True


# Global settings instance
settings = Settings()
