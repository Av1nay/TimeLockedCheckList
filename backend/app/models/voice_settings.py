"""
Voice/Audio settings model
"""

from sqlalchemy import Column, String, Integer, Boolean, DateTime, ForeignKey
from datetime import datetime

from app.db.base import Base


class VoiceSettings(Base):
    """
    User's audio/TTS preferences.
    Controls voice type, speed, pitch, volume, language, and TTS toggles.
    """

    __tablename__ = "voice_settings"

    id = Column(Integer, primary_key=True, autoincrement=True, index=True)
    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        unique=True,
        index=True,
    )

    # Voice configuration
    voice_type = Column(
        String(50), default="natural"
    )  # 'male', 'female', 'robotic', 'natural'
    language = Column(String(10), default="en")  # 'en', 'ne'

    # Audio parameters
    volume = Column(Integer, default=80)  # 0-100
    speed = Column(String(50), default="normal")  # 'slow', 'normal', 'fast'
    pitch = Column(String(50), default="normal")  # 'low', 'normal', 'high'

    # Toggles
    tts_enabled = Column(Boolean, default=True)
    notification_tts = Column(Boolean, default=True)  # Speak alerts?
    checklist_tts = Column(Boolean, default=True)  # Speak after task check?

    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def __repr__(self):
        return f"<VoiceSettings(user_id={self.user_id}, voice={self.voice_type}, lang={self.language})>"
