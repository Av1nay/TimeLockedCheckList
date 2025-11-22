import client from './client';

export const analyticsAPI = {
  getTodayStats: () => client.get('/analytics/today'),
  getWeeklyStats: () => client.get('/analytics/weekly'),
  getMonthlyStats: (year, month) => client.get(`/analytics/monthly?year=${year}&month=${month}`),
  getStreak: () => client.get('/analytics/streak'),
  getHistory: (days = 30) => client.get(`/analytics/history?days=${days}`),
};

export default analyticsAPI;
