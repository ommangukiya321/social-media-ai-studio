import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { AUTH_CONFIG } from '../config/auth.config.js';
import Otp from '../models/otp.model.js';
import { ApiError } from '../utils/apiResponse.js';

export function generateNumericOtp() {
  return String(crypto.randomInt(100000, 1000000));
}

export async function createOrReplaceOtp({ email, purpose }) {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const existing = await Otp.findOne({ email: normalizedEmail, purpose });

  if (existing) {
    const elapsedSeconds = (Date.now() - new Date(existing.lastSentAt).getTime()) / 1000;
    if (elapsedSeconds < AUTH_CONFIG.otpResendCooldownSeconds) {
      const waitSeconds = Math.ceil(AUTH_CONFIG.otpResendCooldownSeconds - elapsedSeconds);
      throw new ApiError(
        429,
        'OTP_COOLDOWN',
        `Please wait ${waitSeconds}s before requesting another OTP code.`
      );
    }
  }

  const otp = generateNumericOtp();
  const otpHash = await bcrypt.hash(otp, 10);
  const expiresAt = new Date(Date.now() + AUTH_CONFIG.otpExpiresInMinutes * 60 * 1000);

  await Otp.findOneAndUpdate(
    { email: normalizedEmail, purpose },
    {
      $set: {
        otpHash,
        attempts: 0,
        lastSentAt: new Date(),
        expiresAt,
      },
    },
    { upsert: true, new: true }
  );

  return {
    otp,
    expiresInMinutes: AUTH_CONFIG.otpExpiresInMinutes,
    resendCooldownSeconds: AUTH_CONFIG.otpResendCooldownSeconds,
  };
}

export async function verifyStoredOtp({ email, purpose, code }) {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const normalizedCode = String(code || '').trim();

  if (!/^\d{6}$/.test(normalizedCode)) {
    throw new ApiError(400, 'INVALID_OTP_FORMAT', 'OTP must be a 6-digit numeric code.');
  }

  const record = await Otp.findOne({ email: normalizedEmail, purpose }).select('+otpHash');
  if (!record) {
    throw new ApiError(400, 'OTP_NOT_FOUND', 'No active OTP found. Please request a new code.');
  }

  if (record.expiresAt.getTime() < Date.now()) {
    await Otp.deleteOne({ _id: record._id });
    throw new ApiError(400, 'OTP_EXPIRED', 'This OTP code has expired. Please request a new one.');
  }

  if (record.attempts >= AUTH_CONFIG.otpMaxAttempts) {
    await Otp.deleteOne({ _id: record._id });
    throw new ApiError(
      429,
      'OTP_MAX_ATTEMPTS',
      'Too many invalid OTP attempts. Please request a new code.'
    );
  }

  const isMatch = await bcrypt.compare(normalizedCode, record.otpHash);
  if (!isMatch) {
    record.attempts += 1;
    await record.save();
    const remaining = Math.max(0, AUTH_CONFIG.otpMaxAttempts - record.attempts);
    throw new ApiError(
      400,
      'OTP_INVALID',
      remaining > 0
        ? `Invalid OTP code. ${remaining} attempt(s) remaining.`
        : 'Too many invalid attempts. Please request a new code.'
    );
  }

  await Otp.deleteOne({ _id: record._id });
  return true;
}
