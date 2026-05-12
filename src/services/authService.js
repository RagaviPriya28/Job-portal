import api from './api';

export const authService = {
  login: async (email, password) => {
    // If using ats_backend use /user_auth/login/, if using jobportal_backend use /auth/login/
    // We'll use the user_auth endpoint as defined in ats_backend
    const response = await api.post('/user_auth/login/', { email, password });
    return response.data;
  },

  register: async (userData) => {
    const response = await api.post('/user_auth/register/', userData);
    return response.data;
  },

  getCurrentUser: async () => {
    const response = await api.get('/user_auth/me/');
    return response.data;
  },

  logout: async (refreshToken) => {
    const response = await api.post('/user_auth/logout/', { refresh: refreshToken });
    return response.data;
  }
};
