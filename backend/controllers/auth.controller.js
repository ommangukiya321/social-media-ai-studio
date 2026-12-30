import { extractSessionId } from '../middleware/auth.middleware.js';
import Session from '../models/session.model.js';
import User from '../models/user.model.js';
import { sendOtpEmail } from '../services/mail.service.js';
import { createOrReplaceOtp, verifyStoredOtp } from '../services/otp.service.js';
import {
  clearAuthCookies,
  createAuthenticatedSession,
  revokeSession,
  setSessionCookies,
  touchPageSession,
} from '../services/session.service.js';
import { ApiError, sendSuccess } from '../utils/apiResponse.js';
import { isValidEmail } from '../utils/emailValidator.js';

function validateEmail(email) {
  const normalized = String(email || '').trim().toLowerCase();
  if (!isValidEmail(normalized)) {
    throw new ApiError(400, 'INVALID_EMAIL', 'Please enter a valid email address.');
  }
  return normalized;
}

function validatePhone(phone) {
  const normalized = String(phone || '').trim();
  const digits = normalized.replace(/\D/g, '');
  if (!normalized || digits.length < 7 || digits.length > 15 || !/^[+\d\s\-()]+$/.test(normalized)) {
    throw new ApiError(400, 'INVALID_PHONE', 'Please enter a valid phone number (7–15 digits).');
  }
  return normalized;
}

function validatePassword(password) {
  const raw = String(password || '');
  if (raw.length < 8) {
    throw new ApiError(400, 'WEAK_PASSWORD', 'Password must be at least 8 characters long.');
  }
  if (!/[A-Za-z]/.test(raw) || !/\d/.test(raw)) {
    throw new ApiError(
      400,
      'WEAK_PASSWORD',
      'Password must include at least one letter and one number.'
    );
  }
  return raw;
}

export async function recordPageVisit(req, res, next) {
  try {
    const pagePath = req.body?.path || '/';
    const pageTitle = req.body?.title || '';
    const existingSessionId = extractSessionId(req) || req.body?.sessionId || null;

    const { session, sessionToken } = await touchPageSession({
      req,
      pagePath,
      pageTitle,
      existingSessionId,
      user: req.user || null,
    });

    setSessionCookies(res, {
      sessionId: session.sessionId,
      sessionToken,
      authToken: req.user ? sessionToken : null,
    });

    return sendSuccess(res, 200, 'Page session recorded.', {
      sessionId: session.sessionId,
      sessionToken,
      isAuthenticated: session.isAuthenticated,
      currentPage: session.currentPage,
      visitCount: session.visitedPages.length,
      expiresAt: session.expiresAt,
      user: req.user ? req.user.toSafeObject() : null,
    });
  } catch (err) {
    return next(err);
  }
}

export async function signup(req, res, next) {
  try {
    const name = String(req.body?.name || '').trim();
    if (name.length < 2) {
      throw new ApiError(400, 'INVALID_NAME', 'Please enter your full name (at least 2 characters).');
    }
    const email = validateEmail(req.body?.email);
    const phone = validatePhone(req.body?.phone);
    const password = validatePassword(req.body?.password);

    let user = await User.findOne({ email });
    if (user && user.isEmailVerified) {
      throw new ApiError(
        409,
        'EMAIL_EXISTS',
        'An account with this email already exists. Please sign in instead.'
      );
    }

    if (user && !user.isEmailVerified) {
      user.name = name;
      user.phone = phone;
      user.password = password;
      await user.save();
    } else {
      user = await User.create({
        name,
        email,
        phone,
        password,
        isEmailVerified: false,
      });
    }

    const { otp, expiresInMinutes, resendCooldownSeconds } = await createOrReplaceOtp({
      email,
      purpose: 'signup',
    });

    const mailResult = await sendOtpEmail({
      to: email,
      otp,
      purpose: 'signup',
      name: user.name,
      expiresInMinutes,
    });

    return sendSuccess(res, 201, mailResult.delivered
      ? 'Account created! A 6-digit verification OTP has been sent to your email.'
      : 'Account created! Configure SMTP in backend/.env to send real emails (dev OTP provided).', {
      email: user.email,
      name: user.name,
      phone: user.phone,
      requiresOtpVerification: true,
      otpExpiresInMinutes: expiresInMinutes,
      resendCooldownSeconds,
      mailMode: mailResult.mode,
      ...(mailResult.devOtp ? { devOtp: mailResult.devOtp } : {}),
    });
  } catch (err) {
    return next(err);
  }
}

export async function verifySignupOtp(req, res, next) {
  try {
    const email = validateEmail(req.body?.email);
    const otp = req.body?.otp;
    const currentPage = req.body?.currentPage || '/';

    const user = await User.findOne({ email });
    if (!user) {
      throw new ApiError(404, 'USER_NOT_FOUND', 'No account found with this email address.');
    }

    await verifyStoredOtp({ email, purpose: 'signup', code: otp });

    user.isEmailVerified = true;
    await user.save();

    const existingSessionId = extractSessionId(req) || req.body?.sessionId || null;
    const { session, token } = await createAuthenticatedSession({
      req,
      user,
      existingSessionId,
      currentPage,
    });

    setSessionCookies(res, {
      sessionId: session.sessionId,
      sessionToken: token,
      authToken: token,
    });

    user.lastSessionId = session.sessionId;
    user.lastLoginAt = new Date();

    return sendSuccess(res, 200, 'Email verified successfully! Welcome to Create AI.', {
      token,
      sessionId: session.sessionId,
      expiresAt: session.expiresAt,
      user: user.toSafeObject(),
    });
  } catch (err) {
    return next(err);
  }
}

export async function resendOtp(req, res, next) {
  try {
    const email = validateEmail(req.body?.email);
    const purpose = req.body?.purpose === 'reset-password' ? 'reset-password' : 'signup';

    const user = await User.findOne({ email });
    if (!user) {
      throw new ApiError(404, 'USER_NOT_FOUND', 'No account found with this email address.');
    }
    if (purpose === 'signup' && user.isEmailVerified) {
      throw new ApiError(400, 'ALREADY_VERIFIED', 'This email is already verified. Please sign in.');
    }

    const { otp, expiresInMinutes, resendCooldownSeconds } = await createOrReplaceOtp({
      email,
      purpose,
    });

    const mailResult = await sendOtpEmail({
      to: email,
      otp,
      purpose,
      name: user.name,
      expiresInMinutes,
    });

    return sendSuccess(
      res,
      200,
      mailResult.delivered
        ? 'A fresh 6-digit OTP has been sent to your email.'
        : 'Dev OTP generated (configure SMTP in backend/.env to deliver emails).',
      {
        email,
        purpose,
        otpExpiresInMinutes: expiresInMinutes,
        resendCooldownSeconds,
        mailMode: mailResult.mode,
        ...(mailResult.devOtp ? { devOtp: mailResult.devOtp } : {}),
      }
    );
  } catch (err) {
    return next(err);
  }
}

export async function signin(req, res, next) {
  try {
    const email = validateEmail(req.body?.email);
    const password = String(req.body?.password || '');
    const currentPage = req.body?.currentPage || '/';

    if (!password) {
      throw new ApiError(400, 'PASSWORD_REQUIRED', 'Please enter your password.');
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      throw new ApiError(401, 'INVALID_CREDENTIALS', 'Invalid email or password.');
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      throw new ApiError(401, 'INVALID_CREDENTIALS', 'Invalid email or password.');
    }

    if (!user.isEmailVerified) {
      const { otp, expiresInMinutes, resendCooldownSeconds } = await createOrReplaceOtp({
        email,
        purpose: 'signup',
      }).catch(() => ({ otp: null, expiresInMinutes: 10, resendCooldownSeconds: 60 }));

      let mailResult = { mode: 'cooldown' };
      if (otp) {
        mailResult = await sendOtpEmail({
          to: email,
          otp,
          purpose: 'signup',
          name: user.name,
          expiresInMinutes,
        });
      }

      return res.status(403).json({
        success: false,
        code: 'EMAIL_NOT_VERIFIED',
        message: 'Please verify your email with the OTP code sent to your inbox before signing in.',
        data: {
          email: user.email,
          requiresOtpVerification: true,
          otpExpiresInMinutes: expiresInMinutes,
          resendCooldownSeconds,
          mailMode: mailResult.mode,
          ...(mailResult.devOtp ? { devOtp: mailResult.devOtp } : {}),
        },
      });
    }

    const existingSessionId = extractSessionId(req) || req.body?.sessionId || null;
    const { session, token } = await createAuthenticatedSession({
      req,
      user,
      existingSessionId,
      currentPage,
    });

    setSessionCookies(res, {
      sessionId: session.sessionId,
      sessionToken: token,
      authToken: token,
    });

    user.lastSessionId = session.sessionId;
    user.lastLoginAt = new Date();

    return sendSuccess(res, 200, 'Signed in successfully.', {
      token,
      sessionId: session.sessionId,
      expiresAt: session.expiresAt,
      user: user.toSafeObject(),
    });
  } catch (err) {
    return next(err);
  }
}

export async function forgotPassword(req, res, next) {
  try {
    const email = validateEmail(req.body?.email);
    const user = await User.findOne({ email });
    if (!user) {
      throw new ApiError(404, 'USER_NOT_FOUND', 'No account found with this email address.');
    }

    const { otp, expiresInMinutes, resendCooldownSeconds } = await createOrReplaceOtp({
      email,
      purpose: 'reset-password',
    });

    const mailResult = await sendOtpEmail({
      to: email,
      otp,
      purpose: 'reset-password',
      name: user.name,
      expiresInMinutes,
    });

    return sendSuccess(
      res,
      200,
      mailResult.delivered
        ? 'Password reset OTP sent to your email.'
        : 'Dev reset OTP generated (configure SMTP in backend/.env to deliver emails).',
      {
        email,
        otpExpiresInMinutes: expiresInMinutes,
        resendCooldownSeconds,
        mailMode: mailResult.mode,
        ...(mailResult.devOtp ? { devOtp: mailResult.devOtp } : {}),
      }
    );
  } catch (err) {
    return next(err);
  }
}

export async function resetPassword(req, res, next) {
  try {
    const email = validateEmail(req.body?.email);
    const otp = req.body?.otp;
    const newPassword = validatePassword(req.body?.newPassword);

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      throw new ApiError(404, 'USER_NOT_FOUND', 'No account found with this email address.');
    }

    await verifyStoredOtp({ email, purpose: 'reset-password', code: otp });

    user.password = newPassword;
    user.isEmailVerified = true;
    await user.save();

    return sendSuccess(res, 200, 'Password reset successfully. You can now sign in.', {
      email: user.email,
    });
  } catch (err) {
    return next(err);
  }
}

export async function signout(req, res, next) {
  try {
    const sessionId = req.sessionId || extractSessionId(req);
    const userId = req.user?._id || null;
    await revokeSession({ sessionId, userId });
    clearAuthCookies(res);
    return sendSuccess(res, 200, 'Signed out successfully.', { sessionId });
  } catch (err) {
    return next(err);
  }
}

export async function getMe(req, res, next) {
  try {
    return sendSuccess(res, 200, 'Authenticated user loaded.', {
      user: req.user.toSafeObject(),
      sessionId: req.sessionId,
      session: req.session
        ? {
            sessionId: req.session.sessionId,
            currentPage: req.session.currentPage,
            visitCount: req.session.visitedPages?.length || 0,
            lastSeenAt: req.session.lastSeenAt,
            expiresAt: req.session.expiresAt,
          }
        : null,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getMySessions(req, res, next) {
  try {
    const sessions = await Session.find({
      user: req.user._id,
      isActive: true,
    })
      .sort({ lastSeenAt: -1 })
      .limit(20)
      .select('sessionId currentPage userAgent ipAddress lastSeenAt expiresAt visitedPages');

    return sendSuccess(res, 200, 'Active sessions fetched.', {
      currentSessionId: req.sessionId,
      sessions: sessions.map((s) => ({
        sessionId: s.sessionId,
        currentPage: s.currentPage,
        visitCount: s.visitedPages?.length || 0,
        userAgent: s.userAgent,
        ipAddress: s.ipAddress,
        lastSeenAt: s.lastSeenAt,
        expiresAt: s.expiresAt,
        isCurrent: s.sessionId === req.sessionId,
      })),
    });
  } catch (err) {
    return next(err);
  }
}
