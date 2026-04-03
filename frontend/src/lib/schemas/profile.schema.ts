// src/lib/schemas/profile.schema.ts
import { z } from 'zod';

export const updateNameSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100),
});

export const updatePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string()
    .min(8, 'Must be at least 8 characters')
    .regex(/[A-Z]/,         'Must contain an uppercase letter')
    .regex(/[0-9]/,         'Must contain a number')
    .regex(/[^a-zA-Z0-9]/, 'Must contain a special character'),
  confirmPassword: z.string(),
}).refine((d) => d.newPassword === d.confirmPassword, {
  message:  'Passwords do not match',
  path:     ['confirmPassword'],
});

export type UpdateNameFormData     = z.infer<typeof updateNameSchema>;
export type UpdatePasswordFormData = z.infer<typeof updatePasswordSchema>;