import pytest
from datetime import datetime

from app.db.base import get_engine, get_session_factory, Base
from app.services.auth_service import register_user, authenticate_user
from app.schemas.user import UserCreate


@pytest.fixture(scope="module")
def db_session():
    # Use a single-connection in-memory SQLite engine (StaticPool) so tables persist across sessions
    from sqlalchemy import create_engine
    from sqlalchemy.pool import StaticPool

    engine = create_engine(
        "sqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    from sqlalchemy.orm import sessionmaker

    Session = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    # Import models so they are registered with Base.metadata
    from app.models.user import User
    from app.models.task import Task, TaskCategory
    from app.models.task_check import TaskCheck
    from app.models.voice_settings import VoiceSettings
    from app.models.analytics import Analytics

    # Create tables explicitly to ensure they're created on this engine
    User.__table__.create(bind=engine, checkfirst=True)
    Task.__table__.create(bind=engine, checkfirst=True)
    TaskCategory.__table__.create(bind=engine, checkfirst=True)
    TaskCheck.__table__.create(bind=engine, checkfirst=True)
    VoiceSettings.__table__.create(bind=engine, checkfirst=True)
    Analytics.__table__.create(bind=engine, checkfirst=True)
    session = Session()
    try:
        yield session
    finally:
        session.close()


def test_register_and_authenticate(db_session):
    user_data = UserCreate(
        email="unittest@example.com",
        username="unittest",
        password="TestPass123",
        full_name="Unit Test",
    )

    user = register_user(db_session, user_data)
    assert user.email == "unittest@example.com"
    assert user.username == "unittest"

    auth_user = authenticate_user(db_session, "unittest@example.com", "TestPass123")
    assert auth_user is not None
    assert auth_user.email == "unittest@example.com"
