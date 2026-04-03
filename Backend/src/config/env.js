// src/config/env.js
import { z } from 'zod';
import dotenv from 'dotenv';
dotenv.config();

const envSchema = z.object({
  PORT:              z.string().default('5000'),
  DATABASE_URL:      z.string().url(),
  REDIS_URL:         z.string().url(),
  JWT_ACCESS_SECRET: z.string().min(32),
  JWT_REFRESH_SECRET:z.string().min(32),
  JWT_ACCESS_EXPIRY: z.string().default('15m'),
  JWT_REFRESH_EXPIRY:z.string().default('7d'),
  BCRYPT_ROUNDS:     z.string().default('12'),
  NODE_ENV:          z.enum(['development', 'production', 'test']).default('development'),
  FRONTEND_URL:      z.string().url().default('http://localhost:3000'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('❌ Invalid environment variables:');
  console.error(parsed.error.flatten().fieldErrors);
  process.exit(1); // App won't boot with bad config
}

export const env = parsed.data;