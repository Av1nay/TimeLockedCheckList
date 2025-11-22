"""
Application constants and enumerations
"""

from enum import Enum


# Task status constants
class TaskStatus(str, Enum):
    """Possible task statuses"""

    LOCKED = "locked"  # Before task window
    OPEN = "open"  # Within task window
    MISSED = "missed"  # After task window, not completed
    COMPLETED = "completed"  # Checked within window
    SKIPPED = "skipped"  # User skipped it


# Voice types
class VoiceType(str, Enum):
    """Available voice types"""

    MALE = "male"
    FEMALE = "female"
    ROBOTIC = "robotic"
    NATURAL = "natural"


# Speech speed
class SpeechSpeed(str, Enum):
    """Speech speed options"""

    SLOW = "slow"
    NORMAL = "normal"
    FAST = "fast"


# Speech pitch
class SpeechPitch(str, Enum):
    """Speech pitch options"""

    LOW = "low"
    NORMAL = "normal"
    HIGH = "high"


# Languages
class Language(str, Enum):
    """Supported languages"""

    ENGLISH = "en"
    NEPALI = "ne"


# Alert types
class AlertType(str, Enum):
    """Types of alerts that can be sent"""

    BEFORE_TASK = "before_task"  # 5 min before window
    TASK_STARTED = "task_started"  # Window opened
    TASK_CLOSING = "task_closing"  # 5 min before window closes
    TASK_CLOSED = "task_closed"  # Window closed, task missed
    COMPLETED = "completed"  # User completed task


# Category presets
DEFAULT_CATEGORIES = [
    {"name": "Morning", "color": "#FF6B6B", "icon": "sunrise"},
    {"name": "Work", "color": "#4ECDC4", "icon": "briefcase"},
    {"name": "Evening", "color": "#FFE66D", "icon": "sunset"},
    {"name": "Health", "color": "#95E1D3", "icon": "heart"},
    {"name": "Learning", "color": "#A8D8EA", "icon": "book"},
]

# Time-lock enforcement rules
TASK_CHECK_GRACE_PERIOD_SECONDS = 0  # No grace period - strict enforcement

# Notification retry
NOTIFICATION_MAX_RETRIES = 3
NOTIFICATION_RETRY_DELAY_SECONDS = 60

# Pagination defaults
DEFAULT_PAGE_SIZE = 20
MAX_PAGE_SIZE = 100

# Rate limiting
RATE_LIMIT_BY_ENDPOINT = {
    "auth.login": "5/minute",
    "auth.register": "5/minute",
    "tasks.check": "100/minute",
    "default": "100/minute",
}
