"""
Task model
"""

from sqlalchemy import (
    Column,
    String,
    Text,
    Time,
    Boolean,
    DateTime,
    Integer,
    ForeignKey,
)
from datetime import datetime, time

from app.db.base import Base


class Task(Base):
    """Daily repeating task with time-lock enforcement"""

    __tablename__ = "tasks"

    id = Column(Integer, primary_key=True, autoincrement=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    category_id = Column(Integer, ForeignKey("task_categories.id"), nullable=True)

    # Task info
    title = Column(String(255), nullable=False, index=True)
    description = Column(Text, nullable=True)

    # Time-lock enforcement
    start_time = Column(Time, nullable=False)  # e.g., 06:00 (6 AM)
    end_time = Column(Time, nullable=False)  # e.g., 08:00 (8 AM)

    # Status for today
    is_completed_today = Column(Boolean, default=False, index=True)
    completed_at = Column(DateTime, nullable=True)
    is_skipped = Column(Boolean, default=False)
    skip_reason = Column(String(255), nullable=True)

    # Recurrence
    is_daily_repeating = Column(Boolean, default=True)

    # Display
    sort_order = Column(Integer, default=0)

    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def __repr__(self):
        return f"<Task(id={self.id}, title={self.title}, user_id={self.user_id})>"


class TaskCategory(Base):
    """Task categories (Morning, Work, Evening, Custom)"""

    __tablename__ = "task_categories"

    id = Column(Integer, primary_key=True, autoincrement=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)

    name = Column(String(100), nullable=False)  # e.g., "Morning", "Work"
    color = Column(String(10), nullable=True)  # e.g., "#FF6B6B"
    icon = Column(String(50), nullable=True)  # e.g., "sunrise", "briefcase"

    created_at = Column(DateTime, default=datetime.utcnow)

    def __repr__(self):
        return f"<TaskCategory(id={self.id}, name={self.name})>"
