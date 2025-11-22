"""
Voice/Audio settings service
Handles user audio preferences
"""

from typing import Optional
from uuid import UUID

from sqlalchemy.orm import Session

from app.models.voice_settings import VoiceSettings
from app.schemas.voice_settings import VoiceSettingsUpdate


class AudioService:
    """Service for managing audio/TTS settings"""

    @staticmethod
    def get_voice_settings(db: Session, user_id: UUID) -> Optional[VoiceSettings]:
        """
        Get voice settings for a user.

        Args:
            db: Database session
            user_id: User ID

        Returns:
            VoiceSettings object or None
        """
        return db.query(VoiceSettings).filter(VoiceSettings.user_id == user_id).first()

    @staticmethod
    def create_voice_settings(db: Session, user_id: UUID) -> VoiceSettings:
        """
        Create default voice settings for a new user.

        Args:
            db: Database session
            user_id: User ID

        Returns:
            Created VoiceSettings object
        """
        settings = VoiceSettings(user_id=user_id)

        db.add(settings)
        db.commit()
        db.refresh(settings)

        return settings

    @staticmethod
    def update_voice_settings(
        db: Session,
        user_id: UUID,
        settings_data: VoiceSettingsUpdate,
    ) -> Optional[VoiceSettings]:
        """
        Update voice settings for a user.

        Args:
            db: Database session
            user_id: User ID
            settings_data: Updated settings data

        Returns:
            Updated VoiceSettings object or None if not found
        """
        settings = AudioService.get_voice_settings(db, user_id)

        if not settings:
            return None

        # Update only provided fields
        update_data = settings_data.model_dump(exclude_unset=True)

        for field, value in update_data.items():
            if value is not None:
                setattr(settings, field, value)

        db.commit()
        db.refresh(settings)

        return settings

    @staticmethod
    def get_available_voices() -> dict:
        """
        Get list of available voices and audio options.

        Returns:
            Dictionary with voice options
        """
        return {
            "voices": [
                {"id": "male", "label": "Male", "gender": "male"},
                {"id": "female", "label": "Female", "gender": "female"},
                {"id": "robotic", "label": "Robotic", "gender": None},
                {"id": "natural", "label": "Natural", "gender": None},
            ],
            "languages": ["en", "ne"],
            "speeds": ["slow", "normal", "fast"],
            "pitches": ["low", "normal", "high"],
        }

    @staticmethod
    def speech_rate_from_speed(speed: str) -> float:
        """
        Convert speed string to actual speech rate value.

        Args:
            speed: 'slow', 'normal', or 'fast'

        Returns:
            Rate value (0.5 to 2.0)
        """
        speed_map = {
            "slow": 0.7,
            "normal": 1.0,
            "fast": 1.5,
        }
        return speed_map.get(speed, 1.0)

    @staticmethod
    def pitch_from_string(pitch: str) -> float:
        """
        Convert pitch string to pitch value.

        Args:
            pitch: 'low', 'normal', or 'high'

        Returns:
            Pitch value (0.5 to 2.0)
        """
        pitch_map = {
            "low": 0.7,
            "normal": 1.0,
            "high": 1.3,
        }
        return pitch_map.get(pitch, 1.0)

    @staticmethod
    def volume_to_percentage(volume: int) -> float:
        """
        Convert volume 0-100 to 0.0-1.0 scale.

        Args:
            volume: Volume 0-100

        Returns:
            Volume as 0.0-1.0
        """
        return min(max(volume / 100.0, 0.0), 1.0)

    @staticmethod
    def build_tts_text(task_title: str, is_completion: bool = True) -> str:
        """
        Build TTS text for a task.

        Args:
            task_title: Title of task
            is_completion: Whether this is a completion announcement

        Returns:
            Text to speak
        """
        if is_completion:
            return f"You completed {task_title}"
        else:
            return f"Task {task_title} is now active"
