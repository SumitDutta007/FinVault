// src/hooks/useDashboard.ts
'use client';

import { useState, useEffect, useCallback } from 'react';
import { dashboardService } from '@/services/dashboard.service';
import { Summary, TrendPoint, CategoryBreakdown, FinancialRecord } from '@/types';
import { useAuthStore } from '@/store/auth.store';
import { hasRole } from '@/lib/constants';
import { toast } from 'sonner';

export const useDashboard = () => {
  const user = useAuthStore((s) => s.user);
  const canViewAnalytics = hasRole(user?.role ?? '', 'analyst');

  const [summary,    setSummary]    = useState<Summary | null>(null);
  const [trends,     setTrends]     = useState<TrendPoint[]>([]);
  const [categories, setCategories] = useState<CategoryBreakdown[]>([]);
  const [recent,     setRecent]     = useState<FinancialRecord[]>([]);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState<string | null>(null);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // All roles can fetch these two
      const baseRequests = [
        dashboardService.getSummary(),
        dashboardService.getRecent(8),
      ];

      // Only analyst+ fetch these
      const analyticsRequests = canViewAnalytics
        ? [
            dashboardService.getTrends({ period: 'monthly' }),
            dashboardService.getCategories(),
          ]
        : [Promise.resolve([]), Promise.resolve([])];

      const [summaryData, recentData, trendsData, categoriesData] =
        await Promise.all([...baseRequests, ...analyticsRequests]);

      setSummary(summaryData as Summary);
      setRecent(recentData as FinancialRecord[]);
      setTrends(trendsData as TrendPoint[]);
      setCategories(categoriesData as CategoryBreakdown[]);

    } catch (err: any) {
      const msg = err?.response?.data?.message ?? 'Failed to load dashboard';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, [canViewAnalytics]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  return { summary, trends, categories, recent, loading, error, refetch: fetchAll };
};