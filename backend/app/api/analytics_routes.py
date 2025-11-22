"""Analytics routes."""

from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from datetime import datetime
from app.db.base import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.services.analytics_service import (
    get_today_analytics,
    get_streak,
    get_weekly_stats,
    get_monthly_stats,
    get_history,
)

router = APIRouter(prefix="/analytics", tags=["analytics"])


@router.get("/today", response_model=dict)
def get_today(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get today's analytics."""
    try:
        analytics = get_today_analytics(db, current_user.id)
        return {
            "date": datetime.now().date().isoformat(),
            "analytics": analytics,
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e),
        )


@router.get("/streak", response_model=dict)
def get_current_streak(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get current and best streak information."""
    try:
        current, best = get_streak(db, current_user.id)
        return {
            "current_streak": current,
            "best_streak": best,
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e),
        )


@router.get("/weekly", response_model=dict)
def get_weekly(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get last 7 days analytics (for charts)."""
    try:
        weekly_data = get_weekly_stats(db, current_user.id)
        return {
            "period": "weekly",
            "data": weekly_data,
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e),
        )


@router.get("/monthly", response_model=dict)
def get_monthly(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get last 30 days analytics (for charts)."""
    try:
        monthly_data = get_monthly_stats(db, current_user.id)
        return {
            "period": "monthly",
            "data": monthly_data,
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e),
        )


@router.get("/history", response_model=dict)
def get_task_history(
    current_user: User = Depends(get_current_user),
    days: int = Query(30, ge=1, le=365),
    db: Session = Depends(get_db),
):
    """Get task history for last N days."""
    try:
        history = get_history(db, current_user.id, days)
        return {
            "days": days,
            "history": history,
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e),
        )
