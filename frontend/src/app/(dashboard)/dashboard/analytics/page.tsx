// src/app/(dashboard)/dashboard/analytics/page.tsx
'use client';

import PageHeader from '@/components/shared/PageHeader';
import AnalyticsTrendChart from '@/components/analytics/AnalyticsTrendChart';
import AnalyticsCategoryChart from '@/components/analytics/AnalyticsCategoryChart';
import NetBalanceChart from '@/components/analytics/NetBalanceChart';
import AnalyticsSummaryCards from '@/components/analytics/AnalyticsSummaryCards';
import { Skeleton } from '@/components/ui/skeleton';
import { useAnalytics } from '@/hooks/useAnalytics';

export default function AnalyticsPage() {
  const {
    trends, categories,
    period, setPeriod,
    year,   setYear,
    categoryType, setCategoryType,
    loadingTrends, loadingCats,
  } = useAnalytics();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Analytics"
        description="Deep dive into your financial trends and patterns."
      />

      {/* Summary Cards */}
      {loadingTrends ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-xl" />
          ))}
        </div>
      ) : (
        <AnalyticsSummaryCards data={trends} />
      )}

      {/* Trend Chart */}
      <AnalyticsTrendChart
        data={trends}
        period={period}
        year={year}
        loading={loadingTrends}
        onPeriod={setPeriod}
        onYear={setYear}
      />

      {/* Net Balance + Category side by side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <NetBalanceChart data={trends} />
        <AnalyticsCategoryChart
          data={categories}
          type={categoryType}
          loading={loadingCats}
          onType={(t) => setCategoryType(t as any)}
        />
      </div>
    </div>
  );
}