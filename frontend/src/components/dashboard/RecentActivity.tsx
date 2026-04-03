// src/components/dashboard/RecentActivity.tsx
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { FinancialRecord } from '@/types';
import { formatCurrency, formatDate, capitalize } from '@/lib/utils';
import { cn } from '@/lib/utils';

interface RecentActivityProps {
  records: FinancialRecord[];
}

export default function RecentActivity({ records }: RecentActivityProps) {
  if (!records.length) {
    return (
      <Card className="border-border/50">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold">Recent Activity</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-center h-32 text-muted-foreground text-sm">
          No recent transactions
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-border/50">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold">Recent Activity</CardTitle>
      </CardHeader>
      <CardContent className="space-y-1 p-0">
        {records.map((record) => (
          <div
            key={record.id}
            className="flex items-center justify-between px-6 py-3
                       hover:bg-accent/50 transition-colors"
          >
            {/* Icon + details */}
            <div className="flex items-center gap-3">
              <div className={cn(
                'p-2 rounded-full shrink-0',
                record.type === 'income'
                  ? 'bg-emerald-500/10 text-emerald-400'
                  : 'bg-red-500/10 text-red-400'
              )}>
                {record.type === 'income'
                  ? <ArrowUpRight className="h-4 w-4" />
                  : <ArrowDownRight className="h-4 w-4" />
                }
              </div>

              <div className="min-w-0">
                <p className="text-sm font-medium truncate">
                  {record.notes ?? capitalize(record.category)}
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatDate(record.date)} · {capitalize(record.category)}
                </p>
              </div>
            </div>

            {/* Amount + badge */}
            <div className="flex flex-col items-end gap-1 shrink-0 ml-4">
              <span className={cn(
                'text-sm font-semibold',
                record.type === 'income' ? 'text-emerald-400' : 'text-red-400'
              )}>
                {record.type === 'income' ? '+' : '-'}
                {formatCurrency(record.amount)}
              </span>
              <Badge
                variant="outline"
                className={cn(
                  'text-xs px-1.5 py-0',
                  record.type === 'income'
                    ? 'border-emerald-500/30 text-emerald-400'
                    : 'border-red-500/30 text-red-400'
                )}
              >
                {record.type}
              </Badge>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}