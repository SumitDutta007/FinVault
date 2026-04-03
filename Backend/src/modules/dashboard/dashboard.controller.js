// src/modules/dashboard/dashboard.controller.js
import * as dashboardService from './dashboard.service.js';
import { sendSuccess } from '../../utils/response.js';

export const getSummary = async (req, res, next) => {
  try {
    const summary = await dashboardService.getSummary(req.query, req.user.id);
    sendSuccess(res, { summary });
  } catch (err) { next(err); }
};

export const getTrends = async (req, res, next) => {
  try {
    const trends = await dashboardService.getTrends(req.query, req.user.id);
    sendSuccess(res, { trends });
  } catch (err) { next(err); }
};

export const getCategoryBreakdown = async (req, res, next) => {
  try {
    const categories = await dashboardService.getCategoryBreakdown(req.query);
    sendSuccess(res, { categories });
  } catch (err) { next(err); }
};

export const getRecent = async (req, res, next) => {
  try {
    const recent = await dashboardService.getRecent(req.query);
    sendSuccess(res, { recent });
  } catch (err) { next(err); }
};