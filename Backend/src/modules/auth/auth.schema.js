// src/modules/auth/auth.schema.js
import { z } from 'zod';

export const registerSchema = z.object({
  body: z.object({
    name:     z.string().min(2).max(100),
    email:    z.string().email(),
    password: z.string()
                .min(8)
                .regex(/[A-Z]/, 'Must contain uppercase')
                .regex(/[0-9]/, 'Must contain a number')
                .regex(/[^a-zA-Z0-9]/, 'Must contain a special character'),
    role:     z.enum(['viewer', 'analyst', 'admin']).optional(),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email:    z.string().email(),
    password: z.string().min(1),
  }),
});