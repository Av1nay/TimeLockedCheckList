/**
 * Task API service
 */

import apiClient, { getErrorMessage } from './api';
import {
    Task,
    TaskCreate,
    TaskUpdate,
    TaskStatusResponse,
    TaskCheckRequest,
    TaskCheckResponse,
} from '../types';

export const taskApi = {
    /**
     * Get all tasks for current user
     */
    async getTasks(): Promise<Task[]> {
        try {
            const response = await apiClient.get<Task[]>('/tasks');
            return response.data;
        } catch (error) {
            throw new Error(getErrorMessage(error));
        }
    },

    /**
     * Get a specific task
     */
    async getTask(id: number): Promise<Task> {
        try {
            const response = await apiClient.get<Task>(`/tasks/${id}`);
            return response.data;
        } catch (error) {
            throw new Error(getErrorMessage(error));
        }
    },

    /**
     * Create a new task
     */
    async createTask(data: TaskCreate): Promise<Task> {
        try {
            const response = await apiClient.post<Task>('/tasks', data);
            return response.data;
        } catch (error) {
            throw new Error(getErrorMessage(error));
        }
    },

    /**
     * Update a task
     */
    async updateTask(id: number, data: TaskUpdate): Promise<Task> {
        try {
            const response = await apiClient.put<Task>(`/tasks/${id}`, data);
            return response.data;
        } catch (error) {
            throw new Error(getErrorMessage(error));
        }
    },

    /**
     * Delete a task
     */
    async deleteTask(id: number): Promise<void> {
        try {
            await apiClient.delete(`/tasks/${id}`);
        } catch (error) {
            throw new Error(getErrorMessage(error));
        }
    },

    /**
     * Get task status with time-lock info
     */
    async getTaskStatus(id: number): Promise<TaskStatusResponse> {
        try {
            const response = await apiClient.get<TaskStatusResponse>(`/tasks/${id}/status`);
            return response.data;
        } catch (error) {
            throw new Error(getErrorMessage(error));
        }
    },

    /**
     * Check/complete a task
     */
    async checkTask(id: number, notes?: string): Promise<TaskCheckResponse> {
        try {
            const request: TaskCheckRequest = notes ? { notes } : {};
            const response = await apiClient.post<{ task: TaskCheckResponse }>(
                `/tasks/${id}/check`,
                request
            );
            return response.data.task;
        } catch (error) {
            throw new Error(getErrorMessage(error));
        }
    },

    /**
     * Skip a task
     */
    async skipTask(id: number): Promise<void> {
        try {
            await apiClient.post(`/tasks/${id}/skip`);
        } catch (error) {
            throw new Error(getErrorMessage(error));
        }
    },

    /**
     * Get task history
     */
    async getTaskHistory(id: number, days: number = 7): Promise<any> {
        try {
            const response = await apiClient.get(`/tasks/${id}/history`, {
                params: { days },
            });
            return response.data;
        } catch (error) {
            throw new Error(getErrorMessage(error));
        }
    },

    /**
     * Reset daily tasks
     */
    async resetDailyTasks(): Promise<void> {
        try {
            await apiClient.post('/tasks/reset-daily');
        } catch (error) {
            throw new Error(getErrorMessage(error));
        }
    },
};
