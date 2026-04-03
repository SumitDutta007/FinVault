// src/utils/paginate.js

/**
 * Returns limit, offset, and meta builder from page/limit query params
 * Use this in every service that does paginated queries
 */
export const getPagination = (page = 1, limit = 20) => {
  const safePage  = Math.max(1, Number(page));
  const safeLimit = Math.min(Math.max(1, Number(limit)), 100);
  const offset    = (safePage - 1) * safeLimit;

  return {
    limit: safeLimit,
    offset,
    buildMeta: (total) => ({
      page:       safePage,
      limit:      safeLimit,
      total,
      totalPages: Math.ceil(total / safeLimit),
    }),
  };
};