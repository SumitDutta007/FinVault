export const sendSuccess = (res, data, statusCode = 200, meta = null) => {
  const payload = { success: true, data };

  if (meta) {
    payload.meta = meta;
  }

  return res.status(statusCode).json(payload);
};

export const sendError = (res, message, statusCode = 400, errors = null) => {
  const payload = { success: false, message };

  if (errors) {
    payload.errors = errors;
  }

  return res.status(statusCode).json(payload);
};
