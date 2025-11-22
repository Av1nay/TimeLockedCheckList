import pytest
from datetime import time

from app.db.base import get_engine, get_session_factory, Base
from app.models.user import User
from app.schemas.task import TaskCreate, TaskCheckRequest
from app.services.task_service import create_task, get_task_by_id, get_task_status, check_task
from app.services.auth_service import register_user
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


def test_create_and_check_task(db_session):
    # Create user via auth_service helper
    user_data = UserCreate(
        email="taskuser@example.com",
        username="taskuser",
        password="TaskPass123",
        full_name="Task User",
    )

    user = register_user(db_session, user_data)

    task_payload = TaskCreate(
        title="Test Task",
        description="Do unit testing",
        start_time=time(0, 0, 0),
        end_time=time(23, 59, 59),
        is_daily_repeating=True,
    )

    task = create_task(db_session, user.id, task_payload)
    assert task.id is not None

    status = get_task_status(db_session, task)
    assert status["status"] in ("open", "locked", "missed", "completed", "skipped")

    # Check task (should be allowed within wide window)
    checked = check_task(db_session, task, None, TaskCheckRequest(notes="done"))
    # check_task returns a dict representation
    assert isinstance(checked, dict)
    assert checked["is_completed_today"] is True
