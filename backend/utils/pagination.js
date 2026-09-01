const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

// Pagination is opt-in: only active when `page` is present on the query.
// This keeps endpoints backward-compatible for callers that fetch a full
// list (e.g. dropdown options, per-application detail tabs).
const isPaginated = (query) => query && query.page !== undefined;

const getPagination = (query) => {
  let page = parseInt(query.page, 10);
  let limit = parseInt(query.limit, 10);
  if (!Number.isFinite(page) || page < 1) page = 1;
  if (!Number.isFinite(limit) || limit < 1) limit = DEFAULT_LIMIT;
  if (limit > MAX_LIMIT) limit = MAX_LIMIT;
  return { page, limit, offset: (page - 1) * limit };
};

const buildPaginatedResponse = (rows, count, page, limit) => ({
  data: rows,
  pagination: {
    page,
    limit,
    total: count,
    totalPages: Math.max(1, Math.ceil(count / limit))
  }
});

module.exports = { isPaginated, getPagination, buildPaginatedResponse };
