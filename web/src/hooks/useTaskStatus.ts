/**
 * Custom hook for real-time task status updates
 * Polls task status and triggers updates
 */

import { useState, useEffect, useCallback } from 'react';
import { Task, TaskStatus } from '../types';
import { calculateTaskStatus, getSecondsUntilOpen, getSecondsUntilClose } from '../services/taskStatus';

interface TaskStatusInfo {
    status: TaskStatus;
    secondsUntilOpen: number | null;
    secondsUntilClose: number | null;
}

export function useTaskStatus(task: Task, refreshInterval: number = 30000) {
    const [statusInfo, setStatusInfo] = useState<TaskStatusInfo>(() => ({
        status: calculateTaskStatus(task),
        secondsUntilOpen: getSecondsUntilOpen(task),
        secondsUntilClose: getSecondsUntilClose(task),
    }));

    const updateStatus = useCallback(() => {
        const newStatus = calculateTaskStatus(task);
        const newSecondsUntilOpen = getSecondsUntilOpen(task);
        const newSecondsUntilClose = getSecondsUntilClose(task);

        setStatusInfo({
            status: newStatus,
            secondsUntilOpen: newSecondsUntilOpen,
            secondsUntilClose: newSecondsUntilClose,
        });
    }, [task]);

    // Update status on task change
    useEffect(() => {
        updateStatus();
    }, [task, updateStatus]);

    // Poll for status updates
    useEffect(() => {
        const interval = setInterval(updateStatus, refreshInterval);
        return () => clearInterval(interval);
    }, [updateStatus, refreshInterval]);

    return statusInfo;
}
