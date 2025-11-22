"""
Analytics model for tracking progress
"""

from sqlalchemy import Column, String, Integer, Float, DateTime, Date, ForeignKey
from datetime import datetime, date

from app.db.base import Base


class Analytics(Base):
    """
    Daily analytics snapshot.
    Tracks completion rates, streaks, and performance metrics.
    """

    __tablename__ = "analytics"

    id = Column(Integer, primary_key=True, autoincrement=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)

    # Date of record
    date = Column(Date, nullable=False, index=True)

    # Task counts
    total_tasks = Column(Integer, default=0)
    completed_tasks = Column(Integer, default=0)
    missed_tasks = Column(Integer, default=0)
    skipped_tasks = Column(Integer, default=0)

    # Metrics
    daily_completion_rate = Column(Float, default=0.0)  # 0.0 to 1.0

    # Streaks
    current_streak_days = Column(Integer, default=0)
    best_streak_days = Column(Integer, default=0)

    # Weekly/Monthly rolling averages
    weekly_completion_rate = Column(Float, default=0.0)
    monthly_completion_rate = Column(Float, default=0.0)

    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def __repr__(self):
        return f"<Analytics(user_id={self.user_id}, date={self.date}, rate={self.daily_completion_rate})>"
