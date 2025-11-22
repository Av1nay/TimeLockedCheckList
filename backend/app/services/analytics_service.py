"""
Analytics service
Tracks progress, streaks, completion rates
"""

from datetime import datetime, date, timedelta
from typing import Optional
from uuid import UUID

from sqlalchemy.orm import Session
from sqlalchemy import and_

from app.models.analytics import Analytics
from app.models.task import Task
from app.models.task_check import TaskCheck


class AnalyticsService:
    """Service for analytics and progress tracking"""

    @staticmethod
    def get_today_analytics(db: Session, user_id: UUID) -> Optional[Analytics]:
        """
        Get analytics record for today.

        Args:
            db: Database session
            user_id: User ID

        Returns:
            Analytics object or None
        """
        today = date.today()

        return (
            db.query(Analytics)
            .filter(and_(Analytics.user_id == user_id, Analytics.date == today))
            .first()
        )

    @staticmethod
    def calculate_daily_stats(
        db: Session, user_id: UUID, target_date: date = None
    ) -> Analytics:
        """
        Calculate and store daily analytics for a user.

        Args:
            db: Database session
            user_id: User ID
            target_date: Date to calculate for (defaults to today)

        Returns:
            Analytics object (created or updated)
        """
        if target_date is None:
            target_date = date.today()

        # Get or create analytics record
        analytics = (
            db.query(Analytics)
            .filter(and_(Analytics.user_id == user_id, Analytics.date == target_date))
            .first()
        )

        if not analytics:
            analytics = Analytics(user_id=user_id, date=target_date)

        # Get all tasks for user
        tasks = db.query(Task).filter(Task.user_id == user_id).all()
        total_tasks = len(tasks)

        # Get task checks for this date
        task_checks = (
            db.query(TaskCheck)
            .filter(
                and_(
                    TaskCheck.user_id == user_id,
                    TaskCheck.checked_date == target_date,
                )
            )
            .all()
        )

        # Count statuses
        completed_count = sum(1 for tc in task_checks if tc.status == "completed")
        missed_count = sum(1 for tc in task_checks if tc.status == "missed")
        skipped_count = sum(1 for tc in task_checks if tc.status == "skipped")

        # Update analytics
        analytics.total_tasks = total_tasks
        analytics.completed_tasks = completed_count
        analytics.missed_tasks = missed_count
        analytics.skipped_tasks = skipped_count

        if total_tasks > 0:
            analytics.daily_completion_rate = completed_count / total_tasks
        else:
            analytics.daily_completion_rate = 0.0

        db.add(analytics)
        db.commit()
        db.refresh(analytics)

        return analytics

    @staticmethod
    def get_streak(db: Session, user_id: UUID) -> tuple[int, int]:
        """
        Calculate current and best streak.

        Streak = consecutive days with 100% completion.

        Args:
            db: Database session
            user_id: User ID

        Returns:
            Tuple of (current_streak, best_streak)
        """
        today = date.today()
        current_streak = 0
        best_streak = 0
        temp_streak = 0

        # Get analytics for last 365 days
        for i in range(365):
            check_date = today - timedelta(days=i)

            analytics = (
                db.query(Analytics)
                .filter(
                    and_(Analytics.user_id == user_id, Analytics.date == check_date)
                )
                .first()
            )

            if analytics and analytics.daily_completion_rate == 1.0:
                temp_streak += 1
                best_streak = max(best_streak, temp_streak)
            else:
                if i == 0:  # Today
                    current_streak = temp_streak
                temp_streak = 0

        current_streak = temp_streak if temp_streak > 0 else 0

        return current_streak, best_streak

    @staticmethod
    def get_weekly_stats(db: Session, user_id: UUID) -> dict:
        """
        Get stats for the past 7 days.

        Args:
            db: Database session
            user_id: User ID

        Returns:
            Dictionary with daily data
        """
        today = date.today()
        stats = {}

        for i in range(7):
            check_date = today - timedelta(days=i)

            analytics = (
                db.query(Analytics)
                .filter(
                    and_(Analytics.user_id == user_id, Analytics.date == check_date)
                )
                .first()
            )

            if analytics:
                stats[check_date.isoformat()] = {
                    "completed": analytics.completed_tasks,
                    "total": analytics.total_tasks,
                    "rate": analytics.daily_completion_rate,
                }
            else:
                stats[check_date.isoformat()] = {
                    "completed": 0,
                    "total": 0,
                    "rate": 0.0,
                }

        return stats

    @staticmethod
    def get_monthly_stats(
        db: Session, user_id: UUID, year: int = None, month: int = None
    ) -> dict:
        """
        Get stats for a month.

        Args:
            db: Database session
            user_id: User ID
            year: Year (defaults to current)
            month: Month (defaults to current)

        Returns:
            Dictionary with aggregated data
        """
        if year is None:
            year = date.today().year
        if month is None:
            month = date.today().month

        # Get first and last day of month
        first_day = date(year, month, 1)
        if month == 12:
            last_day = date(year + 1, 1, 1) - timedelta(days=1)
        else:
            last_day = date(year, month + 1, 1) - timedelta(days=1)

        # Query analytics for the month
        analytics_list = (
            db.query(Analytics)
            .filter(
                and_(
                    Analytics.user_id == user_id,
                    Analytics.date >= first_day,
                    Analytics.date <= last_day,
                )
            )
            .all()
        )

        total_completed = sum(a.completed_tasks for a in analytics_list)
        total_tasks = sum(a.total_tasks for a in analytics_list)
        days_tracked = len(analytics_list)

        return {
            "year": year,
            "month": month,
            "days_tracked": days_tracked,
            "total_tasks": total_tasks,
            "total_completed": total_completed,
            "completion_rate": (
                total_completed / total_tasks if total_tasks > 0 else 0.0
            ),
        }

    @staticmethod
    def get_history(
        db: Session,
        user_id: UUID,
        days: int = 30,
    ) -> list[dict]:
        """
        Get task check history.

        Args:
            db: Database session
            user_id: User ID
            days: Number of days to retrieve

        Returns:
            List of history records
        """
        start_date = date.today() - timedelta(days=days)

        task_checks = (
            db.query(TaskCheck)
            .filter(
                and_(
                    TaskCheck.user_id == user_id,
                    TaskCheck.checked_date >= start_date,
                )
            )
            .order_by(TaskCheck.checked_time.desc())
            .all()
        )

        history = []
        for tc in task_checks:
            history.append(
                {
                    "task_id": str(tc.task_id),
                    "date": tc.checked_date.isoformat(),
                    "time": tc.checked_time.isoformat(),
                    "status": tc.status,
                    "was_on_time": tc.was_on_time,
                    "notes": tc.notes,
                }
            )

        return history
