// src/services/profile.service.ts
import api from '@/lib/axios';
import { User } from '@/types';

export const profileService = {
  getMe: async () => {
    const { data } = await api.get('/users/me');
    return data.data.user as User;
  },

  updateName: async (name: string) => {
    const { data } = await api.patch('/users/me', { name });
    return data.data.user as User;
  },

  updatePassword: async (currentPassword: string, newPassword: string) => {
    const { data } = await api.patch('/users/me', { currentPassword, newPassword });
    return data.data.user as User;
  },
};