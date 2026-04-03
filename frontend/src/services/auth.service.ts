// src/services/auth.service.ts
import api from '@/lib/axios';
import { User } from '@/types';

export const authService = {
  login: async (email: string, password: string) => {
    const { data } = await api.post('/auth/login', { email, password });
    return data.data as { user: User; accessToken: string };
  },

  register: async (payload: {
    name: string; email: string; password: string; role: string;
  }) => {
    const { data } = await api.post('/auth/register', payload);
    return data.data as { user: User };
  },

  logout: async () => {
    await api.post('/auth/logout');
  },

  refresh: async () => {
    const { data } = await api.post('/auth/refresh');
    return data.data as { accessToken: string };
  },

  getMe: async () => {
    const { data } = await api.get('/users/me');
    return data.data as { user: User };
  },
};