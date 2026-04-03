// src/hooks/useAnalytics.ts
'use client';

import { useState, useEffect, useCallback } from 'react';
import { dashboardService } from '@/services/dashboard.service';
import { TrendPoint, CategoryBreakdown } from '@/types';
import { toast } from 'sonner';

type Period = 'monthly' | 'weekly';
type CategoryType = 'income' | 'expense' | '';

export const useAnalytics = () => {
  const [trends,         setTrends]         = useState<TrendPoint[]>([]);
  const [categories,     setCategories]     = useState<CategoryBreakdown[]>([]);
  const [period,         setPeriod]         = useState<Period>('monthly');
  const [year,           setYear]           = useState<number>(new Date().getFullYear());
  const [categoryType,   setCategoryType]   = useState<CategoryType>('expense');
  const [loadingTrends,  setLoadingTrends]  = useState(false);
  const [loadingCats,    setLoadingCats]    = useState(false);

  const fetchTrends = useCallback(async (p: Period, y: number) => {
    setLoadingTrends(true);
    try {
      const data = await dashboardService.getTrends({ period: p, year: y });
      setTrends(data);
    } catch (err: any) {
      toast.error('Failed to load trends');
    } finally {
      setLoadingTrends(false);
    }
  }, []);

  const fetchCategories = useCallback(async (type: CategoryType) => {
    setLoadingCats(true);
    try {
      const data = await dashboardService.getCategories(
        type ? { type } : undefined
      );
      setCategories(data);
    } catch (err: any) {
      toast.error('Failed to load category breakdown');
    } finally {
      setLoadingCats(false);
    }
  }, []);

  useEffect(() => { fetchTrends(period, year); }, [period, year]);
  useEffect(() => { fetchCategories(categoryType); }, [categoryType]);

  return {
    trends, categories,
    period, setPeriod,
    year, setYear,
    categoryType, setCategoryType,
    loadingTrends, loadingCats,
    refetchTrends:     () => fetchTrends(period, year),
    refetchCategories: () => fetchCategories(categoryType),
  };
};