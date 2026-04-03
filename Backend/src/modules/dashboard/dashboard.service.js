// src/modules/dashboard/dashboard.service.js
import { query } from "../../config/db.js";
import { withCache } from "../../utils/cache.js";

const SUMMARY_TTL = 300;
const TRENDS_TTL = 600;

export const getSummary = async ({ startDate, endDate }, userId) => {
  const cacheKey = `dashboard:summary:${userId}:${startDate ?? "all"}:${endDate ?? "all"}`;

  return withCache(cacheKey, SUMMARY_TTL, async () => {
    const conditions = ["deleted_at IS NULL"];
    const params = [];

    if (startDate) {
      params.push(startDate);
      conditions.push(`date >= $${params.length}`);
    }
    if (endDate) {
      params.push(endDate);
      conditions.push(`date <= $${params.length}`);
    }

    const { rows } = await query(
      `SELECT
         COALESCE(SUM(amount) FILTER (WHERE type = 'income'),  0) AS "totalIncome",
         COALESCE(SUM(amount) FILTER (WHERE type = 'expense'), 0) AS "totalExpenses",
         COALESCE(SUM(amount) FILTER (WHERE type = 'income'),  0)
           - COALESCE(SUM(amount) FILTER (WHERE type = 'expense'), 0) AS "netBalance",
         COUNT(*) AS "recordCount"
       FROM financial_records
       WHERE ${conditions.join(" AND ")}`,
      params,
    );

    return {
      ...rows[0],
      period: { from: startDate ?? null, to: endDate ?? null },
    };
  });
};

export const getTrends = async ({ period = "monthly", year }, userId) => {
  const cacheKey = `dashboard:trends:${userId}:${period}:${year ?? "all"}`;

  return withCache(cacheKey, TRENDS_TTL, async () => {
    const dateTrunc = period === "weekly" ? "week" : "month";
    const dateFormat = period === "weekly" ? 'IYYY-"W"IW' : "YYYY-MM";

    const conditions = ["deleted_at IS NULL"];
    const params = [dateTrunc, dateFormat];

    const yearInt = Number.parseInt(year, 10);
    if (Number.isInteger(yearInt)) {
      params.push(yearInt);
      conditions.push(`EXTRACT(YEAR FROM date::date) = $${params.length}`);
    }

    const { rows } = await query(
      `SELECT
         TO_CHAR(DATE_TRUNC($1::text, date::date), $2::text) AS period,
         COALESCE(SUM(CASE WHEN type = 'income'  THEN amount ELSE 0 END), 0) AS income,
         COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS expenses,
         COALESCE(SUM(CASE WHEN type = 'income'  THEN amount ELSE 0 END), 0)
           - COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS net
       FROM financial_records
       WHERE ${conditions.join(" AND ")}
       GROUP BY DATE_TRUNC($1::text, date::date)
       ORDER BY DATE_TRUNC($1::text, date::date) ASC`,
      params,
    );

    return rows;
  });
};

export const getCategoryBreakdown = async ({ type, startDate, endDate }) => {
  const conditions = ["deleted_at IS NULL"];
  const params = [];

  if (type) {
    params.push(type);
    conditions.push(`type = $${params.length}`);
  }
  if (startDate) {
    params.push(startDate);
    conditions.push(`date >= $${params.length}`);
  }
  if (endDate) {
    params.push(endDate);
    conditions.push(`date <= $${params.length}`);
  }

  const { rows } = await query(
    `SELECT
       category,
       COALESCE(SUM(amount), 0) AS total,
       COUNT(*)                 AS count,
       ROUND(
         100.0 * SUM(amount) / NULLIF(SUM(SUM(amount)) OVER (), 0),
         2
       ) AS percentage
     FROM financial_records
     WHERE ${conditions.join(" AND ")}
     GROUP BY category
     ORDER BY total DESC`,
    params,
  );

  return rows;
};

export const getRecent = async ({ limit = 10 }) => {
  const safeLimit = Math.min(Number(limit), 50);

  const { rows } = await query(
    `SELECT id, amount, type, category, date, notes, created_at
     FROM financial_records
     WHERE deleted_at IS NULL
     ORDER BY created_at DESC
     LIMIT $1`,
    [safeLimit],
  );

  return rows;
};
