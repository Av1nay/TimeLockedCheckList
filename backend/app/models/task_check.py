"""
Task check history model
"""

from sqlalchemy import (
    Column,
    String,
    Boolean,
    DateTime,
    Date,
    ForeignKey,
    Text,
    Integer,
)
from datetime import datetime, date

from app.db.base import Base


class TaskCheck(Base):
    """
    History record of when a task was checked/completed.
    Tracks whether it was on-time and other metadata.
    """

    __tablename__ = "task_checks"

    id = Column(Integer, primary_key=True, autoincrement=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    task_id = Column(Integer, ForeignKey("tasks.id"), nullable=False, index=True)

    # When it happened
    checked_date = Column(Date, nullable=False, index=True)
    checked_time = Column(DateTime, nullable=False)

    # Outcome
    was_on_time = Column(
        Boolean, nullable=True
    )  # True if within window, False if after
    status = Column(String(50), nullable=False)  # 'completed', 'missed', 'skipped'

    # Additional context
    notes = Column(Text, nullable=True)
    time_zone = Column(String(50), nullable=True)  # User's TZ when checked

    created_at = Column(DateTime, default=datetime.utcnow, index=True)

    def __repr__(self):
        return (
            f"<TaskCheck(id={self.id}, task_id={self.task_id}, status={self.status})>"
        )
