// src/services/records.service.ts
import api from '@/lib/axios';
import { FinancialRecord, PaginationMeta } from '@/types';

interface ListParams {
  type?:      string;
  category?:  string;
  startDate?: string;
  endDate?:   string;
  minAmount?: number;
  maxAmount?: number;
  sortBy?:    string;
  sortOrder?: string;
  page?:      number;
  limit?:     number;
}

export const recordsService = {
  list: async (params?: ListParams) => {
    const { data } = await api.get('/records', { params });
    return {
      records: data.data.records as FinancialRecord[],
      meta:    data.meta as PaginationMeta,
    };
  },

  getById: async (id: string) => {
    const { data } = await api.get(`/records/${id}`);
    return data.data.record as FinancialRecord;
  },

  create: async (payload: {
    amount:   number;
    type:     string;
    category: string;
    date:     string;
    notes?:   string;
  }) => {
    const { data } = await api.post('/records', payload);
    return data.data.record as FinancialRecord;
  },

  update: async (id: string, payload: Partial<{
    amount:   number;
    type:     string;
    category: string;
    date:     string;
    notes:    string;
  }>) => {
    const { data } = await api.patch(`/records/${id}`, payload);
    return data.data.record as FinancialRecord;
  },

  delete: async (id: string) => {
    await api.delete(`/records/${id}`);
  },
};