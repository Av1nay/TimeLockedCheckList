/**
 * Task Status Calculator
 * Determines task status based on current time and task time window
 */

import { Task, TaskStatus } from '../types';
import { parse, isAfter, isBefore, isWithinInterval } from 'date-fns';

/**
 * Calculate current status of a task based on time window
 */
export function calculateTaskStatus(task: Task): TaskStatus {
    // If already completed today, return completed
    if (task.is_completed_today) {
        return 'completed';
    }

    // If skipped, return skipped
    if (task.is_skipped) {
        return 'skipped';
    }

    const now = new Date();
    const today = new Date();

    // Parse start and end times
    const startTime = parse(task.start_time, 'HH:mm', today);
    const endTime = parse(task.end_time, 'HH:mm', today);

    // Check if we're before the start time
    if (isBefore(now, startTime)) {
        return 'locked';
    }

    // Check if we're after the end time
    if (isAfter(now, endTime)) {
        return 'missed';
    }

    // We're within the time window
    return 'open';
}

/**
 * Calculate seconds until window opens
 */
export function getSecondsUntilOpen(task: Task): number | null {
    const status = calculateTaskStatus(task);

    if (status !== 'locked') {
        return null;
    }

    const now = new Date();
    const today = new Date();
    const startTime = parse(task.start_time, 'HH:mm', today);

    const diffMs = startTime.getTime() - now.getTime();
    return Math.floor(diffMs / 1000);
}

/**
 * Calculate seconds until window closes
 */
export function getSecondsUntilClose(task: Task): number | null {
    const status = calculateTaskStatus(task);

    if (status !== 'open') {
        return null;
    }

    const now = new Date();
    const today = new Date();
    const endTime = parse(task.end_time, 'HH:mm', today);

    const diffMs = endTime.getTime() - now.getTime();
    return Math.floor(diffMs / 1000);
}

/**
 * Format seconds into human-readable time
 */
export function formatTimeRemaining(seconds: number): string {
    if (seconds < 0) return '0s';

    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) {
        return `${hours}h ${minutes}m`;
    } else if (minutes > 0) {
        return `${minutes}m ${secs}s`;
    } else {
        return `${secs}s`;
    }
}

/**
 * Check if task can be checked (completed)
 */
export function canCheckTask(task: Task): boolean {
    const status = calculateTaskStatus(task);
    return status === 'open';
}

/**
 * Get status color for UI
 */
export function getStatusColor(status: TaskStatus): string {
    switch (status) {
        case 'locked':
            return '#9E9E9E'; // Gray
        case 'open':
            return '#4CAF50'; // Green
        case 'completed':
            return '#2196F3'; // Blue
        case 'missed':
            return '#F44336'; // Red
        case 'skipped':
            return '#FF9800'; // Orange
        default:
            return '#9E9E9E';
    }
}

/**
 * Get status icon
 */
export function getStatusIcon(status: TaskStatus): string {
    switch (status) {
        case 'locked':
            return '🔒';
        case 'open':
            return '✅';
        case 'completed':
            return '✓';
        case 'missed':
            return '❌';
        case 'skipped':
            return '⏭️';
        default:
            return '•';
    }
}

/**
 * Get status label
 */
export function getStatusLabel(status: TaskStatus): string {
    switch (status) {
        case 'locked':
            return 'Locked';
        case 'open':
            return 'Available';
        case 'completed':
            return 'Completed';
        case 'missed':
            return 'Missed';
        case 'skipped':
            return 'Skipped';
        default:
            return 'Unknown';
    }
}
