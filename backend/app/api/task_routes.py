"""Task management routes."""

from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List
from app.db.base import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.schemas.task import (
    TaskCreate,
    TaskResponse,
    TaskStatusResponse,
    TaskCheckRequest,
)
from app.services.task_service import (
    create_task,
    get_user_tasks,
    get_task_by_id,
    update_task,
    delete_task,
    get_task_status,
    check_task,
    skip_task,
    get_task_history,
    reset_daily_tasks,
)

router = APIRouter(prefix="/tasks", tags=["tasks"])


@router.post("", response_model=TaskResponse, status_code=status.HTTP_201_CREATED)
def create_new_task(
    task_data: TaskCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Create a new task."""
    task = create_task(db, current_user.id, task_data)
    return task


@router.get("", response_model=List[TaskResponse])
def list_tasks(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get all tasks for current user."""
    tasks = get_user_tasks(db, current_user.id)
    return tasks


@router.get("/{task_id}", response_model=TaskResponse)
def get_task(
    task_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get a specific task."""
    task = get_task_by_id(db, task_id)
    if not task or task.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found",
        )
    return task


@router.get("/{task_id}/status", response_model=TaskStatusResponse)
def get_status(
    task_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get task's current status (LOCKED/OPEN/COMPLETED/MISSED/SKIPPED)."""
    task = get_task_by_id(db, task_id)
    if not task or task.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found",
        )

    status_info = get_task_status(db, task, current_user.timezone)
    return status_info


@router.put("/{task_id}", response_model=TaskResponse)
def update_existing_task(
    task_id: int,
    task_data: TaskCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Update a task."""
    task = get_task_by_id(db, task_id)
    if not task or task.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found",
        )

    task = update_task(db, task, task_data)
    return task


@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_existing_task(
    task_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Delete a task."""
    task = get_task_by_id(db, task_id)
    if not task or task.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found",
        )

    delete_task(db, task)
    return None


@router.post("/{task_id}/check", response_model=dict)
def check_task_endpoint(
    task_id: int,
    check_request: TaskCheckRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Check/complete a task.

    Time-lock enforcement happens here:
    - LOCKED: Cannot check before start_time
    - OPEN: Can check between start_time and end_time
    - MISSED: Cannot check after end_time
    """
    task = get_task_by_id(db, task_id)
    if not task or task.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found",
        )

    try:
        result = check_task(db, task, current_user.timezone, check_request)
        return {
            "success": True,
            "message": "Task checked successfully",
            "task": result,
        }
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e),
        )


@router.post("/{task_id}/skip", response_model=dict)
def skip_task_endpoint(
    task_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Skip a task (mark as skipped for today)."""
    task = get_task_by_id(db, task_id)
    if not task or task.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found",
        )

    result = skip_task(db, task, current_user.timezone)
    return {
        "success": True,
        "message": "Task skipped",
        "task": result,
    }


@router.get("/{task_id}/history", response_model=dict)
def get_task_check_history(
    task_id: int,
    days: int = Query(7, ge=1, le=365),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get task completion history (last N days)."""
    task = get_task_by_id(db, task_id)
    if not task or task.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found",
        )

    history = get_task_history(db, task_id, days)
    return {
        "task_id": task_id,
        "task_name": task.title,
        "history": history,
    }


@router.post("/reset-daily", status_code=status.HTTP_200_OK)
def reset_daily(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Reset daily tasks (usually called at midnight).
    This resets is_completed_today flag for all daily repeating tasks.
    """
    reset_daily_tasks(db, current_user.id)
    return {"success": True, "message": "Daily tasks reset"}
