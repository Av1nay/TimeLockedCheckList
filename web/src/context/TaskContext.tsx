/**
 * Task Context
 * Manages task state and operations
 */

import React, { createContext, useState, useCallback, ReactNode } from 'react';
import { Task, TaskCreate, TaskUpdate, TaskContextType } from '../types';
import { taskApi } from '../services/taskApi';

export const TaskContext = createContext<TaskContextType | undefined>(undefined);

interface TaskProviderProps {
    children: ReactNode;
}

export function TaskProvider({ children }: TaskProviderProps) {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [selectedTask, setSelectedTask] = useState<Task | null>(null);

    /**
     * Fetch all tasks
     */
    const fetchTasks = useCallback(async () => {
        try {
            setError(null);
            setLoading(true);
            const fetchedTasks = await taskApi.getTasks();
            setTasks(fetchedTasks);
        } catch (err) {
            const message = err instanceof Error ? err.message : 'Failed to fetch tasks';
            setError(message);
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * Create a new task
     */
    const createTask = useCallback(async (data: TaskCreate) => {
        try {
            setError(null);
            setLoading(true);
            const newTask = await taskApi.createTask(data);
            setTasks((prev) => [...prev, newTask]);
        } catch (err) {
            const message = err instanceof Error ? err.message : 'Failed to create task';
            setError(message);
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * Update a task
     */
    const updateTask = useCallback(async (id: number, data: TaskUpdate) => {
        try {
            setError(null);
            setLoading(true);
            const updatedTask = await taskApi.updateTask(id, data);
            setTasks((prev) => prev.map((task) => (task.id === id ? updatedTask : task)));
            if (selectedTask?.id === id) {
                setSelectedTask(updatedTask);
            }
        } catch (err) {
            const message = err instanceof Error ? err.message : 'Failed to update task';
            setError(message);
            throw err;
        } finally {
            setLoading(false);
        }
    }, [selectedTask]);

    /**
     * Delete a task
     */
    const deleteTask = useCallback(async (id: number) => {
        try {
            setError(null);
            setLoading(true);
            await taskApi.deleteTask(id);
            setTasks((prev) => prev.filter((task) => task.id !== id));
            if (selectedTask?.id === id) {
                setSelectedTask(null);
            }
        } catch (err) {
            const message = err instanceof Error ? err.message : 'Failed to delete task';
            setError(message);
            throw err;
        } finally {
            setLoading(false);
        }
    }, [selectedTask]);

    /**
     * Check/complete a task
     */
    const checkTask = useCallback(async (id: number, notes?: string) => {
        try {
            setError(null);
            await taskApi.checkTask(id, notes);
            // Refresh tasks to get updated status
            await fetchTasks();
        } catch (err) {
            const message = err instanceof Error ? err.message : 'Failed to check task';
            setError(message);
            throw err;
        }
    }, [fetchTasks]);

    /**
     * Skip a task
     */
    const skipTask = useCallback(async (id: number) => {
        try {
            setError(null);
            await taskApi.skipTask(id);
            // Refresh tasks to get updated status
            await fetchTasks();
        } catch (err) {
            const message = err instanceof Error ? err.message : 'Failed to skip task';
            setError(message);
            throw err;
        }
    }, [fetchTasks]);

    /**
     * Select a task
     */
    const selectTask = useCallback((task: Task | null) => {
        setSelectedTask(task);
    }, []);

    /**
     * Clear error
     */
    const clearError = useCallback(() => {
        setError(null);
    }, []);

    const value: TaskContextType = {
        tasks,
        loading,
        error,
        selectedTask,
        fetchTasks,
        createTask,
        updateTask,
        deleteTask,
        checkTask,
        skipTask,
        selectTask,
        clearError,
    };

    return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}
