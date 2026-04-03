// src/modules/dashboard/dashboard.schema.js
import { z } from 'zod';

const dateString = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional();

export const summarySchema = z.object({
  query: z.object({
    startDate: dateString,
    endDate:   dateString,
  }),
});

export const trendsSchema = z.object({
  query: z.object({
    period: z.enum(['monthly', 'weekly']).default('monthly'),
    year:   z.coerce.number().int().min(2000).max(2100).optional(),
  }),
});

export const categorySchema = z.object({
  query: z.object({
    type:      z.enum(['income', 'expense']).optional(),
    startDate: dateString,
    endDate:   dateString,
  }),
});

export const recentSchema = z.object({
  query: z.object({
    limit: z.coerce.number().int().min(1).max(50).default(10),
  }),
});