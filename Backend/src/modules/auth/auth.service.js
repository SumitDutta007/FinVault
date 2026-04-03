// src/modules/auth/auth.service.js
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { query } from "../../config/db.js";
import { env } from "../../config/env.js";
import {
  ConflictError,
  NotFoundError,
  UnauthorizedError,
} from "../../utils/errors.js";
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from "../../utils/jwt.js";

const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

export const register = async ({ name, email, password, role = "viewer" }) => {
  // Check duplicate email
  const existing = await query(
    "SELECT id FROM users WHERE email = $1 AND deleted_at IS NULL",
    [email],
  );
  if (existing.rows.length) throw new ConflictError("Email already registered");

  const password_hash = await bcrypt.hash(password, Number(env.BCRYPT_ROUNDS));

  const { rows } = await query(
    `INSERT INTO users (name, email, password_hash, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role, status, created_at`,
    [name, email, password_hash, role],
  );

  return rows[0];
};

export const login = async ({ email, password }) => {
  const { rows } = await query(
    `SELECT id, name, email, password_hash, role, status, created_at
     FROM users WHERE email = $1 AND deleted_at IS NULL`,
    [email],
  );

  const user = rows[0];

  // Timing-safe: always run bcrypt even if user not found
  const validPassword = user
    ? await bcrypt.compare(password, user.password_hash)
    : await bcrypt.compare(password, "$2b$12$invalidhashfortimingreasons000");

  if (!user || !validPassword)
    throw new UnauthorizedError("Invalid email or password");

  if (user.status === "inactive")
    throw new UnauthorizedError("Account is inactive. Contact admin.");

  const tokenPayload = { sub: user.id, role: user.role };

  const accessToken = signAccessToken(tokenPayload);
  const refreshToken = signRefreshToken(tokenPayload);

  // Store hashed refresh token in DB
  await query(
    `INSERT INTO refresh_tokens (user_id, token_hash, expires_at)
     VALUES ($1, $2, NOW() + INTERVAL '7 days')`,
    [user.id, hashToken(refreshToken)],
  );

  const { password_hash, ...safeUser } = user;
  return { user: safeUser, accessToken, refreshToken };
};

export const refresh = async (rawToken) => {
  if (!rawToken) throw new UnauthorizedError("Refresh token required");

  let decoded;
  try {
    decoded = verifyRefreshToken(rawToken);
  } catch {
    throw new UnauthorizedError("Invalid or expired refresh token");
  }

  const { rows } = await query(
    `SELECT id FROM refresh_tokens
     WHERE user_id = $1
       AND token_hash = $2
       AND revoked = FALSE
       AND expires_at > NOW()`,
    [decoded.sub, hashToken(rawToken)],
  );

  if (!rows.length)
    throw new UnauthorizedError("Refresh token revoked or expired");

  // Rotate: revoke old, issue new
  await query(
    "UPDATE refresh_tokens SET revoked = TRUE WHERE token_hash = $1",
    [hashToken(rawToken)],
  );

  const userResult = await query(
    "SELECT id, role, status FROM users WHERE id = $1 AND deleted_at IS NULL",
    [decoded.sub],
  );

  const user = userResult.rows[0];
  if (!user || user.status === "inactive")
    throw new UnauthorizedError("User no longer active");

  const newAccessToken = signAccessToken({ sub: user.id, role: user.role });
  const newRefreshToken = signRefreshToken({ sub: user.id, role: user.role });

  await query(
    `INSERT INTO refresh_tokens (user_id, token_hash, expires_at)
     VALUES ($1, $2, NOW() + INTERVAL '7 days')`,
    [user.id, hashToken(newRefreshToken)],
  );

  return { accessToken: newAccessToken, refreshToken: newRefreshToken };
};

export const logout = async (rawToken) => {
  if (!rawToken) return;
  await query(
    "UPDATE refresh_tokens SET revoked = TRUE WHERE token_hash = $1",
    [hashToken(rawToken)],
  );
};
