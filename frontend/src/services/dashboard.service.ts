// src/services/dashboard.service.ts
import api from '@/lib/axios';
import { Summary, TrendPoint, CategoryBreakdown, FinancialRecord } from '@/types';

export const dashboardService = {
  getSummary: async (params?: { startDate?: string; endDate?: string }) => {
    const { data } = await api.get('/dashboard/summary', { params });
    return data.data.summary as Summary;
  },

  getTrends: async (params?: { period?: 'monthly' | 'weekly'; year?: number }) => {
    const { data } = await api.get('/dashboard/trends', { params });
    return data.data.trends as TrendPoint[];
  },

  getCategories: async (params?: {
    type?: 'income' | 'expense';
    startDate?: string;
    endDate?: string;
  }) => {
    const { data } = await api.get('/dashboard/categories', { params });
    return data.data.categories as CategoryBreakdown[];
  },

  getRecent: async (limit = 10) => {
    const { data } = await api.get('/dashboard/recent', { params: { limit } });
    return data.data.recent as FinancialRecord[];
  },
};