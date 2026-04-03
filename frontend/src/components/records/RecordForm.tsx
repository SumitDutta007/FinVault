// src/components/records/RecordForm.tsx
'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { CATEGORIES, RECORD_TYPES } from '@/lib/constants';
import { recordSchema, RecordFormData, RecordFormInput } from '@/lib/schemas/record.schema';
import { FinancialRecord } from '@/types';
import { capitalize } from '@/lib/utils';

interface RecordFormProps {
  onSubmit:   (data: RecordFormData) => Promise<void>;
  defaultValues?: Partial<FinancialRecord>;
  isLoading?: boolean;
  submitLabel?: string;
}

export default function RecordForm({
  onSubmit, defaultValues, isLoading, submitLabel = 'Save',
}: RecordFormProps) {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<RecordFormInput, unknown, RecordFormData>({
    resolver: zodResolver(recordSchema),
    defaultValues: {
      amount:   defaultValues?.amount ? Number(defaultValues.amount) : undefined,
      type:     defaultValues?.type     ?? 'income',
      category: defaultValues?.category ?? 'salary',
      date:     defaultValues?.date     ?? new Date().toISOString().split('T')[0],
      notes:    defaultValues?.notes    ?? '',
    },
  });

  const type = watch('type');

  // Reset category when type changes
  useEffect(() => {
    if (type === 'income')  setValue('category', 'salary');
    if (type === 'expense') setValue('category', 'food');
  }, [type, setValue]);

  const incomeCategories  = ['salary', 'investment', 'freelance', 'other'];
  const expenseCategories = [
    'food', 'rent', 'utilities', 'transport',
    'healthcare', 'education', 'entertainment', 'other',
  ];
  const filteredCategories = type === 'income' ? incomeCategories : expenseCategories;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">

      {/* Amount */}
      <div className="space-y-1.5">
        <Label>Amount (₹)</Label>
        <Input
          type="number"
          step="0.01"
          placeholder="0.00"
          {...register('amount')}
          className={errors.amount ? 'border-destructive' : ''}
        />
        {errors.amount && (
          <p className="text-xs text-destructive">{errors.amount.message}</p>
        )}
      </div>

      {/* Type */}
      <div className="space-y-1.5">
        <Label>Type</Label>
        <Select
          defaultValue={defaultValues?.type ?? 'income'}
          onValueChange={(v) => setValue('type', v as 'income' | 'expense')}
        >
          <SelectTrigger className={errors.type ? 'border-destructive' : ''}>
            <SelectValue placeholder="Select type" />
          </SelectTrigger>
          <SelectContent>
            {RECORD_TYPES.map((t) => (
              <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.type && (
          <p className="text-xs text-destructive">{errors.type.message}</p>
        )}
      </div>

      {/* Category */}
      <div className="space-y-1.5">
        <Label>Category</Label>
        <Select
          defaultValue={defaultValues?.category ?? 'salary'}
          onValueChange={(v) => setValue('category', v as RecordFormData['category'])}
        >
          <SelectTrigger className={errors.category ? 'border-destructive' : ''}>
            <SelectValue placeholder="Select category" />
          </SelectTrigger>
          <SelectContent>
            {filteredCategories.map((cat) => (
              <SelectItem key={cat} value={cat}>{capitalize(cat)}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.category && (
          <p className="text-xs text-destructive">{errors.category.message}</p>
        )}
      </div>

      {/* Date */}
      <div className="space-y-1.5">
        <Label>Date</Label>
        <Input
          type="date"
          {...register('date')}
          className={errors.date ? 'border-destructive' : ''}
        />
        {errors.date && (
          <p className="text-xs text-destructive">{errors.date.message}</p>
        )}
      </div>

      {/* Notes */}
      <div className="space-y-1.5">
        <Label>Notes <span className="text-muted-foreground">(optional)</span></Label>
        <Input
          type="text"
          placeholder="Add a note..."
          {...register('notes')}
        />
      </div>

      <Button type="submit" className="w-full" disabled={isLoading}>
        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {isLoading ? 'Saving...' : submitLabel}
      </Button>
    </form>
  );
}