/**
 * Status colors for task states
 */

import { TaskStatus } from '../types';

export const statusColors: Record<TaskStatus, string> = {
    locked: '#9E9E9E', // Gray
    open: '#4CAF50', // Green
    completed: '#2196F3', // Blue
    missed: '#F44336', // Red
    skipped: '#FF9800', // Orange
};

export default statusColors;
