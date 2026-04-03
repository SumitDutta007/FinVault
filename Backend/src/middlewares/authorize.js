// src/middlewares/authorize.js
import { ForbiddenError } from '../utils/errors.js';

// Role hierarchy — higher index = more permissions
const ROLE_HIERARCHY = { viewer: 0, analyst: 1, admin: 2 };

// Usage: authorize('analyst')       → analyst + admin allowed
//        authorize('admin')         → only admin allowed
//        authorize('viewer')        → all roles allowed
export const authorize = (...requiredRoles) => (req, res, next) => {
  const userRoleLevel = ROLE_HIERARCHY[req.user.role];

  const allowed = requiredRoles.some(
    (role) => userRoleLevel >= ROLE_HIERARCHY[role]
  );

  if (!allowed) {
    throw new ForbiddenError(
      `Role '${req.user.role}' is not authorized for this action`
    );
  }

  next();
};