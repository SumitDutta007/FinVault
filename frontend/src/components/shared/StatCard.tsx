// src/components/shared/StatCard.tsx
import { LucideIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface StatCardProps {
  title:      string;
  value:      string;
  subtitle?:  string;
  icon:       LucideIcon;
  iconColor?: string;
  trend?:     { value: string; positive: boolean };
}

export default function StatCard({
  title, value, subtitle, icon: Icon, iconColor, trend,
}: StatCardProps) {
  return (
    <Card className="border-border/50">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground font-medium">{title}</p>
            <p className="text-2xl font-bold tracking-tight">{value}</p>
            {subtitle && (
              <p className="text-xs text-muted-foreground">{subtitle}</p>
            )}
            {trend && (
              <p className={cn(
                'text-xs font-medium',
                trend.positive ? 'text-emerald-400' : 'text-red-400'
              )}>
                {trend.positive ? '↑' : '↓'} {trend.value}
              </p>
            )}
          </div>
          <div className={cn('p-2.5 rounded-xl', iconColor ?? 'bg-primary/10')}>
  <Icon className={cn(
    'h-5 w-5',
    iconColor?.includes('emerald') ? 'text-emerald-400' :
    iconColor?.includes('red')     ? 'text-red-400'     :
    iconColor?.includes('blue')    ? 'text-blue-400'    :
    iconColor?.includes('purple')  ? 'text-purple-400'  :
    'text-primary'
  )} />
</div>
        </div>
      </CardContent>
    </Card>
  );
}