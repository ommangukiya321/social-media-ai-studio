import compression from 'compression';
import { ipKeyGenerator, rateLimit } from 'express-rate-limit';
import helmet from 'helmet';
import { recordRequestTiming } from '../utils/metrics.js';

export const compressionMiddleware = compression({
  filter: (req, res) =>
    !req.path.includes('/generate/stream') && compression.filter(req, res),
});

export function helmetMiddleware(req, res, next) {
  return helmet({ contentSecurityPolicy: false })(req, res, next);
}

function rateLimitHandler(req, res) {
  res.status(429).json({
    success: false,
    code: 'RATE_LIMITED',
    message: 'Too many requests. Please wait a moment and try again.',
  });
}

function generateKeyGenerator(req) {
  return (
    req.authPayload?.uid ||
    req.sessionId ||
    req.headers['x-session-id'] ||
    ipKeyGenerator(req.ip || 'unknown')
  );
}

export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 600,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: rateLimitHandler,
});

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: rateLimitHandler,
});

export const generateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  keyGenerator: generateKeyGenerator,
  handler: rateLimitHandler,
});

export function timingMiddleware(req, res, next) {
  const start = process.hrtime.bigint();
  const originalEnd = res.end.bind(res);
  res.end = (...args) => {
    if (!res.headersSent) {
      const ms = Number(process.hrtime.bigint() - start) / 1e6;
      res.setHeader('X-Response-Time', `${ms.toFixed(1)}ms`);
      res.setHeader('Server-Timing', `total;dur=${ms.toFixed(1)}`);
    }
    return originalEnd(...args);
  };
  res.on('finish', () => {
    recordRequestTiming({
      method: req.method,
      path: req.baseUrl ? `${req.baseUrl}${req.path}` : req.path,
      status: res.statusCode,
      durationMs: Number(process.hrtime.bigint() - start) / 1e6,
    });
  });
  return next();
}

export function historyCacheMiddleware(req, res, next) {
  res.setHeader('Cache-Control', 'private, max-age=15, stale-while-revalidate=30');
  return next();
}
