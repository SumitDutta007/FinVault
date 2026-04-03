// src/components/users/UserRoleBadge.tsx
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Role } from '@/types';

const ROLE_STYLES: Record<Role, string> = {
  admin:   'bg-red-500/10   text-red-400   border-red-500/30',
  analyst: 'bg-blue-500/10  text-blue-400  border-blue-500/30',
  viewer:  'bg-green-500/10 text-green-400 border-green-500/30',
};

export default function UserRoleBadge({ role }: { role: Role }) {
  return (
    <Badge
      variant="outline"
      className={cn('text-xs capitalize font-medium', ROLE_STYLES[role])}
    >
      {role}
    </Badge>
  );
}