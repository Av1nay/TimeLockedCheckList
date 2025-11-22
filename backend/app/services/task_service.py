"""
Task service
Provides module-level functions that match route imports.
Uses integer primary keys (SQLite-compatible).
"""

from datetime import datetime, timedelta
from typing import Optional, List

from sqlalchemy.orm import Session

from app.models.task import Task, TaskCategory
from app.models.task_check import TaskCheck
from app.schemas.task import TaskCreate, TaskUpdate
from app.core.constants import TaskStatus
from app.utils.time_utils import get_window_status


def create_task(db: Session, user_id: int, task_data: TaskCreate) -> Task:
    task = Task(
        user_id=user_id,
        title=task_data.title,
        description=task_data.description,
        start_time=task_data.start_time,
        end_time=task_data.end_time,
        category_id=task_data.category_id,
        is_daily_repeating=task_data.is_daily_repeating,
    )

    db.add(task)
    db.commit()
    db.refresh(task)

    return task


def get_user_tasks(db: Session, user_id: int) -> List[Task]:
    return db.query(Task).filter(Task.user_id == user_id).all()


def get_task_by_id(db: Session, task_id: int) -> Optional[Task]:
    return db.query(Task).filter(Task.id == task_id).first()


def update_task(db: Session, task: Task, task_data: TaskUpdate) -> Task:
    if task_data.title is not None:
        task.title = task_data.title
    if task_data.description is not None:
        task.description = task_data.description
    if task_data.start_time is not None:
        task.start_time = task_data.start_time
    if task_data.end_time is not None:
        task.end_time = task_data.end_time
    if task_data.category_id is not None:
        task.category_id = task_data.category_id

    db.commit()
    db.refresh(task)
    return task


def delete_task(db: Session, task: Task) -> None:
    db.delete(task)
    db.commit()


def _compute_status_and_timers(task: Task, current_time: datetime):
    # Returns (status_str, secs_until_open, secs_until_close)
    if task.is_skipped:
        return TaskStatus.SKIPPED, None, None

    if task.is_completed_today:
        return TaskStatus.COMPLETED, None, None

    status, secs_to_change = get_window_status(
        task.start_time, task.end_time, current_time
    )
    if status == "before":
        seconds_until_open = secs_to_change
        return TaskStatus.LOCKED, seconds_until_open, None
    elif status == "open":
        return TaskStatus.OPEN, None, secs_to_change
    else:
        return TaskStatus.MISSED, None, None


def get_task_status(db: Session, task: Task, timezone: Optional[str] = None):
    # For now we compute in UTC. timezone param reserved for future use.
    now = datetime.utcnow()
    status, secs_until_open, secs_until_close = _compute_status_and_timers(task, now)

    return {
        "id": task.id,
        "title": task.title,
        "status": status.value if hasattr(status, "value") else status,
        "is_completed_today": bool(task.is_completed_today),
        "is_skipped": bool(task.is_skipped),
        "start_time": task.start_time,
        "end_time": task.end_time,
        "time_until_window_opens": secs_until_open,
        "time_until_window_closes": secs_until_close,
        "description": task.description,
    }


def check_task(db: Session, task: Task, timezone: Optional[str], check_request) -> Task:
    now = datetime.utcnow()

    if task.is_completed_today:
        raise ValueError("Task already completed today")

    if task.is_skipped:
        raise ValueError("Task was skipped")

    current_time_only = now.time()

    if current_time_only < task.start_time:
        raise ValueError("Task window not open yet")

    was_on_time = current_time_only <= task.end_time

    if not was_on_time:
        # Disallow checking if missed
        raise ValueError("Task window has closed - task marked as missed")

    # Mark completed
    task.is_completed_today = True
    task.completed_at = now

    task_check = TaskCheck(
        user_id=task.user_id,
        task_id=task.id,
        checked_date=now.date(),
        checked_time=now,
        was_on_time=was_on_time,
        status="completed",
        notes=(
            getattr(check_request, "notes", None) if check_request is not None else None
        ),
        time_zone=timezone,
    )

    db.add(task_check)
    db.commit()
    db.refresh(task)

    # Return a serializable representation (dict) so route handlers can embed it into responses
    return {
        "id": task.id,
        "title": task.title,
        "description": task.description,
        "start_time": task.start_time,
        "end_time": task.end_time,
        "user_id": task.user_id,
        "is_completed_today": bool(task.is_completed_today),
        "is_skipped": bool(task.is_skipped),
        "completed_at": task.completed_at.isoformat() if task.completed_at else None,
        "created_at": task.created_at.isoformat() if task.created_at else None,
        "updated_at": task.updated_at.isoformat() if task.updated_at else None,
    }


def skip_task(db: Session, task: Task, timezone: Optional[str] = None):
    task.is_skipped = True
    task.skip_reason = "user_skipped"

    now = datetime.utcnow()
    task_check = TaskCheck(
        user_id=task.user_id,
        task_id=task.id,
        checked_date=now.date(),
        checked_time=now,
        was_on_time=None,
        status="skipped",
        notes=task.skip_reason,
        time_zone=timezone,
    )

    db.add(task_check)
    db.commit()
    db.refresh(task)

    return task


def get_task_history(db: Session, task_id: int, days: int = 7):
    from datetime import date

    cutoff = date.today() - timedelta(days=days)
    rows = (
        db.query(TaskCheck)
        .filter(TaskCheck.task_id == task_id)
        .filter(TaskCheck.checked_date >= cutoff)
        .order_by(TaskCheck.checked_date.desc())
        .all()
    )

    history = []
    for r in rows:
        history.append(
            {
                "checked_date": r.checked_date.isoformat(),
                "checked_time": r.checked_time.isoformat(),
                "was_on_time": r.was_on_time,
                "status": r.status,
                "notes": r.notes,
            }
        )

    return history


def reset_daily_tasks(db: Session, user_id: int) -> int:
    tasks = (
        db.query(Task)
        .filter(Task.user_id == user_id, Task.is_daily_repeating == True)
        .all()
    )

    for task in tasks:
        task.is_completed_today = False
        task.is_skipped = False
        task.completed_at = None
        task.skip_reason = None

    db.commit()

    return len(tasks)
