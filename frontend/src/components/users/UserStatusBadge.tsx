// src/components/users/UserStatusBadge.tsx
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export default function UserStatusBadge({ status }: { status: string }) {
  const isActive = status === 'active';
  return (
    <Badge
      variant="outline"
      className={cn(
        'text-xs capitalize font-medium',
        isActive
          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
          : 'bg-zinc-500/10   text-zinc-400   border-zinc-500/30'
      )}
    >
      {status}
    </Badge>
  );
}