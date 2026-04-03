// src/modules/records/record.service.js
import { query } from '../../config/db.js';
import { invalidateCache } from '../../utils/cache.js';
import { getPagination } from '../../utils/paginate.js';
import { NotFoundError } from '../../utils/errors.js';
import logger from '../../config/logger.js';

// Invalidates all dashboard cache keys for a user
const bustDashboard = (userId) =>
  invalidateCache(`dashboard:summary:${userId}:*`, `dashboard:trends:${userId}:*`);

export const listRecords = async (filters) => {
  const {
    type, category, startDate, endDate,
    minAmount, maxAmount,
    sortBy, sortOrder,
    page, limit,
  } = filters;

  const { limit: safeLimit, offset, buildMeta } = getPagination(page, limit);

  const conditions = ['r.deleted_at IS NULL'];
  const params = [];

  const addFilter = (value, sql) => {
    params.push(value);
    conditions.push(sql.replace('?', `$${params.length}`));
  };

  if (type)      addFilter(type,      'r.type = ?');
  if (category)  addFilter(category,  'r.category = ?');
  if (startDate) addFilter(startDate, 'r.date >= ?');
  if (endDate)   addFilter(endDate,   'r.date <= ?');
  if (minAmount) addFilter(minAmount, 'r.amount >= ?');
  if (maxAmount) addFilter(maxAmount, 'r.amount <= ?');

  const where = conditions.join(' AND ');

  // Whitelist sort column to prevent SQL injection
  const sortColumn = {
    date: 'r.date', amount: 'r.amount', created_at: 'r.created_at',
  }[sortBy] ?? 'r.date';

  const order = sortOrder === 'asc' ? 'ASC' : 'DESC';

  const [dataResult, countResult] = await Promise.all([
    query(
      `SELECT
         r.id, r.amount, r.type, r.category,
         r.date, r.notes, r.created_at, r.updated_at,
         json_build_object('id', u.id, 'name', u.name) AS created_by
       FROM financial_records r
       JOIN users u ON u.id = r.created_by
       WHERE ${where}
       ORDER BY ${sortColumn} ${order}
       LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, safeLimit, offset]
    ),
    query(
      `SELECT COUNT(*)
       FROM financial_records r
       WHERE ${where}`,
      params
    ),
  ]);

  const total = parseInt(countResult.rows[0].count, 10);
  return { records: dataResult.rows, meta: buildMeta(total) };
};

export const getRecordById = async (id) => {
  const { rows } = await query(
    `SELECT
       r.id, r.amount, r.type, r.category,
       r.date, r.notes, r.created_at, r.updated_at,
       json_build_object('id', u.id, 'name', u.name) AS created_by
     FROM financial_records r
     JOIN users u ON u.id = r.created_by
     WHERE r.id = $1 AND r.deleted_at IS NULL`,
    [id]
  );

  if (!rows.length) throw new NotFoundError('Record not found');
  return rows[0];
};

export const createRecord = async (data, userId) => {
  const { amount, type, category, date, notes } = data;

  const { rows } = await query(
    `INSERT INTO financial_records
       (user_id, amount, type, category, date, notes, created_by)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING id, amount, type, category, date, notes, created_at`,
    [userId, amount, type, category, date, notes ?? null, userId]
  );

  await bustDashboard(userId);
  logger.info(`Record created: ${rows[0].id} by user ${userId}`);
  return rows[0];
};

export const updateRecord = async (id, updates, userId) => {
  await getRecordById(id); // ensure exists

  const fields = [];
  const params = [];

  const addField = (col, val) => {
    params.push(val);
    fields.push(`${col} = $${params.length}`);
  };

  if (updates.amount   !== undefined) addField('amount',   updates.amount);
  if (updates.type     !== undefined) addField('type',     updates.type);
  if (updates.category !== undefined) addField('category', updates.category);
  if (updates.date     !== undefined) addField('date',     updates.date);
  if (updates.notes    !== undefined) addField('notes',    updates.notes);

  params.push(id);

  const { rows } = await query(
    `UPDATE financial_records
     SET ${fields.join(', ')}
     WHERE id = $${params.length} AND deleted_at IS NULL
     RETURNING id, amount, type, category, date, notes, updated_at`,
    params
  );

  await bustDashboard(userId);
  logger.info(`Record updated: ${id} by user ${userId}`);
  return rows[0];
};

export const deleteRecord = async (id, userId) => {
  const { rows } = await query(
    `UPDATE financial_records
     SET deleted_at = NOW()
     WHERE id = $1 AND deleted_at IS NULL
     RETURNING id`,
    [id]
  );

  if (!rows.length) throw new NotFoundError('Record not found');

  await bustDashboard(userId);
  logger.info(`Record soft-deleted: ${id} by user ${userId}`);
};