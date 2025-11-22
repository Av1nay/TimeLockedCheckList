"""
Time utilities for time-lock enforcement
"""

from datetime import datetime, time, timedelta
from typing import Tuple


def get_seconds_until_time(target_time: time, current_time: datetime = None) -> int:
    """
    Calculate seconds until target time today.

    Args:
        target_time: Target time object
        current_time: Current datetime (defaults to now)

    Returns:
        Number of seconds until target time
    """
    if current_time is None:
        current_time = datetime.utcnow()

    current_time_only = current_time.time()

    # Convert times to seconds for comparison
    current_seconds = (
        current_time_only.hour * 3600
        + current_time_only.minute * 60
        + current_time_only.second
    )

    target_seconds = (
        target_time.hour * 3600 + target_time.minute * 60 + target_time.second
    )

    if target_seconds >= current_seconds:
        return target_seconds - current_seconds
    else:
        # Target time is tomorrow
        return (24 * 3600) - current_seconds + target_seconds


def is_within_time_window(
    start_time: time,
    end_time: time,
    current_time: datetime = None,
) -> bool:
    """
    Check if current time is within a time window.

    Args:
        start_time: Window start time
        end_time: Window end time
        current_time: Current datetime (defaults to now)

    Returns:
        True if within window, False otherwise
    """
    if current_time is None:
        current_time = datetime.utcnow()

    current_time_only = current_time.time()

    return start_time <= current_time_only <= end_time


def get_window_status(
    start_time: time,
    end_time: time,
    current_time: datetime = None,
) -> Tuple[str, int]:
    """
    Get window status and time until status change.

    Args:
        start_time: Window start time
        end_time: Window end time
        current_time: Current datetime (defaults to now)

    Returns:
        Tuple of (status, seconds_to_change)
        status: 'before', 'open', or 'after'
        seconds_to_change: Seconds until next status change
    """
    if current_time is None:
        current_time = datetime.utcnow()

    current_time_only = current_time.time()

    if current_time_only < start_time:
        # Before window
        seconds_to_change = get_seconds_until_time(start_time, current_time)
        return "before", seconds_to_change
    elif current_time_only <= end_time:
        # Within window
        seconds_to_change = get_seconds_until_time(end_time, current_time)
        return "open", seconds_to_change
    else:
        # After window
        seconds_to_change = get_seconds_until_time(start_time, current_time)
        return "after", seconds_to_change
