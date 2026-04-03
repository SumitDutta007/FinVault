// src/app/(dashboard)/dashboard/users/page.tsx
'use client';

import { useEffect } from 'react';
import { Users } from 'lucide-react';
import PageHeader from '@/components/shared/PageHeader';
import Pagination from '@/components/shared/Pagination';
import UsersFilterBar from '@/components/users/UsersFilterBar';
import UsersTable from '@/components/users/UsersTable';
import { useUsers } from '@/hooks/useUsers';
import { Card, CardContent } from '@/components/ui/card';

export default function UsersPage() {
  const {
    users, meta, loading,
    fetchUsers, applyFilters, changePage,
    updateUser, deleteUser,
  } = useUsers();

  useEffect(() => { fetchUsers(); }, []);

  const activeCount   = users.filter((u) => u.status === 'active').length;
  const adminCount    = users.filter((u) => u.role === 'admin').length;
  const analystCount  = users.filter((u) => u.role === 'analyst').length;
  const viewerCount   = users.filter((u) => u.role === 'viewer').length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="User Management"
        description="Manage user accounts, roles, and access levels."
      />

      {/* Quick stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total Users',  value: meta?.total ?? users.length, color: 'text-foreground'   },
          { label: 'Admins',       value: adminCount,                  color: 'text-red-400'       },
          { label: 'Analysts',     value: analystCount,                color: 'text-blue-400'      },
          { label: 'Viewers',      value: viewerCount,                 color: 'text-emerald-400'   },
        ].map(({ label, value, color }) => (
          <Card key={label} className="border-border/50">
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground">{label}</p>
              <p className={`text-2xl font-bold mt-1 ${color}`}>{value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <UsersFilterBar onFilter={applyFilters} isLoading={loading} />

      {/* Table */}
      <UsersTable
        users={users}
        loading={loading}
        onUpdate={updateUser}
        onDelete={deleteUser}
      />

      {/* Pagination */}
      {meta && <Pagination meta={meta} onPageChange={changePage} />}
    </div>
  );
}