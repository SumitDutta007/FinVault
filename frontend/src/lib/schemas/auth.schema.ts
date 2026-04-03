// src/lib/schemas/auth.schema.ts
import { z } from 'zod';

export const loginSchema = z.object({
  email:    z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const registerSchema = z.object({
  name:     z.string().min(2, 'Name must be at least 2 characters'),
  email:    z.string().email('Invalid email address'),
  password: z.string()
              .min(8, 'Password must be at least 8 characters')
              .regex(/[A-Z]/,          'Must contain an uppercase letter')
              .regex(/[0-9]/,          'Must contain a number')
              .regex(/[^a-zA-Z0-9]/,  'Must contain a special character'),
});

export type LoginFormData    = z.infer<typeof loginSchema>;
export type RegisterFormData = z.infer<typeof registerSchema>;