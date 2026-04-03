// src/components/analytics/AnalyticsSummaryCards.tsx
import { TrendingUp, TrendingDown, Minus, BarChart2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { TrendPoint } from '@/types';
import { formatCurrency, cn } from '@/lib/utils';

interface Props { data: TrendPoint[] }

export default function AnalyticsSummaryCards({ data }: Props) {
  const totalIncome   = data.reduce((s, d) => s + Number(d.income),   0);
  const totalExpenses = data.reduce((s, d) => s + Number(d.expenses), 0);
  const netBalance    = totalIncome - totalExpenses;
  const avgMonthly    = data.length ? netBalance / data.length : 0;

  const cards = [
    {
      label:     'Total Income',
      value:     formatCurrency(totalIncome),
      icon:      TrendingUp,
      iconBg:    'bg-emerald-500/10',
      iconColor: 'text-emerald-400',
    },
    {
      label:     'Total Expenses',
      value:     formatCurrency(totalExpenses),
      icon:      TrendingDown,
      iconBg:    'bg-red-500/10',
      iconColor: 'text-red-400',
    },
    {
      label:     'Net Balance',
      value:     formatCurrency(netBalance),
      icon:      Minus,
      iconBg:    netBalance >= 0 ? 'bg-emerald-500/10' : 'bg-red-500/10',
      iconColor: netBalance >= 0 ? 'text-emerald-400' : 'text-red-400',
      valueColor: netBalance >= 0 ? 'text-emerald-400' : 'text-red-400',
    },
    {
      label:     'Avg Monthly Net',
      value:     formatCurrency(avgMonthly),
      icon:      BarChart2,
      iconBg:    'bg-blue-500/10',
      iconColor: 'text-blue-400',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map(({ label, value, icon: Icon, iconBg, iconColor, valueColor }) => (
        <Card key={label} className="border-border/50">
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground font-medium">{label}</p>
                <p className={cn('text-xl font-bold tracking-tight', valueColor)}>
                  {value}
                </p>
              </div>
              <div className={cn('p-2 rounded-xl', iconBg)}>
                <Icon className={cn('h-4 w-4', iconColor)} />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}