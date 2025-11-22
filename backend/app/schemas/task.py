"""
Task schemas for API requests/responses
"""

from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime, time


class TaskCategoryResponse(BaseModel):
    """Task category response"""

    id: int
    name: str
    color: Optional[str] = None
    icon: Optional[str] = None

    class Config:
        from_attributes = True


class TaskBase(BaseModel):
    """Base task schema"""

    title: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = None
    start_time: time
    end_time: time
    category_id: Optional[int] = None


class TaskCreate(TaskBase):
    """Schema for creating a task"""

    is_daily_repeating: bool = True


class TaskUpdate(BaseModel):
    """Schema for updating a task"""

    title: Optional[str] = None
    description: Optional[str] = None
    start_time: Optional[time] = None
    end_time: Optional[time] = None
    category_id: Optional[int] = None


class TaskResponse(TaskBase):
    """Schema for task response"""

    id: int
    user_id: int
    is_completed_today: bool
    is_skipped: bool
    completed_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class TaskStatusResponse(BaseModel):
    """Task status with time-lock info"""

    id: int
    title: str
    status: str  # 'locked', 'open', 'completed', 'missed', 'skipped'
    is_completed_today: bool
    is_skipped: bool
    start_time: time
    end_time: time
    time_until_window_opens: Optional[int] = None  # Seconds
    time_until_window_closes: Optional[int] = None  # Seconds
    description: Optional[str] = None


class TaskCheckRequest(BaseModel):
    """Request to check/complete a task"""

    notes: Optional[str] = None


class TaskCheckResponse(BaseModel):
    """Response after checking a task"""

    task_id: int
    status: str
    was_on_time: bool
    timestamp: datetime
    message: str
