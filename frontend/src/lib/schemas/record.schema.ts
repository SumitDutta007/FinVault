// src/lib/schemas/record.schema.ts
import { z } from 'zod';

const CATEGORIES = [
  'salary','investment','freelance',
  'food','rent','utilities',
  'transport','healthcare','education',
  'entertainment','other',
] as const;

export const recordSchema = z.object({
  amount:   z.coerce.number().positive('Amount must be positive'),
  type:     z.enum(['income', 'expense']),
  category: z.enum(CATEGORIES),
  date:     z.string().min(1, 'Date is required'),
  notes:    z.string().max(500).optional(),
});

export type RecordFormInput = z.input<typeof recordSchema>;
export type RecordFormData = z.output<typeof recordSchema>;