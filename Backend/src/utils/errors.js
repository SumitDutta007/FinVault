// src/utils/errors.js
export class AppError extends Error {
  constructor(message, statusCode = 500, errors = null) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.isOperational = true;
  }
}

export class NotFoundError    extends AppError { constructor(m = 'Not found')      { super(m, 404); } }
export class UnauthorizedError extends AppError { constructor(m = 'Unauthorized')   { super(m, 401); } }
export class ForbiddenError    extends AppError { constructor(m = 'Forbidden')      { super(m, 403); } }
export class ValidationError   extends AppError { constructor(m, e) { super(m, 422, e); } }
export class ConflictError     extends AppError { constructor(m = 'Conflict')       { super(m, 409); } }

// Central error handler — mount last in app.js
export const errorHandler = (err, req, res, next) => {
  const statusCode = err.isOperational ? err.statusCode : 500;
  const message    = err.isOperational ? err.message    : 'Internal server error';

  if (!err.isOperational) {
    console.error('UNHANDLED ERROR:', err); // log for alerting
  }

  return res.status(statusCode).json({
    success: false,
    message,
    ...(err.errors && { errors: err.errors }),
  });
};