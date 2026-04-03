// src/middlewares/rateLimiter.js
import rateLimit from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';
import redis from '../config/redis.js';

// Shared Redis store factory
const redisStore = (prefix) => new RedisStore({
  sendCommand: (...args) => redis.call(...args),
  prefix,
});

// Auth endpoints — strict (5 attempts / 15 min per IP)
export const authLimiter = rateLimit({
  windowMs:         15 * 60 * 1000,
  max:              5,
  standardHeaders:  true,
  legacyHeaders:    false,
  store:            redisStore('rl:auth:'),
  message:          { success: false, message: 'Too many attempts. Try again in 15 minutes.' },
  skipSuccessfulRequests: true, // only count failed attempts
});

// General API — relaxed (100 req / min per IP)
export const apiLimiter = rateLimit({
  windowMs:  60 * 1000,
  max:       100,
  store:     redisStore('rl:api:'),
  message:   { success: false, message: 'Too many requests. Slow down.' },
});