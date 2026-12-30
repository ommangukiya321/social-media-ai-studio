export class ApiError extends Error {
  constructor(statusCode, code, message) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = true;
  }
}

export function sendSuccess(res, statusCode, message, data) {
  return res.status(statusCode).json({ success: true, message, data });
}

export function parsePagination(req) {
  const page = Math.max(1, Number.parseInt(req.query?.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query?.limit, 10) || 20));
  return { page, limit, skip: (page - 1) * limit };
}

export function paginationMeta(page, limit, total) {
  return { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) };
}

export function platformFilter(req, platforms) {
  return platforms.includes(req.query?.platform) ? { platform: req.query.platform } : {};
}

export default ApiError;
