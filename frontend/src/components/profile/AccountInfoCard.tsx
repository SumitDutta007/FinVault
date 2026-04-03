// src/components/profile/AccountInfoCard.tsx
import {
  Card, CardContent, CardDescription,
  CardHeader, CardTitle,
} from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Shield } from 'lucide-react';
import UserRoleBadge from '@/components/users/UserRoleBadge';
import UserStatusBadge from '@/components/users/UserStatusBadge';
import { User, Role } from '@/types';
import { formatDate } from '@/lib/utils';

interface Props { user: User }

export default function AccountInfoCard({ user }: Props) {
  return (
    <Card className="border-border/50">
      <CardHeader>
        <div className="flex items-center gap-2">
          <div className="bg-primary/10 p-2 rounded-lg">
            <Shield className="h-4 w-4 text-primary" />
          </div>
          <div>
            <CardTitle className="text-base">Account Information</CardTitle>
            <CardDescription>Your account details and permissions</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">

        {[
          { label: 'Email',      value: user.email },
          { label: 'Member Since', value: formatDate(user.created_at ?? '') },
        ].map(({ label, value }) => (
          <div key={label}>
            <p className="text-xs text-muted-foreground mb-1">{label}</p>
            <p className="text-sm font-medium">{value}</p>
            <Separator className="mt-3" />
          </div>
        ))}

        <div>
          <p className="text-xs text-muted-foreground mb-2">Role</p>
          <UserRoleBadge role={user.role as Role} />
        </div>

        <Separator />

        <div>
          <p className="text-xs text-muted-foreground mb-2">Status</p>
          <UserStatusBadge status={user.status} />
        </div>

        <Separator />

        {/* Role permissions info */}
        <div>
          <p className="text-xs text-muted-foreground mb-2">Permissions</p>
          <div className="space-y-1.5 text-xs">
            {user.role === 'viewer' && (
              <>
                <p className="text-emerald-400">✓ View dashboard summary</p>
                <p className="text-emerald-400">✓ View financial records</p>
                <p className="text-zinc-500">✗ Access analytics</p>
                <p className="text-zinc-500">✗ Create or edit records</p>
                <p className="text-zinc-500">✗ Manage users</p>
              </>
            )}
            {user.role === 'analyst' && (
              <>
                <p className="text-emerald-400">✓ View dashboard summary</p>
                <p className="text-emerald-400">✓ View financial records</p>
                <p className="text-emerald-400">✓ Access analytics</p>
                <p className="text-zinc-500">✗ Create or edit records</p>
                <p className="text-zinc-500">✗ Manage users</p>
              </>
            )}
            {user.role === 'admin' && (
              <>
                <p className="text-emerald-400">✓ View dashboard summary</p>
                <p className="text-emerald-400">✓ View financial records</p>
                <p className="text-emerald-400">✓ Access analytics</p>
                <p className="text-emerald-400">✓ Create and edit records</p>
                <p className="text-emerald-400">✓ Manage users</p>
              </>
            )}
          </div>
        </div>

      </CardContent>
    </Card>
  );
}