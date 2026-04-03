// src/components/dashboard/TrendChart.tsx
'use client';

import {
  ResponsiveContainer, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendPoint } from '@/types';

interface TrendChartProps {
  data: TrendPoint[];
}

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('en-IN', {
    style:                 'currency',
    currency:              'INR',
    maximumFractionDigits: 0,
    notation:              'compact',
  }).format(value);

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;

  return (
    <div className="bg-card border border-border rounded-lg p-3 shadow-lg text-sm space-y-1">
      <p className="font-semibold text-foreground mb-2">{label}</p>
      {payload.map((entry: any) => (
        <div key={entry.name} className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full" style={{ background: entry.color }} />
          <span className="text-muted-foreground capitalize">{entry.name}:</span>
          <span className="font-medium" style={{ color: entry.color }}>
            {formatCurrency(Number(entry.value))}
          </span>
        </div>
      ))}
    </div>
  );
};

export default function TrendChart({ data }: TrendChartProps) {
  const chartData = data.map((d) => ({
    period:   d.period,
    income:   Number(d.income),
    expenses: Number(d.expenses),
    net:      Number(d.net),
  }));

  return (
    <Card className="border-border/50">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold">Income vs Expenses</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={chartData} margin={{ top: 5, right: 10, left: 10, bottom: 0 }}>
            <defs>
              <linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#10b981" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0}   />
              </linearGradient>
              <linearGradient id="expensesGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#f43f5e" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}   />
              </linearGradient>
            </defs>

            <CartesianGrid
  strokeDasharray="3 3"
  stroke="#1e293b"
  opacity={0.8}
/>
            <XAxis
  dataKey="period"
  tick={{ fontSize: 12, fill: '#94a3b8' }}
  axisLine={{ stroke: '#334155' }}
  tickLine={false}
/>
<YAxis
  tickFormatter={formatCurrency}
  tick={{ fontSize: 11, fill: '#94a3b8' }}
  axisLine={false}
  tickLine={false}
  width={70}
/>
            <Tooltip content={<CustomTooltip />} />

<Legend
  wrapperStyle={{ fontSize: '12px', paddingTop: '16px' }}
  formatter={(value) => (
    <span style={{ color: '#94a3b8', textTransform: 'capitalize' }}>
      {value}
    </span>
  )}
/>
            <Area
              type="monotone"
              dataKey="income"
              stroke="#10b981"
              strokeWidth={2}
              fill="url(#incomeGradient)"
            />
            <Area
              type="monotone"
              dataKey="expenses"
              stroke="#f43f5e"
              strokeWidth={2}
              fill="url(#expensesGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}