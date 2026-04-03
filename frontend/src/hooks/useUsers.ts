// src/hooks/useUsers.ts
'use client';

import { useState, useCallback } from 'react';
import { usersService } from '@/services/users.service';
import { User, PaginationMeta } from '@/types';
import { toast } from 'sonner';

interface Filters {
  role?:   string;
  status?: string;
  page?:   number;
  limit?:  number;
}

export const useUsers = () => {
  const [users,   setUsers]   = useState<User[]>([]);
  const [meta,    setMeta]    = useState<PaginationMeta | null>(null);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState<Filters>({ page: 1, limit: 20 });

  const fetchUsers = useCallback(async (overrides?: Filters) => {
    setLoading(true);
    const params = overrides ?? filters;
    try {
      const { users, meta } = await usersService.list(params);
      setUsers(users);
      setMeta(meta);
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Failed to fetch users');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  const applyFilters = useCallback((newFilters: Filters) => {
    const updated = { ...filters, ...newFilters, page: 1 };
    setFilters(updated);
    fetchUsers(updated);
  }, [filters, fetchUsers]);

  const changePage = useCallback((page: number) => {
    const updated = { ...filters, page };
    setFilters(updated);
    fetchUsers(updated);
  }, [filters, fetchUsers]);

  const updateUser = async (id: string, payload: { role?: string; status?: string }) => {
    try {
      await usersService.update(id, payload);
      toast.success('User updated successfully');
      fetchUsers();
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Failed to update user');
      throw err;
    }
  };

  const deleteUser = async (id: string) => {
    try {
      await usersService.delete(id);
      toast.success('User deleted successfully');
      fetchUsers();
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Failed to delete user');
      throw err;
    }
  };

  return {
    users, meta, loading, filters,
    fetchUsers, applyFilters, changePage,
    updateUser, deleteUser,
  };
};