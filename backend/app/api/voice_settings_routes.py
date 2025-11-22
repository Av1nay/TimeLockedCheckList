"""Voice settings routes."""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.db.base import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.schemas.voice_settings import VoiceSettingsResponse, VoiceSettingsUpdate
from app.services.audio_service import (
    get_voice_settings,
    update_voice_settings,
    get_available_voices,
    test_audio,
)

router = APIRouter(prefix="/settings/audio", tags=["voice-settings"])


@router.get("", response_model=VoiceSettingsResponse)
def get_audio_settings(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get user's voice/audio settings."""
    settings = get_voice_settings(db, current_user.id)
    if not settings:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Voice settings not found",
        )
    return settings


@router.put("", response_model=VoiceSettingsResponse)
def update_audio_settings(
    settings_data: VoiceSettingsUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Update user's voice/audio settings."""
    try:
        settings = update_voice_settings(db, current_user.id, settings_data)
        return settings
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e),
        )


@router.get("/voices", response_model=dict)
def get_voices():
    """Get available voices for all languages."""
    voices = get_available_voices()
    return {
        "voices": voices,
    }


@router.post("/test", status_code=status.HTTP_200_OK)
def test_voice_settings(
    test_data: dict,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Test voice settings with sample text.

    Request body:
    {
        "text": "You completed your morning task",
        "voice_type": "female",
        "language": "en",
        "speed": "normal",
        "pitch": "normal",
        "volume": 80
    }
    """
    try:
        result = test_audio(db, current_user.id, test_data)
        return {
            "success": True,
            "message": "Audio test completed",
            "settings": result,
        }
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e),
        )
