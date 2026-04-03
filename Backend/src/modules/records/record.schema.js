// src/modules/records/record.schema.js
import { z } from 'zod';

const CATEGORIES = [
  'salary','investment','freelance',
  'food','rent','utilities',
  'transport','healthcare','education',
  'entertainment','other',
];

export const createRecordSchema = z.object({
  body: z.object({
    amount:   z.number().positive('Amount must be positive'),
    type:     z.enum(['income', 'expense']),
    category: z.enum(CATEGORIES),
    date:     z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
    notes:    z.string().max(500).optional(),
  }),
});

export const updateRecordSchema = z.object({
  params: z.object({ id: z.string().uuid() }),
  body: z.object({
    amount:   z.number().positive().optional(),
    type:     z.enum(['income', 'expense']).optional(),
    category: z.enum(CATEGORIES).optional(),
    date:     z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    notes:    z.string().max(500).optional(),
  }).refine(d => Object.keys(d).length > 0, {
    message: 'At least one field required',
  }),
});

export const listRecordsSchema = z.object({
  query: z.object({
    type:      z.enum(['income', 'expense']).optional(),
    category:  z.enum(CATEGORIES).optional(),
    startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    endDate:   z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    minAmount: z.coerce.number().positive().optional(),
    maxAmount: z.coerce.number().positive().optional(),
    sortBy:    z.enum(['date', 'amount', 'created_at']).default('date'),
    sortOrder: z.enum(['asc', 'desc']).default('desc'),
    page:      z.coerce.number().int().min(1).default(1),
    limit:     z.coerce.number().int().min(1).max(100).default(20),
  }),
});

export const recordIdSchema = z.object({
  params: z.object({ id: z.string().uuid() }),
});