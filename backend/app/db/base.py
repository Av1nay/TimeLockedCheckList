"""
SQLAlchemy base configuration and utilities
"""

from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker
from sqlalchemy.pool import NullPool
from app.core.config import settings

Base = declarative_base()

# Initialize database
engine = create_engine(
    settings.DATABASE_URL,
    echo=settings.DATABASE_ECHO,
    poolclass=NullPool,
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def get_engine(database_url: str, echo: bool = False):
    """Create SQLAlchemy engine"""
    return create_engine(
        database_url,
        echo=echo,
        poolclass=NullPool,  # Use NullPool for serverless environments
    )


def get_session_factory(engine):
    """Create session factory"""
    return sessionmaker(autocommit=False, autoflush=False, bind=engine)


def get_db():
    """Get database session dependency for FastAPI"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
