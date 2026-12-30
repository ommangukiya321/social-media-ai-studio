import { ApiError } from '../utils/apiResponse.js';

// eslint-disable-next-line no-unused-vars -- `next` is required for Express error-middleware arity (4 args).
export function errorMiddleware(err, req, res, next) {
  if (err?.type === 'entity.parse.failed' || err instanceof SyntaxError) {
    return res.status(400).json({
      success: false,
      code: 'INVALID_JSON',
      message: 'Request body must be valid JSON.',
    });
  }
  if (err?.type === 'entity.too.large') {
    return res.status(413).json({
      success: false,
      code: 'BODY_TOO_LARGE',
      message: 'Request body is too large.',
    });
  }

  if (err?.name === 'ValidationError') {
    const message = Object.values(err.errors || {})
      .map((fieldError) => fieldError.message)
      .filter(Boolean)
      .join(' ') || 'Validation failed.';
    return res.status(400).json({ success: false, code: 'VALIDATION_ERROR', message });
  }
  if (err?.name === 'CastError') {
    return res.status(400).json({ success: false, code: 'INVALID_ID', message: 'Invalid identifier.' });
  }
  if (err?.code === 11000) {
    return res.status(409).json({
      success: false,
      code: 'DUPLICATE_KEY',
      message: 'A record with the same values already exists.',
    });
  }

  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      success: false,
      code: err.code,
      message: err.message,
    });
  }

  console.error('Unhandled error:', err);
  const isDev = process.env.NODE_ENV === 'development';
  return res.status(500).json({
    success: false,
    code: 'INTERNAL_ERROR',
    message: 'An unexpected error occurred. Please try again later.',
    ...(isDev && err?.message ? { detail: err.message } : {}),
  });
}

export default errorMiddleware;
