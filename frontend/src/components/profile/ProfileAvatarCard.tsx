// src/components/profile/ProfileAvatarCard.tsx
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { User, Role } from '@/types';
import { cn } from '@/lib/utils';

const ROLE_COLORS: Record<Role, string> = {
  admin:   'bg-red-500/20   text-red-400   border-red-500/30',
  analyst: 'bg-blue-500/20  text-blue-400  border-blue-500/30',
  viewer:  'bg-green-500/20 text-green-400 border-green-500/30',
};

interface Props { user: User }

export default function ProfileAvatarCard({ user }: Props) {
  const initials = user.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <Card className="border-border/50">
      <CardContent className="flex flex-col items-center gap-4 pt-8 pb-6">
        <Avatar className="h-20 w-20">
          <AvatarFallback className="bg-primary/20 text-primary text-2xl font-bold">
            {initials}
          </AvatarFallback>
        </Avatar>

        <div className="text-center space-y-1">
          <p className="text-lg font-semibold">{user.name}</p>
          <p className="text-sm text-muted-foreground">{user.email}</p>
        </div>

        <Badge
          variant="outline"
          className={cn(
            'capitalize text-xs font-medium px-3',
            ROLE_COLORS[user.role as Role]
          )}
        >
          {user.role}
        </Badge>
      </CardContent>
    </Card>
  );
}