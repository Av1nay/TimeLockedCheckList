"""
Database initialization and migrations setup.
Run this once to create all database tables.
"""

from app.db.base import Base, engine
from app.core.config import settings
import logging

logger = logging.getLogger(__name__)


def init_db():
    """
    Initialize the database by creating all tables.

    Call this once at startup to ensure all tables exist.
    """
    logger.info(f"Initializing database: {settings.DATABASE_URL}")

    # Import all models to ensure they're registered with Base
    from app.models.user import User
    from app.models.task import Task, TaskCategory
    from app.models.task_check import TaskCheck
    from app.models.voice_settings import VoiceSettings
    from app.models.analytics import Analytics

    # Create all tables
    Base.metadata.create_all(bind=engine)
    logger.info("Database tables created successfully")


if __name__ == "__main__":
    init_db()
