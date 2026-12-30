import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  AUTH_TOKEN_KEY,
  SESSION_ID_KEY,
  SESSION_TOKEN_KEY,
} from '../services/api';
import {
  confirmPasswordReset,
  fetchCurrentUser,
  requestPasswordReset,
  resendOtpCode,
  signinUser,
  signoutUser,
  signupUser,
  trackPageVisit,
  verifyOtpCode,
} from '../services/authService';

const AuthContext = createContext(null);

function safeGet(key) {
  try {
    return localStorage.getItem(key) || '';
  } catch {
    return '';
  }
}

function safeSet(key, value) {
  try {
    if (value) localStorage.setItem(key, value);
    else localStorage.removeItem(key);
  } catch {
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authToken, setAuthToken] = useState(() => safeGet(AUTH_TOKEN_KEY));
  const [sessionToken, setSessionToken] = useState(() => safeGet(SESSION_TOKEN_KEY));
  const [sessionId, setSessionId] = useState(() => safeGet(SESSION_ID_KEY));
  const [visitCount, setVisitCount] = useState(0);
  const [isLoading, setIsLoading] = useState(() => Boolean(safeGet(AUTH_TOKEN_KEY)));
  const lastTrackedRef = useRef('');

  const persistSession = useCallback(({ sid, sToken, aToken, nextUser }) => {
    if (sid) {
      setSessionId(sid);
      safeSet(SESSION_ID_KEY, sid);
    }
    if (sToken) {
      setSessionToken(sToken);
      safeSet(SESSION_TOKEN_KEY, sToken);
    }
    if (aToken !== undefined) {
      setAuthToken(aToken || '');
      safeSet(AUTH_TOKEN_KEY, aToken || '');
    }
    if (nextUser !== undefined) {
      setUser(nextUser);
    }
  }, []);

  useEffect(() => {
    if (!authToken) {
      return undefined;
    }

    let cancelled = false;
    fetchCurrentUser()
      .then((res) => {
        if (cancelled) return;
        const payload = res?.data;
        if (payload?.user) {
          setUser(payload.user);
          if (payload.sessionId) {
            setSessionId(payload.sessionId);
            safeSet(SESSION_ID_KEY, payload.sessionId);
          }
        }
      })
      .catch(() => {
        if (cancelled) return;
        persistSession({ aToken: '', nextUser: null });
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const recordPageVisit = useCallback(
    async (path, title = '') => {
      const normalizedPath = path || '/';
      if (lastTrackedRef.current === normalizedPath) return null;
      lastTrackedRef.current = normalizedPath;

      try {
        const res = await trackPageVisit({
          path: normalizedPath,
          title: title || document.title || 'Create AI',
          sessionId: sessionId || safeGet(SESSION_ID_KEY) || undefined,
        });
        const data = res?.data;
        if (data) {
          persistSession({
            sid: data.sessionId,
            sToken: data.sessionToken,
            aToken: data.isAuthenticated ? data.sessionToken : undefined,
            nextUser: data.user ?? undefined,
          });
          setVisitCount(data.visitCount || 0);
        }
        return data;
      } catch {
        lastTrackedRef.current = '';
        return null;
      }
    },
    [persistSession, sessionId]
  );

  const signup = useCallback(async ({ name, email, phone, password }) => {
    return signupUser({ name, email, phone, password });
  }, []);

  const verifyOtp = useCallback(
    async ({ email, otp, currentPage = '/' }) => {
      const res = await verifyOtpCode({
        email,
        otp,
        currentPage,
        sessionId: sessionId || safeGet(SESSION_ID_KEY) || undefined,
      });
      const data = res?.data;
      if (data?.token) {
        persistSession({
          sid: data.sessionId,
          sToken: data.token,
          aToken: data.token,
          nextUser: data.user,
        });
      }
      return res;
    },
    [persistSession, sessionId]
  );

  const resendOtp = useCallback(async ({ email, purpose = 'signup' }) => {
    return resendOtpCode({ email, purpose });
  }, []);

  const signin = useCallback(
    async ({ email, password, currentPage = '/' }) => {
      const res = await signinUser({
        email,
        password,
        currentPage,
        sessionId: sessionId || safeGet(SESSION_ID_KEY) || undefined,
      });
      const data = res?.data;
      if (data?.token) {
        persistSession({
          sid: data.sessionId,
          sToken: data.token,
          aToken: data.token,
          nextUser: data.user,
        });
      }
      return res;
    },
    [persistSession, sessionId]
  );

  const forgotPassword = useCallback(async ({ email }) => {
    return requestPasswordReset({ email });
  }, []);

  const resetPassword = useCallback(async ({ email, otp, newPassword }) => {
    return confirmPasswordReset({ email, otp, newPassword });
  }, []);

  const signout = useCallback(async () => {
    try {
      await signoutUser();
    } catch {
    } finally {
      persistSession({ aToken: '', nextUser: null });
      lastTrackedRef.current = '';
    }
  }, [persistSession]);

  const value = useMemo(
    () => ({
      user,
      authToken,
      sessionToken,
      sessionId,
      visitCount,
      isAuthenticated: Boolean(user && authToken),
      isLoading,
      recordPageVisit,
      signup,
      verifyOtp,
      resendOtp,
      signin,
      forgotPassword,
      resetPassword,
      signout,
    }),
    [
      user,
      authToken,
      sessionToken,
      sessionId,
      visitCount,
      isLoading,
      recordPageVisit,
      signup,
      verifyOtp,
      resendOtp,
      signin,
      forgotPassword,
      resetPassword,
      signout,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an <AuthProvider>.');
  }
  return ctx;
}

export default AuthContext;
