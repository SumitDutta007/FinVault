// src/components/shared/Sidebar.tsx
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, FileText, BarChart2,
  Users, UserCircle, TrendingUp, LogOut,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import { hasRole } from '@/lib/constants';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';

const NAV_ITEMS = [
  { href: '/dashboard',            label: 'Overview',  Icon: LayoutDashboard, minRole: 'viewer'  },
  { href: '/dashboard/records',    label: 'Records',   Icon: FileText,        minRole: 'viewer'  },
  { href: '/dashboard/analytics',  label: 'Analytics', Icon: BarChart2,       minRole: 'analyst' },
  { href: '/dashboard/users',      label: 'Users',     Icon: Users,           minRole: 'admin'   },
  { href: '/dashboard/profile',    label: 'Profile',   Icon: UserCircle,      minRole: 'viewer'  },
] as const;

export default function Sidebar() {
  const pathname  = usePathname();
  const { user, logout } = useAuth();

  if (!user) return null;

  const initials = user.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <aside className="flex flex-col w-64 min-h-screen bg-card border-r border-border/50 px-3 py-4">

      {/* Brand */}
      <div className="flex items-center gap-2 px-3 mb-6">
        <div className="bg-primary rounded-lg p-1.5">
          <TrendingUp className="h-5 w-5 text-primary-foreground" />
        </div>
        <span className="text-lg font-bold tracking-tight">FinVault</span>
      </div>

      <Separator className="mb-4" />

      {/* Nav Links */}
      <nav className="flex-1 space-y-1">
        {NAV_ITEMS.map(({ href, label, Icon, minRole }) => {
          if (!hasRole(user.role, minRole)) return null;

          const isActive = pathname === href ||
            (href !== '/dashboard' && pathname.startsWith(href));

          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all',
                isActive
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground hover:bg-accent'
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>

      <Separator className="my-4" />

      {/* User Info + Logout */}
      <div className="space-y-3 px-1">
        <div className="flex items-center gap-3">
          <Avatar className="h-8 w-8">
            <AvatarFallback className="bg-primary/20 text-primary text-xs font-semibold">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{user.name}</p>
            <p className="text-xs text-muted-foreground capitalize">{user.role}</p>
          </div>
        </div>

        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start gap-2 text-muted-foreground hover:text-destructive"
          onClick={logout}
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </Button>
      </div>
    </aside>
  );
}