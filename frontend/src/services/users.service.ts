// src/services/users.service.ts
import api from '@/lib/axios';
import { User } from '@/types';

interface ListParams {
  role?:   string;
  status?: string;
  page?:   number;
  limit?:  number;
}

interface UpdateUserPayload {
  role?:   string;
  status?: string;
}

export const usersService = {
  list: async (params?: ListParams) => {
    const { data } = await api.get('/users', { params });
    return {
      users: data.data.users as User[],
      meta:  data.meta,
    };
  },

  getById: async (id: string) => {
    const { data } = await api.get(`/users/${id}`);
    return data.data.user as User;
  },

  update: async (id: string, payload: UpdateUserPayload) => {
    const { data } = await api.patch(`/users/${id}`, payload);
    return data.data.user as User;
  },

  delete: async (id: string) => {
    await api.delete(`/users/${id}`);
  },
};