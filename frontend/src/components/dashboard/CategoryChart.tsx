// src/components/dashboard/CategoryChart.tsx
'use client';

import {
  ResponsiveContainer, PieChart, Pie,
  Cell, Tooltip, Legend,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CategoryBreakdown } from '@/types';
import { capitalize } from '@/lib/utils';

const COLORS = [
  '#10b981', '#3b82f6', '#f59e0b', '#f43f5e',
  '#8b5cf6', '#06b6d4', '#84cc16', '#ec4899',
  '#14b8a6', '#f97316', '#6366f1',
];

interface CategoryChartProps {
  data: CategoryBreakdown[];
  type?: 'income' | 'expense';
}

const CustomTooltip = ({ active, payload }: any) => {
  if (!active || !payload?.length) return null;
  const { name, value, payload: p } = payload[0];
  return (
    <div className="bg-card border border-border rounded-lg p-3 shadow-lg text-sm">
      <p className="font-semibold mb-1">{capitalize(name)}</p>
      <p className="text-muted-foreground">
        ₹{Number(value).toLocaleString('en-IN')}
      </p>
      <p className="text-muted-foreground">{p.percentage}%</p>
    </div>
  );
};

export default function CategoryChart({ data, type }: CategoryChartProps) {
  const chartData = data.map((d) => ({
    name:       d.category,
    value:      Number(d.total),
    percentage: d.percentage,
    count:      d.count,
  }));

  if (!chartData.length) {
    return (
      <Card className="border-border/50">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold">Category Breakdown</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-center h-48 text-muted-foreground text-sm">
          No data available
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-border/50">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold">
          Category Breakdown {type ? `— ${capitalize(type)}` : ''}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={280}>
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={70}
              outerRadius={110}
              paddingAngle={3}
              dataKey="value"
            >
              {chartData.map((_, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={COLORS[index % COLORS.length]}
                  stroke="transparent"
                />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend
              formatter={(value) => (
                <span style={{
                  fontSize: '12px',
                  color: 'hsl(var(--muted-foreground))',
                  textTransform: 'capitalize',
                }}>
                  {value}
                </span>
              )}
            />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}