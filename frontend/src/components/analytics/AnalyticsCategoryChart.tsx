// src/components/analytics/AnalyticsCategoryChart.tsx
'use client';

import {
  ResponsiveContainer, PieChart, Pie, Cell,
  Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { CategoryBreakdown } from '@/types';
import { capitalize } from '@/lib/utils';

const COLORS = [
  '#10b981','#3b82f6','#f59e0b','#f43f5e',
  '#8b5cf6','#06b6d4','#84cc16','#ec4899',
  '#14b8a6','#f97316','#6366f1',
];

interface Props {
  data:       CategoryBreakdown[];
  type:       string;
  loading:    boolean;
  onType:     (t: string) => void;
}

const CustomTooltip = ({ active, payload }: any) => {
  if (!active || !payload?.length) return null;
  const p = payload[0];
  return (
    <div className="bg-card border border-border rounded-lg p-3 shadow-lg text-sm space-y-1">
      <p className="font-semibold">{capitalize(p.name)}</p>
      <p className="text-muted-foreground">
        ₹{Number(p.value).toLocaleString('en-IN')}
      </p>
      <p className="text-muted-foreground">{p.payload.percentage}% of total</p>
      <p className="text-muted-foreground">{p.payload.count} transactions</p>
    </div>
  );
};

export default function AnalyticsCategoryChart({ data, type, loading, onType }: Props) {
  const chartData = data.map((d, i) => ({
    name:       d.category,
    value:      Number(d.total),
    percentage: d.percentage,
    count:      d.count,
    color:      COLORS[i % COLORS.length],
  }));

  return (
    <Card className="border-border/50">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between gap-3">
          <CardTitle className="text-base font-semibold">
            Category Breakdown
          </CardTitle>
          <Select
            value={type || 'all'}
            onValueChange={(v) => onType(v === 'all' ? '' : v)}
          >
            <SelectTrigger className="h-8 text-xs w-28">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="income">Income</SelectItem>
              <SelectItem value="expense">Expense</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>

      <CardContent>
        {loading ? (
          <Skeleton className="h-72 w-full rounded-lg" />
        ) : chartData.length === 0 ? (
          <div className="flex items-center justify-center h-72 text-muted-foreground text-sm">
            No data available
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart
              data={chartData}
              layout="vertical"
              margin={{ top: 0, right: 20, left: 60, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
              <XAxis
                type="number"
                tickFormatter={(v) =>
                  new Intl.NumberFormat('en-IN', {
                    notation: 'compact', maximumFractionDigits: 1,
                  }).format(v)
                }
                tick={{ fontSize: 11, fill: '#94a3b8' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="name"
                tick={{ fontSize: 11, fill: '#94a3b8' }}
                axisLine={false}
                tickLine={false}
                tickFormatter={capitalize}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                {chartData.map((entry, index) => (
                  <Cell key={index} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}