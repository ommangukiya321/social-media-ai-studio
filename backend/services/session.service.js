import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { AUTH_CONFIG, getCookieOptions, getJwtSecret } from '../config/auth.config.js';
import Session from '../models/session.model.js';
import User from '../models/user.model.js';

const MAX_VISITED_PAGES = 50;

export function extractRequestMeta(req) {
  const forwarded = req.headers['x-forwarded-for'];
  const ipAddress = (typeof forwarded === 'string' ? forwarded.split(',')[0] : req.ip || '')
    .trim()
    .slice(0, 100);
  const userAgent = String(req.headers['user-agent'] || '').slice(0, 512);
  return { ipAddress, userAgent };
}

export function signSessionJwt({ sessionId, jwtId, userId = null, role = 'guest', email = null, page = '/' }) {
  return jwt.sign(
    {
      sid: sessionId,
      jti: jwtId,
      sub: userId || `guest:${sessionId}`,
      uid: userId,
      email,
      role,
      type: userId ? 'auth_session' : 'visitor_session',
      page,
    },
    getJwtSecret(),
    {
      issuer: AUTH_CONFIG.jwtIssuer,
      expiresIn: userId ? AUTH_CONFIG.jwtExpiresIn : AUTH_CONFIG.sessionJwtExpiresIn,
    }
  );
}

export function verifyToken(token) {
  if (!token) return null;
  try {
    return jwt.verify(token, getJwtSecret(), { issuer: AUTH_CONFIG.jwtIssuer });
  } catch {
    return null;
  }
}

export function setSessionCookies(res, { sessionId, sessionToken, authToken = null }) {
  const sessionMaxAge = authToken ? AUTH_CONFIG.authSessionTtlMs : AUTH_CONFIG.sessionTtlMs;
  res.cookie(AUTH_CONFIG.sessionIdCookieName, sessionId, getCookieOptions(sessionMaxAge));
  res.cookie(AUTH_CONFIG.sessionCookieName, sessionToken, getCookieOptions(sessionMaxAge));
  if (authToken) {
    res.cookie(AUTH_CONFIG.authCookieName, authToken, getCookieOptions(AUTH_CONFIG.authSessionTtlMs));
  }
}

export function clearAuthCookies(res) {
  const baseOpts = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    path: '/',
  };
  res.clearCookie(AUTH_CONFIG.authCookieName, baseOpts);
}

export async function touchPageSession({ req, pagePath = '/', pageTitle = '', existingSessionId = null, user = null }) {
  const safePath = String(pagePath || '/').trim().slice(0, 300) || '/';
  const safeTitle = String(pageTitle || '').trim().slice(0, 160);
  const { ipAddress, userAgent } = extractRequestMeta(req);
  const now = new Date();
  const isAuthenticated = Boolean(user);
  const ttlMs = isAuthenticated ? AUTH_CONFIG.authSessionTtlMs : AUTH_CONFIG.sessionTtlMs;
  const expiresAt = new Date(now.getTime() + ttlMs);
  const jwtId = crypto.randomUUID();

  let session = null;
  if (existingSessionId) {
    session = await Session.findOne({ sessionId: existingSessionId, isActive: true });
  }

  if (session) {
    session.jwtId = jwtId;
    session.currentPage = safePath;
    session.lastSeenAt = now;
    session.expiresAt = expiresAt;
    session.userAgent = userAgent || session.userAgent;
    session.ipAddress = ipAddress || session.ipAddress;
    if (user) {
      session.user = user._id;
      session.userEmail = user.email;
      session.isAuthenticated = true;
    }
    session.visitedPages.push({ path: safePath, title: safeTitle, visitedAt: now });
    if (session.visitedPages.length > MAX_VISITED_PAGES) {
      session.visitedPages = session.visitedPages.slice(-MAX_VISITED_PAGES);
    }
    await session.save();
  } else {
    const newSessionId = crypto.randomUUID();
    session = await Session.create({
      sessionId: newSessionId,
      jwtId,
      user: user ? user._id : null,
      userEmail: user ? user.email : null,
      isAuthenticated,
      isActive: true,
      currentPage: safePath,
      visitedPages: [{ path: safePath, title: safeTitle, visitedAt: now }],
      userAgent,
      ipAddress,
      lastSeenAt: now,
      expiresAt,
    });
  }

  const sessionToken = signSessionJwt({
    sessionId: session.sessionId,
    jwtId: session.jwtId,
    userId: session.user ? session.user.toString() : null,
    role: user?.role || (session.isAuthenticated ? 'user' : 'guest'),
    email: session.userEmail,
    page: safePath,
  });

  return { session, sessionToken };
}

export async function createAuthenticatedSession({ req, user, existingSessionId = null, currentPage = '/' }) {
  const { session, sessionToken } = await touchPageSession({
    req,
    pagePath: currentPage,
    pageTitle: 'Authenticated Session',
    existingSessionId,
    user,
  });

  await User.updateOne(
    { _id: user._id },
    {
      $set: {
        lastLoginAt: new Date(),
        lastSessionId: session.sessionId,
      },
      $addToSet: {
        activeSessionIds: session.sessionId,
      },
    }
  );

  return { session, token: sessionToken };
}

export async function revokeSession({ sessionId, userId = null }) {
  if (sessionId) {
    await Session.updateOne(
      { sessionId },
      { $set: { isActive: false, isAuthenticated: false, lastSeenAt: new Date() } }
    );
  }
  if (userId && sessionId) {
    await User.updateOne(
      { _id: userId },
      { $pull: { activeSessionIds: sessionId } }
    );
  }
}
