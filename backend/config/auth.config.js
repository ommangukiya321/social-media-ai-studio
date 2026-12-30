import crypto from 'node:crypto';
import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const backendDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
dotenv.config({ path: path.join(backendDir, '.env') });

const devFallbackSecret = crypto.randomBytes(48).toString('hex');

export function getJwtSecret() {
  const configured = process.env.JWT_SECRET?.trim();
  if (configured) return configured;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET environment variable must be set in production.');
  }
  return devFallbackSecret;
}

export const AUTH_CONFIG = {
  jwtIssuer: process.env.JWT_ISSUER?.trim() || 'create-ai-api',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN?.trim() || '7d',
  sessionJwtExpiresIn: process.env.SESSION_JWT_EXPIRES_IN?.trim() || '24h',
  sessionTtlMs: Number(process.env.SESSION_TTL_HOURS || 24) * 60 * 60 * 1000,
  authSessionTtlMs: Number(process.env.AUTH_SESSION_TTL_DAYS || 7) * 24 * 60 * 60 * 1000,
  bcryptRounds: Math.max(10, Number(process.env.BCRYPT_ROUNDS || 12)),
  otpExpiresInMinutes: Math.max(2, Number(process.env.OTP_EXPIRES_MINUTES || 10)),
  otpResendCooldownSeconds: Math.max(15, Number(process.env.OTP_RESEND_COOLDOWN_SECONDS || 60)),
  otpMaxAttempts: Math.max(3, Number(process.env.OTP_MAX_ATTEMPTS || 5)),
  authCookieName: 'create_ai_auth_token',
  sessionCookieName: 'create_ai_session_token',
  sessionIdCookieName: 'create_ai_session_id',
};

export function getCookieOptions(maxAgeMs) {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    path: '/',
    maxAge: maxAgeMs,
  };
}
