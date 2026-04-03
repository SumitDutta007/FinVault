// src/app.js
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { apiLimiter } from './middlewares/rateLimiter.js';
import { errorHandler } from './utils/errors.js';
import { env } from './config/env.js';
import morganproxy from './config/morgan.js';
import logger from './config/logger.js';

import authRoutes      from './modules/auth/auth.routes.js';
import userRoutes      from './modules/users/user.routes.js';
import recordRoutes    from './modules/records/record.routes.js';
import dashboardRoutes from './modules/dashboard/dashboard.routes.js';

const app = express();

app.use(helmet());
app.use(cors({ origin: env.FRONTEND_URL, credentials: true }));
app.use(express.json());
app.use(cookieParser());
app.use(morganproxy);
app.use('/api', apiLimiter);

app.use('/api/auth',      authRoutes);
app.use('/api/users',     userRoutes);
app.use('/api/records',   recordRoutes);
app.use('/api/dashboard', dashboardRoutes);

app.get('/health', (req, res) => {
  res.json({ status: 'ok', ts: new Date() });
});

// Catch unhandled routes
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

app.use(errorHandler);

export default app;