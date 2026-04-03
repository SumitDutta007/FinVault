// src/modules/users/user.service.js
import bcrypt from "bcryptjs";
import { query } from "../../config/db.js";
import { env } from "../../config/env.js";
import { invalidateCache, withCache } from "../../utils/cache.js";
import {
  ConflictError,
  NotFoundError,
  UnauthorizedError,
} from "../../utils/errors.js";
import { getPagination } from "../../utils/paginate.js";

const USER_TTL = 900; // 15 min

const safeUser = (u) => {
  const { password_hash, ...rest } = u;
  return rest;
};

export const listUsers = async ({ role, status, page, limit }) => {
  const { limit: safeLimit, offset, buildMeta } = getPagination(page, limit);

  const conditions = ["deleted_at IS NULL"];
  const params = [];

  if (role) {
    params.push(role);
    conditions.push(`role = $${params.length}`);
  }
  if (status) {
    params.push(status);
    conditions.push(`status = $${params.length}`);
  }

  const where = conditions.join(" AND ");

  const [dataResult, countResult] = await Promise.all([
    query(
      `SELECT id, name, email, role, status, created_at
       FROM users
       WHERE ${where}
       ORDER BY created_at DESC
       LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, safeLimit, offset],
    ),
    query(`SELECT COUNT(*) FROM users WHERE ${where}`, params),
  ]);

  const total = parseInt(countResult.rows[0].count, 10);
  return { users: dataResult.rows, meta: buildMeta(total) };
};

export const getUserById = async (id) => {
  return withCache(`user:${id}`, USER_TTL, async () => {
    const { rows } = await query(
      `SELECT id, name, email, role, status, created_at, updated_at
       FROM users WHERE id = $1 AND deleted_at IS NULL`,
      [id],
    );
    if (!rows.length) throw new NotFoundError("User not found");
    return rows[0];
  });
};

export const updateUser = async (id, updates) => {
  await getUserById(id); // ensure exists

  const fields = [];
  const params = [];

  if (updates.role) {
    params.push(updates.role);
    fields.push(`role = $${params.length}`);
  }
  if (updates.status) {
    params.push(updates.status);
    fields.push(`status = $${params.length}`);
  }

  params.push(id);

  const { rows } = await query(
    `UPDATE users SET ${fields.join(", ")}
     WHERE id = $${params.length} AND deleted_at IS NULL
     RETURNING id, name, email, role, status, created_at, updated_at`,
    params,
  );

  // Invalidate both user cache and session cache
  await invalidateCache(`user:${id}`, `session:${id}`);

  return rows[0];
};

export const deleteUser = async (id, requesterId) => {
  if (id === requesterId)
    throw new ConflictError("You cannot delete your own account");

  const { rows } = await query(
    `UPDATE users SET deleted_at = NOW()
     WHERE id = $1 AND deleted_at IS NULL
     RETURNING id`,
    [id],
  );

  if (!rows.length) throw new NotFoundError("User not found");

  await invalidateCache(`user:${id}`, `session:${id}`);
};

export const getMe = (id) => getUserById(id);

export const updateMe = async (id, { name, currentPassword, newPassword }) => {
  if (newPassword) {
    const { rows } = await query(
      "SELECT password_hash FROM users WHERE id = $1 AND deleted_at IS NULL",
      [id],
    );
    if (!rows.length) throw new NotFoundError("User not found");

    const valid = await bcrypt.compare(currentPassword, rows[0].password_hash);
    if (!valid) throw new UnauthorizedError("Current password is incorrect");
  }

  const fields = [];
  const params = [];

  if (name) {
    params.push(name);
    fields.push(`name = $${params.length}`);
  }

  if (newPassword) {
    const hash = await bcrypt.hash(newPassword, Number(env.BCRYPT_ROUNDS));
    params.push(hash);
    fields.push(`password_hash = $${params.length}`);
  }

  if (!fields.length) throw new ConflictError("No valid fields to update");

  params.push(id);

  const { rows } = await query(
    `UPDATE users SET ${fields.join(", ")}
     WHERE id = $${params.length} AND deleted_at IS NULL
     RETURNING id, name, email, role, status, created_at, updated_at`,
    params,
  );

  await invalidateCache(`user:${id}`, `session:${id}`);
  return rows[0];
};
