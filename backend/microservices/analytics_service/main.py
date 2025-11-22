"""
Analytics Service - Processes task data and generates insights
"""

import logging
from datetime import datetime, date, timedelta
from sqlalchemy.orm import Session
from sqlalchemy import and_

from app.db.session import SessionLocal
from app.models.task import Task
from app.models.task_check import TaskCheck
from app.models.analytics import Analytics
from app.models.user import User

logger = logging.getLogger(__name__)


class AnalyticsProcessor:
    """Processes task completion data and generates analytics"""

    @staticmethod
    def process_daily_analytics():
        """
        Process analytics for all users.
        Called daily (typically at midnight).
        """
        db = SessionLocal()
        try:
            yesterday = date.today() - timedelta(days=1)

            # Get all users
            users = db.query(User).filter(User.is_active == True).all()

            for user in users:
                AnalyticsProcessor._calculate_user_analytics(db, user.id, yesterday)

            logger.info(f"Processed daily analytics for {len(users)} users")
        finally:
            db.close()

    @staticmethod
    def _calculate_user_analytics(db: Session, user_id, target_date: date):
        """Calculate analytics for a user on a specific date"""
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

        # Calculate completion rate
        if total_tasks > 0:
            completion_rate = completed_count / total_tasks
        else:
            completion_rate = 0.0

        # Calculate streak
        current_streak, best_streak = AnalyticsProcessor._calculate_streak(
            db, user_id, target_date
        )

        # Calculate rolling averages
        weekly_rate = AnalyticsProcessor._calculate_weekly_rate(
            db, user_id, target_date
        )
        monthly_rate = AnalyticsProcessor._calculate_monthly_rate(
            db, user_id, target_date
        )

        # Update analytics record
        analytics.total_tasks = total_tasks
        analytics.completed_tasks = completed_count
        analytics.missed_tasks = missed_count
        analytics.skipped_tasks = skipped_count
        analytics.daily_completion_rate = completion_rate
        analytics.current_streak_days = current_streak
        analytics.best_streak_days = best_streak
        analytics.weekly_completion_rate = weekly_rate
        analytics.monthly_completion_rate = monthly_rate

        db.add(analytics)
        db.commit()

        logger.debug(
            f"Calculated analytics for user {user_id} on {target_date}: "
            f"completion_rate={completion_rate}, streak={current_streak}"
        )

    @staticmethod
    def _calculate_streak(db: Session, user_id, end_date: date) -> tuple[int, int]:
        """Calculate current and best streak"""
        current_streak = 0
        best_streak = 0
        temp_streak = 0

        # Check last 365 days
        for i in range(365):
            check_date = end_date - timedelta(days=i)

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
                if i == 0:
                    current_streak = temp_streak
                temp_streak = 0

        return current_streak, best_streak

    @staticmethod
    def _calculate_weekly_rate(db: Session, user_id, end_date: date) -> float:
        """Calculate average completion rate for the past 7 days"""
        rates = []

        for i in range(7):
            check_date = end_date - timedelta(days=i)

            analytics = (
                db.query(Analytics)
                .filter(
                    and_(Analytics.user_id == user_id, Analytics.date == check_date)
                )
                .first()
            )

            if analytics:
                rates.append(analytics.daily_completion_rate)

        return sum(rates) / len(rates) if rates else 0.0

    @staticmethod
    def _calculate_monthly_rate(db: Session, user_id, end_date: date) -> float:
        """Calculate average completion rate for the past 30 days"""
        rates = []

        for i in range(30):
            check_date = end_date - timedelta(days=i)

            analytics = (
                db.query(Analytics)
                .filter(
                    and_(Analytics.user_id == user_id, Analytics.date == check_date)
                )
                .first()
            )

            if analytics:
                rates.append(analytics.daily_completion_rate)

        return sum(rates) / len(rates) if rates else 0.0


# Processor instance
processor = AnalyticsProcessor()
