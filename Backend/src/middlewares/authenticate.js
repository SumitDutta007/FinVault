// src/middlewares/authenticate.js
import { verifyAccessToken } from '../utils/jwt.js';
import { UnauthorizedError } from '../utils/errors.js';
import { query } from '../config/db.js';
import { withCache } from '../utils/cache.js';
import logger from '../config/logger.js';

const USER_SESSION_TTL = 300; // 5 min — short enough to catch deactivation quickly

export const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith('Bearer ')) {
      throw new UnauthorizedError('Access token required');
    }

    const token = authHeader.split(' ')[1];
    const decoded = verifyAccessToken(token); // throws if expired or invalid

    // Cache key scoped to token — if token rotates, cache auto-invalidates
    const cacheKey = `session:${decoded.sub}`;

    const user = await withCache(cacheKey, USER_SESSION_TTL, async () => {
      const { rows } = await query(
        `SELECT id, name, email, role, status
         FROM users
         WHERE id = $1 AND deleted_at IS NULL`,
        [decoded.sub]
      );
      return rows[0] ?? null;
    });

    if (!user)
      throw new UnauthorizedError('User not found');

    if (user.status === 'inactive')
      throw new UnauthorizedError('Account is inactive');

    req.user = user;
    next();

  } catch (err) {
    logger.warn(`Auth failed: ${err.message} — ${req.method} ${req.originalUrl}`);

    if (err.name === 'TokenExpiredError')
      return next(new UnauthorizedError('Access token expired'));

    if (err.name === 'JsonWebTokenError')
      return next(new UnauthorizedError('Invalid access token'));

    next(err);
  }
};