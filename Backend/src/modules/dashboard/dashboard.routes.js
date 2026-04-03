// src/modules/dashboard/dashboard.routes.js
import { Router } from 'express';
import {
  getSummary,
  getTrends,
  getCategoryBreakdown,
  getRecent,
} from './dashboard.controller.js';
import { authenticate } from '../../middlewares/authenticate.js';
import { authorize } from '../../middlewares/authorize.js';
import { validate } from '../../middlewares/validate.js';
import {
  summarySchema,
  trendsSchema,
  categorySchema,
  recentSchema,
} from './dashboard.schema.js';

const router = Router();

router.use(authenticate);

router.get('/summary',    authorize('viewer'),  validate(summarySchema),   getSummary);
router.get('/trends',     authorize('analyst'), validate(trendsSchema),    getTrends);
router.get('/categories', authorize('analyst'), validate(categorySchema),  getCategoryBreakdown);
router.get('/recent',     authorize('viewer'),  validate(recentSchema),    getRecent);

export default router;