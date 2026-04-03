// src/components/shared/RoleGuard.tsx
'use client';

import { hasRole } from '@/lib/constants';
import { useAuthStore } from '@/store/auth.store';

interface RoleGuardProps {
  minRole:  'viewer' | 'analyst' | 'admin';
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export default function RoleGuard({ minRole, children, fallback = null }: RoleGuardProps) {
  const user = useAuthStore((s) => s.user);
  if (!user || !hasRole(user.role, minRole)) return <>{fallback}</>;
  return <>{children}</>;
}