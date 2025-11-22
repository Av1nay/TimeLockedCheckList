"""
Notification Service - APScheduler based task scheduler
Monitors task windows and sends alerts
"""

import logging
from datetime import datetime, timedelta
from apscheduler.schedulers.background import BackgroundScheduler
from sqlalchemy.orm import Session
from sqlalchemy import and_

from app.db.session import SessionLocal
from app.models.task import Task
from app.models.task_check import TaskCheck
from app.models.voice_settings import VoiceSettings
from app.core.constants import AlertType

logger = logging.getLogger(__name__)


class NotificationScheduler:
    """Manages scheduled notifications for task windows"""

    def __init__(self):
        self.scheduler = BackgroundScheduler()
        self.job_id = "task_monitor"

    def start(self):
        """Start the scheduler"""
        if not self.scheduler.running:
            self.scheduler.add_job(
                self.check_task_windows,
                "interval",
                minutes=1,
                id=self.job_id,
                replace_existing=True,
            )
            self.scheduler.start()
            logger.info("Notification scheduler started")

    def stop(self):
        """Stop the scheduler"""
        if self.scheduler.running:
            self.scheduler.shutdown()
            logger.info("Notification scheduler stopped")

    def check_task_windows(self):
        """
        Check all task windows and send alerts.
        Called every minute.
        """
        db = SessionLocal()
        try:
            current_time = datetime.utcnow()

            # Get all tasks
            tasks = db.query(Task).all()

            for task in tasks:
                self._check_task_alerts(db, task, current_time)
        finally:
            db.close()

    def _check_task_alerts(self, db: Session, task: Task, current_time: datetime):
        """
        Check if alerts should be sent for a task.
        """
        current_time_only = current_time.time()

        # Get user's voice settings for TTS
        voice_settings = (
            db.query(VoiceSettings)
            .filter(VoiceSettings.user_id == task.user_id)
            .first()
        )

        # Alert 5 minutes before task starts
        five_min_before = self._subtract_minutes(task.start_time, 5)
        if self._time_matches(current_time_only, five_min_before):
            self._send_alert(
                db,
                task,
                AlertType.BEFORE_TASK,
                f"Task '{task.title}' starts in 5 minutes",
                voice_settings,
            )

        # Alert when task starts
        if self._time_matches(current_time_only, task.start_time):
            self._send_alert(
                db,
                task,
                AlertType.TASK_STARTED,
                f"Task '{task.title}' is now active",
                voice_settings,
            )

        # Alert 5 minutes before task closes
        five_min_before_end = self._subtract_minutes(task.end_time, 5)
        if self._time_matches(current_time_only, five_min_before_end):
            self._send_alert(
                db,
                task,
                AlertType.TASK_CLOSING,
                f"Task '{task.title}' closes in 5 minutes",
                voice_settings,
            )

        # Mark as missed if window has closed
        if (
            current_time_only > task.end_time
            and not task.is_completed_today
            and not task.is_skipped
        ):
            task.is_skipped = True  # Mark as missed

            task_check = TaskCheck(
                user_id=task.user_id,
                task_id=task.id,
                checked_date=current_time.date(),
                checked_time=current_time,
                was_on_time=False,
                status="missed",
            )

            db.add(task_check)
            db.commit()

            self._send_alert(
                db,
                task,
                AlertType.TASK_CLOSED,
                f"Task '{task.title}' has closed and was not completed",
                voice_settings,
            )

    def _send_alert(
        self,
        db: Session,
        task: Task,
        alert_type: str,
        message: str,
        voice_settings: VoiceSettings = None,
    ):
        """
        Send an alert notification.
        In production, this would queue to message service (email, SMS, push).
        """
        logger.info(f"Alert: {message} (User: {task.user_id})")

        # If user has TTS notifications enabled, queue TTS job
        if voice_settings and voice_settings.notification_tts:
            # Queue to audio service for TTS generation
            # This could be Redis queue, Celery, etc.
            logger.debug(f"Queued TTS notification for user {task.user_id}: {message}")

    @staticmethod
    def _time_matches(current_time, target_time, tolerance_minutes=1):
        """Check if current time matches target time (within tolerance)"""
        tolerance = timedelta(minutes=tolerance_minutes)

        current_dt = datetime.combine(datetime.today(), current_time)
        target_dt = datetime.combine(datetime.today(), target_time)

        return abs((current_dt - target_dt).total_seconds()) < tolerance.total_seconds()

    @staticmethod
    def _subtract_minutes(target_time, minutes):
        """Subtract minutes from a time object"""
        dt = datetime.combine(datetime.today(), target_time)
        result = dt - timedelta(minutes=minutes)
        return result.time()


# Global scheduler instance
scheduler = NotificationScheduler()
