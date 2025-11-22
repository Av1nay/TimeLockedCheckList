import client from './client';

export const authAPI = {
  register: (data) => client.post('/auth/register', data),
  login: (email, password) => client.post('/auth/login', { email, password }),
  refresh: (refreshToken) => client.post('/auth/refresh', { refresh_token: refreshToken }),
  logout: () => client.post('/auth/logout'),
};

export default authAPI;
