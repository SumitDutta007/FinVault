// src/modules/users/user.schema.js
import { z } from 'zod';

export const listUsersSchema = z.object({
  query: z.object({
    role:   z.enum(['viewer', 'analyst', 'admin']).optional(),
    status: z.enum(['active', 'inactive']).optional(),
    page:   z.coerce.number().int().min(1).default(1),
    limit:  z.coerce.number().int().min(1).max(100).default(20),
  }),
});

export const updateUserSchema = z.object({
  params: z.object({ id: z.string().uuid() }),
  body: z.object({
    role:   z.enum(['viewer', 'analyst', 'admin']).optional(),
    status: z.enum(['active', 'inactive']).optional(),
  }).refine(d => Object.keys(d).length > 0, {
    message: 'At least one field required',
  }),
});

export const updateMeSchema = z.object({
  body: z.object({
    name:            z.string().min(2).max(100).optional(),
    currentPassword: z.string().optional(),
    newPassword: z.string()
      .min(8)
      .regex(/[A-Z]/, 'Must contain uppercase')
      .regex(/[0-9]/, 'Must contain a number')
      .regex(/[^a-zA-Z0-9]/, 'Must contain special character')
      .optional(),
  }).refine(d => {
    // If newPassword provided, currentPassword must also be provided
    if (d.newPassword && !d.currentPassword) return false;
    return true;
  }, { message: 'currentPassword required when changing password' }),
});

export const userIdSchema = z.object({
  params: z.object({ id: z.string().uuid() }),
});