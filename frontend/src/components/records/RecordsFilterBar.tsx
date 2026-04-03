// src/components/records/RecordsFilterBar.tsx
'use client';

import { useState } from 'react';
import { Search, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { CATEGORIES, RECORD_TYPES } from '@/lib/constants';
import { capitalize } from '@/lib/utils';

interface FilterState {
  type?:      string;
  category?:  string;
  startDate?: string;
  endDate?:   string;
  sortBy?:    string;
  sortOrder?: string;
}

interface RecordsFilterBarProps {
  onFilter:  (filters: FilterState) => void;
  isLoading: boolean;
}

export default function RecordsFilterBar({ onFilter, isLoading }: RecordsFilterBarProps) {
  const [type,      setType]      = useState('');
  const [category,  setCategory]  = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate,   setEndDate]   = useState('');
  const [sortBy,    setSortBy]    = useState('date');
  const [sortOrder, setSortOrder] = useState('desc');

  const handleApply = () => {
    onFilter({
      type:      type      || undefined,
      category:  category  || undefined,
      startDate: startDate || undefined,
      endDate:   endDate   || undefined,
      sortBy,
      sortOrder,
    });
  };

  const handleReset = () => {
  setType('');
  setCategory('');
  setStartDate('');
  setEndDate('');
  setSortBy('date');
  setSortOrder('desc');

  // Pass complete reset state explicitly — don't rely on local state being updated yet
  onFilter({
    type:      undefined,
    category:  undefined,
    startDate: undefined,
    endDate:   undefined,
    sortBy:    'date',
    sortOrder: 'desc',
    page:      1,
    limit:     20,
  });
};

  const hasActiveFilters = type || category || startDate || endDate;

  return (
    <div className="bg-card border border-border/50 rounded-xl p-4 space-y-3">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">

        {/* Type */}
        <Select value={type || 'all'} onValueChange={(v) => setType(v === 'all' ? '' : v)}>
  <SelectTrigger className="text-sm">
    <SelectValue placeholder="All Types" />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="all">All Types</SelectItem>
    {RECORD_TYPES.map((t) => (
      <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
    ))}
  </SelectContent>
</Select>

        {/* Category */}
        <Select value={category || 'all'} onValueChange={(v) => setCategory(v === 'all' ? '' : v)}>
  <SelectTrigger className="text-sm">
    <SelectValue placeholder="All Categories" />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="all">All Categories</SelectItem>
    {CATEGORIES.map((c) => (
      <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
    ))}
  </SelectContent>
</Select>

        {/* Start Date */}
        <Input
          type="date"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          className="text-sm"
          placeholder="Start date"
        />

        {/* End Date */}
        <Input
          type="date"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
          className="text-sm"
          placeholder="End date"
        />

        {/* Sort By */}
        <Select value={sortBy} onValueChange={setSortBy}>
          <SelectTrigger className="text-sm">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="date">Date</SelectItem>
            <SelectItem value="amount">Amount</SelectItem>
            <SelectItem value="created_at">Created</SelectItem>
          </SelectContent>
        </Select>

        {/* Sort Order */}
        <Select value={sortOrder} onValueChange={setSortOrder}>
          <SelectTrigger className="text-sm">
            <SelectValue placeholder="Order" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="desc">Newest First</SelectItem>
            <SelectItem value="asc">Oldest First</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2">
        <Button
          size="sm"
          onClick={handleApply}
          disabled={isLoading}
          className="gap-2"
        >
          <Search className="h-3.5 w-3.5" />
          Apply Filters
        </Button>

        {hasActiveFilters && (
          <Button
            size="sm"
            variant="ghost"
            onClick={handleReset}
            className="gap-2 text-muted-foreground"
          >
            <X className="h-3.5 w-3.5" />
            Clear
          </Button>
        )}
      </div>
    </div>
  );
}