/**
 * Context for task state management
 */
import React, { createContext, useState, useCallback, useEffect } from 'react';
import tasksAPI from '../api/tasks';

export const TaskContext = createContext();

export function TaskProvider({ children }) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await tasksAPI.getTasks();
      setTasks(response.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const createTask = useCallback(async (taskData) => {
    try {
      setError(null);
      const response = await tasksAPI.createTask(taskData);
      setTasks([...tasks, response.data]);
      return response.data;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, [tasks]);

  const updateTask = useCallback(async (id, taskData) => {
    try {
      setError(null);
      const response = await tasksAPI.updateTask(id, taskData);
      setTasks(tasks.map((t) => (t.id === id ? response.data : t)));
      return response.data;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, [tasks]);

  const deleteTask = useCallback(async (id) => {
    try {
      setError(null);
      await tasksAPI.deleteTask(id);
      setTasks(tasks.filter((t) => t.id !== id));
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, [tasks]);

  const checkTask = useCallback(async (id, notes) => {
    try {
      setError(null);
      const response = await tasksAPI.checkTask(id, notes);
      await fetchTasks(); // Refresh tasks
      return response.data;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, [fetchTasks]);

  const value = {
    tasks,
    loading,
    error,
    fetchTasks,
    createTask,
    updateTask,
    deleteTask,
    checkTask,
  };

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}
