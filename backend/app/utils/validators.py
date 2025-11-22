"""
Data validation utilities
"""

from datetime import time


def validate_time_window(start_time: time, end_time: time) -> bool:
    """
    Validate that time window is valid.

    Args:
        start_time: Window start time
        end_time: Window end time

    Returns:
        True if valid

    Raises:
        ValueError: If window is invalid
    """
    if start_time >= end_time:
        raise ValueError("start_time must be before end_time")

    return True


def validate_volume(volume: int) -> bool:
    """Validate volume is in valid range"""
    if not (0 <= volume <= 100):
        raise ValueError("Volume must be 0-100")
    return True
