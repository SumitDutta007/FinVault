// src/utils/cache.js
import redis from '../config/redis.js';
import logger from '../config/logger.js';

/**
 * Generic cache wrapper
 * - Tries to return cached value first
 * - On miss, calls fetchFn(), caches result, returns it
 * - Never throws on cache failure — falls through to DB
 */
export const withCache = async (key, ttlSeconds, fetchFn) => {
  try {
    const cached = await redis.get(key);
    if (cached) {
      logger.debug(`Cache HIT: ${key}`);
      return JSON.parse(cached);
    }
    logger.debug(`Cache MISS: ${key}`);
  } catch (err) {
    // Redis failure must never break the request
    logger.warn(`Cache GET failed for key ${key}: ${err.message}`);
  }

  const result = await fetchFn();

  try {
    await redis.setex(key, ttlSeconds, JSON.stringify(result));
  } catch (err) {
    logger.warn(`Cache SET failed for key ${key}: ${err.message}`);
  }

  return result;
};

/**
 * Delete one or more cache keys by exact key or pattern
 * Pattern example: invalidateCache('dashboard:*:userId')
 */
export const invalidateCache = async (...keys) => {
  try {
    const allKeys = (
      await Promise.all(
        keys.map((k) =>
          k.includes('*') ? redis.keys(k) : Promise.resolve([k])
        )
      )
    ).flat();

    if (allKeys.length) {
      await redis.del(...allKeys);
      logger.debug(`Cache invalidated: ${allKeys.join(', ')}`);
    }
  } catch (err) {
    logger.warn(`Cache invalidation failed: ${err.message}`);
  }
};