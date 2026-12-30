import crypto from 'node:crypto';
import { AUTH_CONFIG } from '../config/auth.config.js';
import Session from '../models/session.model.js';
import User from '../models/user.model.js';
import { verifyToken } from '../services/session.service.js';
import { ApiError } from '../utils/apiResponse.js';

function extractBearerToken(req) {
  const header = req.headers.authorization || '';
  if (header.startsWith('Bearer ')) {
    return header.slice(7).trim();
  }
  return null;
}

export function extractAuthToken(req) {
  return (
    extractBearerToken(req) ||
    req.cookies?.[AUTH_CONFIG.authCookieName] ||
    null
  );
}

export function extractSessionId(req) {
  const headerSid = String(req.headers['x-session-id'] || '').trim();
  if (headerSid) return headerSid;
  const cookieSid = String(req.cookies?.[AUTH_CONFIG.sessionIdCookieName] || '').trim();
  if (cookieSid) return cookieSid;

  const sessionToken =
    req.cookies?.[AUTH_CONFIG.sessionCookieName] ||
    extractBearerToken(req);
  const decoded = verifyToken(sessionToken);
  return decoded?.sid || null;
}

export async function optionalAuth(req, res, next) {
  try {
    req.sessionId = extractSessionId(req);
    const token = extractAuthToken(req);
    if (!token) {
      req.user = null;
      req.authPayload = null;
      return next();
    }

    const decoded = verifyToken(token);
    if (!decoded || !decoded.uid || !decoded.sid) {
      req.user = null;
      req.authPayload = null;
      return next();
    }

    const session = await Session.findOne({
      sessionId: decoded.sid,
      user: decoded.uid,
      isActive: true,
      isAuthenticated: true,
    });
    if (!session) {
      req.user = null;
      req.authPayload = null;
      return next();
    }

    const user = await User.findById(decoded.uid);
    if (!user) {
      req.user = null;
      req.authPayload = null;
      return next();
    }

    req.user = user;
    req.session = session;
    req.sessionId = session.sessionId;
    req.authPayload = decoded;
    return next();
  } catch (err) {
    return next(err);
  }
}

export function hasValidServiceToken(req) {
  const configured = process.env.SERVICE_API_TOKEN?.trim();
  const presented = String(req.headers['x-service-token'] || '').trim();
  if (!configured || !presented) return false;
  const a = Buffer.from(presented);
  const b = Buffer.from(configured);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export async function requireSession(req, res, next) {
  try {
    if (hasValidServiceToken(req)) {
      req.serviceClient = true;
      return next();
    }
    const token = extractAuthToken(req);
    const decoded = verifyToken(token);
    if (!decoded?.sid) {
      return next(
        new ApiError(401, 'SESSION_REQUIRED', 'A valid session is required. Open the app in your browser (or sign in) and try again.')
      );
    }
    const session = await Session.findOne({ sessionId: decoded.sid, isActive: true }).lean();
    if (!session || (session.expiresAt && new Date(session.expiresAt).getTime() <= Date.now())) {
      return next(
        new ApiError(401, 'SESSION_EXPIRED', 'Your session has expired. Refresh the page and try again.')
      );
    }
    req.sessionId = decoded.sid;
    req.session = session;
    req.authPayload = decoded;
    req.user = decoded.uid ? req.user ?? null : null;
    return next();
  } catch (err) {
    return next(err);
  }
}

export async function requireAuthOrServiceToken(req, res, next) {
  if (hasValidServiceToken(req)) {
    req.serviceClient = true;
    return next();
  }
  return requireAuth(req, res, next);
}

export async function requireAuth(req, res, next) {
  await optionalAuth(req, res, (err) => {
    if (err) return next(err);
    if (!req.user) {
      return next(
        new ApiError(401, 'UNAUTHORIZED', 'Authentication required. Please sign in to continue.')
      );
    }
    return next();
  });
}
