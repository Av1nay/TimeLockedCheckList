"""
Voice/Audio settings schemas
"""

from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from uuid import UUID


class VoiceSettingsBase(BaseModel):
    """Base voice settings schema"""

    voice_type: Optional[str] = Field(
        None, description="'male', 'female', 'robotic', 'natural'"
    )
    language: Optional[str] = Field(None, description="'en' or 'ne'")
    volume: Optional[int] = Field(None, ge=0, le=100, description="0-100")
    speed: Optional[str] = Field(None, description="'slow', 'normal', 'fast'")
    pitch: Optional[str] = Field(None, description="'low', 'normal', 'high'")
    tts_enabled: Optional[bool] = None
    notification_tts: Optional[bool] = None
    checklist_tts: Optional[bool] = None


class VoiceSettingsUpdate(VoiceSettingsBase):
    """Schema for updating voice settings"""

    pass


class VoiceSettingsResponse(VoiceSettingsBase):
    """Schema for voice settings response"""

    id: UUID
    user_id: UUID
    voice_type: str
    language: str
    volume: int
    speed: str
    pitch: str
    tts_enabled: bool
    notification_tts: bool
    checklist_tts: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class VoiceOption(BaseModel):
    """Available voice option"""

    id: str
    label: str
    gender: Optional[str] = None


class AvailableVoices(BaseModel):
    """Available voices for the platform"""

    voices: list[VoiceOption]
    languages: list[str]
    speeds: list[str]
    pitches: list[str]


class AudioTestRequest(BaseModel):
    """Request to test audio settings"""

    text: str = Field(..., min_length=1, max_length=500)
    voice_type: Optional[str] = None
    language: Optional[str] = None
    volume: Optional[int] = None
    speed: Optional[str] = None
    pitch: Optional[str] = None
