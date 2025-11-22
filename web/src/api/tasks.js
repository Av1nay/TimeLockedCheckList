import client from './client';

export const tasksAPI = {
  getTasks: () => client.get('/tasks'),
  getTask: (id) => client.get(`/tasks/${id}`),
  createTask: (data) => client.post('/tasks', data),
  updateTask: (id, data) => client.put(`/tasks/${id}`, data),
  deleteTask: (id) => client.delete(`/tasks/${id}`),
  checkTask: (id, notes) => client.post(`/tasks/${id}/check`, { notes }),
  skipTask: (id, reason) => client.post(`/tasks/${id}/skip`, { reason }),
  getHistory: (taskId, days = 30) => client.get(`/tasks/${taskId}/history?days=${days}`),
};

export default tasksAPI;
