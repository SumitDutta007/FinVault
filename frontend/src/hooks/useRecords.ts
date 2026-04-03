// src/hooks/useRecords.ts
'use client';

import { useState, useCallback } from 'react';
import { recordsService } from '@/services/records.service';
import { FinancialRecord, PaginationMeta } from '@/types';
import { toast } from 'sonner';
import type { RecordFormData } from '@/lib/schemas/record.schema';

interface Filters {
  type?:      string;
  category?:  string;
  startDate?: string;
  endDate?:   string;
  sortBy?:    string;
  sortOrder?: string;
  page?:      number;
  limit?:     number;
}

export const useRecords = () => {
  const [records,  setRecords]  = useState<FinancialRecord[]>([]);
  const [meta,     setMeta]     = useState<PaginationMeta | null>(null);
  const [loading,  setLoading]  = useState(false);
  const [filters,  setFilters]  = useState<Filters>({ page: 1, limit: 20, sortBy: 'date', sortOrder: 'desc' });

  const fetchRecords = useCallback(async (overrides?: Filters) => {
  setLoading(true);
  // Always use overrides directly — never merge with stale state
  const params = overrides ?? filters;
  try {
    const { records, meta } = await recordsService.list(params);
    setRecords(records);
    setMeta(meta);
  } catch (err: any) {
    toast.error(err?.response?.data?.message ?? 'Failed to fetch records');
  } finally {
    setLoading(false);
  }
}, [filters]);

  // src/hooks/useRecords.ts
const applyFilters = useCallback((newFilters: Filters) => {
  const updated = { ...filters, ...newFilters, page: 1 };
  setFilters(updated);
  fetchRecords(updated); // pass directly, don't rely on state
}, [filters, fetchRecords]);

  const changePage = (page: number) => {
    const updated = { ...filters, page };
    setFilters(updated);
    fetchRecords(updated);
  };

  const createRecord = async (data: RecordFormData) => {
    await recordsService.create(data);
    toast.success('Record created successfully');
    fetchRecords();
  };

  const updateRecord = async (id: string, data: Partial<RecordFormData>) => {
    await recordsService.update(id, data);
    toast.success('Record updated successfully');
    fetchRecords();
  };

  const deleteRecord = async (id: string) => {
    await recordsService.delete(id);
    toast.success('Record deleted successfully');
    fetchRecords();
  };

  return {
    records, meta, loading, filters,
    fetchRecords, applyFilters, changePage,
    createRecord, updateRecord, deleteRecord,
  };
};