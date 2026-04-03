// src/middlewares/validate.js
import { ValidationError } from '../utils/errors.js';

// Usage: validate(schema) — wraps any Zod schema
export const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse({
    body:   req.body,
    query:  req.query,
    params: req.params,
  });

  if (!result.success) {
    const errors = result.error.flatten().fieldErrors;
    throw new ValidationError('Validation failed', errors);
  }

  // Attach parsed (coerced + stripped) data back to req
  req.body   = result.data.body   ?? req.body;
  req.query  = result.data.query  ?? req.query;
  req.params = result.data.params ?? req.params;

  next();
};