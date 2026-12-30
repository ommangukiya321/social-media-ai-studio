import { apiGet, apiPost, toApiError } from './api';

const NETWORK_MSG =
  'Could not reach the authentication server. Make sure the backend is running on port 5000 (npm start in the backend folder).';

function normalizeAuthError(err) {
  const apiErr = toApiError(err, { networkMessage: NETWORK_MSG });
  if (err?.response?.data?.data) {
    apiErr.data = err.response.data.data;
  }
  return apiErr;
}

export async function trackPageVisit({ path, title, sessionId }) {
  try {
    const res = await apiPost('/api/v1/auth/session/visit', { path, title, sessionId });
    return res.data;
  } catch (err) {
    throw normalizeAuthError(err);
  }
}

export async function signupUser({ name, email, phone, password }) {
  try {
    const res = await apiPost('/api/v1/auth/signup', { name, email, phone, password });
    return res.data;
  } catch (err) {
    throw normalizeAuthError(err);
  }
}

export async function verifyOtpCode({ email, otp, currentPage, sessionId }) {
  try {
    const res = await apiPost('/api/v1/auth/verify-otp', {
      email,
      otp,
      currentPage,
      sessionId,
    });
    return res.data;
  } catch (err) {
    throw normalizeAuthError(err);
  }
}

export async function resendOtpCode({ email, purpose = 'signup' }) {
  try {
    const res = await apiPost('/api/v1/auth/resend-otp', { email, purpose });
    return res.data;
  } catch (err) {
    throw normalizeAuthError(err);
  }
}

export async function signinUser({ email, password, currentPage, sessionId }) {
  try {
    const res = await apiPost('/api/v1/auth/signin', {
      email,
      password,
      currentPage,
      sessionId,
    });
    return res.data;
  } catch (err) {
    throw normalizeAuthError(err);
  }
}

export async function requestPasswordReset({ email }) {
  try {
    const res = await apiPost('/api/v1/auth/forgot-password', { email });
    return res.data;
  } catch (err) {
    throw normalizeAuthError(err);
  }
}

export async function confirmPasswordReset({ email, otp, newPassword }) {
  try {
    const res = await apiPost('/api/v1/auth/reset-password', {
      email,
      otp,
      newPassword,
    });
    return res.data;
  } catch (err) {
    throw normalizeAuthError(err);
  }
}

export async function signoutUser() {
  try {
    const res = await apiPost('/api/v1/auth/signout');
    return res.data;
  } catch (err) {
    throw normalizeAuthError(err);
  }
}

export async function fetchCurrentUser() {
  try {
    const res = await apiGet('/api/v1/auth/me');
    return res.data;
  } catch (err) {
    throw normalizeAuthError(err);
  }
}

export async function fetchUserSessions() {
  try {
    const res = await apiGet('/api/v1/auth/sessions');
    return res.data;
  } catch (err) {
    throw normalizeAuthError(err);
  }
}
