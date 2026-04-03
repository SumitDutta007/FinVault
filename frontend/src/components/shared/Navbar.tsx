// src/components/shared/Navbar.tsx
'use client';

import * as VisuallyHidden from '@radix-ui/react-visually-hidden';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Menu, X, TrendingUp, LayoutDashboard,
  FileText, BarChart2, Users, UserCircle, LogOut,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import { hasRole } from '@/lib/constants';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';

const NAV_ITEMS = [
  { href: '/dashboard',           label: 'Overview',  Icon: LayoutDashboard, minRole: 'viewer'  },
  { href: '/dashboard/records',   label: 'Records',   Icon: FileText,        minRole: 'viewer'  },
  { href: '/dashboard/analytics', label: 'Analytics', Icon: BarChart2,       minRole: 'analyst' },
  { href: '/dashboard/users',     label: 'Users',     Icon: Users,           minRole: 'admin'   },
  { href: '/dashboard/profile',   label: 'Profile',   Icon: UserCircle,      minRole: 'viewer'  },
] as const;

const ROLE_COLORS: Record<string, string> = {
  admin:   'bg-red-500/20   text-red-400   border-red-500/30',
  analyst: 'bg-blue-500/20  text-blue-400  border-blue-500/30',
  viewer:  'bg-green-500/20 text-green-400 border-green-500/30',
};

export default function Navbar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);

  if (!user) return null;

  const initials = user.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  // Current page label
  const currentPage = NAV_ITEMS.find(
    (item) => pathname === item.href ||
      (item.href !== '/dashboard' && pathname.startsWith(item.href))
  )?.label ?? 'Dashboard';

  return (
    <header className="sticky top-0 z-50 flex items-center justify-between
                       h-14 px-4 border-b border-border/50 bg-background/95
                       backdrop-blur supports-[backdrop-filter]:bg-background/60 lg:hidden">

      {/* Mobile menu trigger */}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon">
            <Menu className="h-5 w-5" />
          </Button>
        </SheetTrigger>

        <SheetContent side="left" className="w-64 p-0">
            <VisuallyHidden.Root>
                <h2>Navigation Menu</h2>
                <p>Main navigation links for FinVault dashboard</p>
            </VisuallyHidden.Root>
          <div className="flex flex-col h-full px-3 py-4">

            {/* Brand */}
            <div className="flex items-center gap-2 px-3 mb-6">
              <div className="bg-primary rounded-lg p-1.5">
                <TrendingUp className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="text-lg font-bold">FinVault</span>
            </div>

            <Separator className="mb-4" />

            {/* Nav */}
            <nav className="flex-1 space-y-1">
              {NAV_ITEMS.map(({ href, label, Icon, minRole }) => {
                if (!hasRole(user.role, minRole)) return null;

                const isActive = pathname === href ||
                  (href !== '/dashboard' && pathname.startsWith(href));

                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all',
                      isActive
                        ? 'bg-primary text-primary-foreground'
                        : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </Link>
                );
              })}
            </nav>

            <Separator className="my-4" />

            {/* User + logout */}
            <div className="space-y-3 px-1">
              <div className="flex items-center gap-3">
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="bg-primary/20 text-primary text-xs font-semibold">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{user.name}</p>
                  <Badge
                    variant="outline"
                    className={cn('text-xs capitalize mt-0.5', ROLE_COLORS[user.role])}
                  >
                    {user.role}
                  </Badge>
                </div>
              </div>

              <Button
                variant="ghost"
                size="sm"
                className="w-full justify-start gap-2 text-muted-foreground hover:text-destructive"
                onClick={() => { setOpen(false); logout(); }}
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* Page title */}
      <span className="text-sm font-semibold">{currentPage}</span>

      {/* Avatar */}
      <Avatar className="h-8 w-8">
        <AvatarFallback className="bg-primary/20 text-primary text-xs font-semibold">
          {initials}
        </AvatarFallback>
      </Avatar>
    </header>
  );
}