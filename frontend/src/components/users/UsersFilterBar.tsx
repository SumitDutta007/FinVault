// src/components/users/UsersFilterBar.tsx
'use client';

import { useState } from 'react';
import { Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue,
} from '@/components/ui/select';

interface Props {
  onFilter:  (filters: { role?: string; status?: string }) => void;
  isLoading: boolean;
}

export default function UsersFilterBar({ onFilter, isLoading }: Props) {
  const [role,   setRole]   = useState('');
  const [status, setStatus] = useState('');

  const handleApply = () => {
    onFilter({
      role:   role   || undefined,
      status: status || undefined,
    });
  };

  const handleReset = () => {
    setRole('');
    setStatus('');
    onFilter({ role: undefined, status: undefined });
  };

  const hasFilters = role || status;

  return (
    <div className="flex items-center gap-3 flex-wrap">
      <Select
        value={role || 'all'}
        onValueChange={(v) => setRole(v === 'all' ? '' : v)}
      >
        <SelectTrigger className="w-36 h-9 text-sm">
          <SelectValue placeholder="All Roles" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Roles</SelectItem>
          <SelectItem value="viewer">Viewer</SelectItem>
          <SelectItem value="analyst">Analyst</SelectItem>
          <SelectItem value="admin">Admin</SelectItem>
        </SelectContent>
      </Select>

      <Select
        value={status || 'all'}
        onValueChange={(v) => setStatus(v === 'all' ? '' : v)}
      >
        <SelectTrigger className="w-36 h-9 text-sm">
          <SelectValue placeholder="All Status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Status</SelectItem>
          <SelectItem value="active">Active</SelectItem>
          <SelectItem value="inactive">Inactive</SelectItem>
        </SelectContent>
      </Select>

      <Button size="sm" onClick={handleApply} disabled={isLoading} className="gap-2 h-9">
        <Search className="h-3.5 w-3.5" />
        Filter
      </Button>

      {hasFilters && (
        <Button
          size="sm"
          variant="ghost"
          onClick={handleReset}
          className="gap-2 h-9 text-muted-foreground"
        >
          <X className="h-3.5 w-3.5" />
          Clear
        </Button>
      )}
    </div>
  );
}