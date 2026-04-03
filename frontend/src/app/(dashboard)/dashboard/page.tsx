// src/app/(dashboard)/dashboard/page.tsx
'use client';

import {
  TrendingUp, TrendingDown, Wallet,
  Activity, RefreshCw,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import PageHeader from '@/components/shared/PageHeader';
import StatCard from '@/components/shared/StatCard';
import TrendChart from '@/components/dashboard/TrendChart';
import CategoryChart from '@/components/dashboard/CategoryChart';
import RecentActivity from '@/components/dashboard/RecentActivity';
import RoleGuard from '@/components/shared/RoleGuard';
import { useDashboard } from '@/hooks/useDashboard';
import { formatCurrency } from '@/lib/utils';
import { useAuthStore } from '@/store/auth.store';

export default function DashboardPage() {
  const { summary, trends, categories, recent, loading, refetch } = useDashboard();
  const user = useAuthStore((s) => s.user);

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div className="space-y-6">

      {/* Header */}
      <PageHeader
        title={`${greeting()}, ${user?.name?.split(' ')[0]} 👋`}
        description="Here's what's happening with your finances today."
        action={
          <Button
            variant="outline"
            size="sm"
            onClick={refetch}
            disabled={loading}
            className="gap-2"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        }
      />

      {/* Stat Cards */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Total Income"
            value={summary ? formatCurrency(summary.totalIncome) : '₹0'}
            subtitle="All time"
            icon={TrendingUp}
            iconColor="bg-emerald-500/10"
          />
          <StatCard
            title="Total Expenses"
            value={summary ? formatCurrency(summary.totalExpenses) : '₹0'}
            subtitle="All time"
            icon={TrendingDown}
            iconColor="bg-red-500/10"
          />
          <StatCard
            title="Net Balance"
            value={summary ? formatCurrency(summary.netBalance) : '₹0'}
            subtitle="Income - Expenses"
            icon={Wallet}
            iconColor="bg-blue-500/10"
          />
          <StatCard
            title="Total Records"
            value={summary?.recordCount?.toString() ?? '0'}
            subtitle="All transactions"
            icon={Activity}
            iconColor="bg-purple-500/10"
          />
        </div>
      )}

      {/* Charts Row */}
      <RoleGuard minRole="analyst">
        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <Skeleton className="h-80 rounded-xl lg:col-span-2" />
            <Skeleton className="h-80 rounded-xl" />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2">
              <TrendChart data={trends} />
            </div>
            <CategoryChart data={categories} />
          </div>
        )}
      </RoleGuard>

      {/* Recent Activity */}
      {loading ? (
        <Skeleton className="h-64 rounded-xl" />
      ) : (
        <RecentActivity records={recent} />
      )}

    </div>
  );
}