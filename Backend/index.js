// index.js
import app from './src/app.js';
import { env } from './src/config/env.js';
import logger from './src/config/logger.js';
import pool from './src/config/db.js';
import redis from './src/config/redis.js';

const shutdown = async (signal) => {
  logger.info(`${signal} received — shutting down gracefully`);
  await pool.end();
  await redis.quit();
  process.exit(0);
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT',  () => shutdown('SIGINT'));

// Verify DB connectivity before accepting traffic
pool.query('SELECT 1')
  .then(() => {
    logger.info('✅ PostgreSQL connected');
    app.listen(env.PORT, () => {
      logger.info(`🚀 FinVault running on port ${env.PORT} [${env.NODE_ENV}]`);
    });
  })
  .catch((err) => {
    logger.error(`❌ DB connection failed: ${err.message}`);
    process.exit(1);
  });