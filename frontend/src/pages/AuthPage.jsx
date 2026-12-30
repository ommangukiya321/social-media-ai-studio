import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  Phone,
  RefreshCw,
  User,
} from 'lucide-react';
import { LogoMark } from '../components/icons';
import { useAuth } from '../context/AuthContext';
import '../auth.css';

function getPasswordStrength(password) {
  if (!password) return { score: 0, label: '' };
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password) || password.length >= 12) score += 1;
  const labels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
  return { score, label: labels[score] };
}

function OtpInput({ value, onChange, disabled }) {
  const inputsRef = useRef([]);
  const digits = Array.from({ length: 6 }, (_, i) => value[i] || '');

  const handleChange = (index, raw) => {
    const cleaned = raw.replace(/\D/g, '');
    if (!cleaned) {
      const next = [...digits];
      next[index] = '';
      onChange(next.join(''));
      return;
    }

    if (cleaned.length > 1) {
      const pasted = cleaned.slice(0, 6);
      onChange(pasted);
      const focusIdx = Math.min(pasted.length, 5);
      inputsRef.current[focusIdx]?.focus();
      return;
    }

    const next = [...digits];
    next[index] = cleaned;
    onChange(next.join(''));
    if (index < 5) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  return (
    <div className="auth-otp-grid" role="group" aria-label="6-digit OTP code">
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(el) => {
            inputsRef.current[index] = el;
          }}
          type="text"
          inputMode="numeric"
          autoComplete={index === 0 ? 'one-time-code' : 'off'}
          maxLength={6}
          value={digit}
          disabled={disabled}
          onChange={(e) => handleChange(index, e.target.value)}
          onKeyDown={(e) => handleKeyDown(index, e)}
          className="auth-otp-box"
          aria-label={`OTP digit ${index + 1}`}
        />
      ))}
    </div>
  );
}

export default function AuthPage({ defaultMode = 'signin' }) {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    isAuthenticated,
    signup,
    verifyOtp,
    resendOtp,
    signin,
    forgotPassword,
    resetPassword,
  } = useAuth();

  const [subMode, setSubMode] = useState(null);
  const routeMode = location.pathname === '/signup' ? 'signup' : defaultMode;
  const mode = subMode || routeMode;
  const setMode = (nextMode) => {
    if (nextMode === 'signin' || nextMode === 'signup') {
      setSubMode(null);
    } else {
      setSubMode(nextMode);
    }
  };
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [devOtp, setDevOtp] = useState('');
  const [cooldown, setCooldown] = useState(0);

  const redirectTo = location.state?.from || '/post-generator';
  const strength = getPasswordStrength(password);

  useEffect(() => {
    if (isAuthenticated && (mode === 'signin' || mode === 'signup')) {
      navigate(redirectTo, { replace: true });
    }
  }, [isAuthenticated, mode, navigate, redirectTo]);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const t = setInterval(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearInterval(t);
  }, [cooldown]);

  const clearFeedback = () => {
    setError('');
    setNotice('');
  };

  const switchTab = (nextMode) => {
    clearFeedback();
    setDevOtp('');
    setOtp('');
    setMode(nextMode);
    if (nextMode === 'signin') navigate('/signin', { replace: true });
    if (nextMode === 'signup') navigate('/signup', { replace: true });
  };

  const handleSignIn = async (e) => {
    e.preventDefault();
    clearFeedback();
    setLoading(true);
    try {
      await signin({ email, password, currentPage: location.pathname });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      if (err?.code === 'EMAIL_NOT_VERIFIED') {
        setNotice(err.message);
        setDevOtp(err.data?.devOtp || '');
        setCooldown(err.data?.resendCooldownSeconds || 60);
        setOtp('');
        setMode('verify-otp');
      } else {
        setError(err.message || 'Unable to sign in. Please check your credentials.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    clearFeedback();

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    const phoneDigits = phone.replace(/\D/g, '');
    if (phoneDigits.length < 7 || phoneDigits.length > 15) {
      setError('Please enter a valid phone number.');
      return;
    }

    setLoading(true);
    try {
      const res = await signup({ name, email, phone, password });
      setNotice(res?.message || 'Verification OTP sent to your email.');
      setDevOtp(res?.data?.devOtp || '');
      setCooldown(res?.data?.resendCooldownSeconds || 60);
      setOtp('');
      setMode('verify-otp');
    } catch (err) {
      setError(err.message || 'Unable to create your account. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    clearFeedback();
    if (otp.length !== 6) {
      setError('Please enter the complete 6-digit OTP code.');
      return;
    }

    setLoading(true);
    try {
      await verifyOtp({ email, otp, currentPage: location.pathname });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid OTP code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async (purpose = 'signup') => {
    if (cooldown > 0 || loading) return;
    clearFeedback();
    setLoading(true);
    try {
      const res = await resendOtp({ email, purpose });
      setNotice(res?.message || 'A fresh OTP code has been sent.');
      setDevOtp(res?.data?.devOtp || '');
      setCooldown(res?.data?.resendCooldownSeconds || 60);
    } catch (err) {
      setError(err.message || 'Could not resend OTP right now.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    clearFeedback();
    setLoading(true);
    try {
      const res = await forgotPassword({ email });
      setNotice(res?.message || 'Password reset OTP sent to your email.');
      setDevOtp(res?.data?.devOtp || '');
      setCooldown(res?.data?.resendCooldownSeconds || 60);
      setOtp('');
      setPassword('');
      setConfirmPassword('');
      setMode('reset-otp');
    } catch (err) {
      setError(err.message || 'Could not send password reset code.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    clearFeedback();
    if (otp.length !== 6) {
      setError('Please enter the 6-digit reset OTP.');
      return;
    }
    if (password !== confirmPassword) {
      setError('New passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const res = await resetPassword({ email, otp, newPassword: password });
      setNotice(res?.message || 'Password updated! You can now sign in.');
      setDevOtp('');
      setOtp('');
      setPassword('');
      setConfirmPassword('');
      setMode('signin');
    } catch (err) {
      setError(err.message || 'Could not reset password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-topbar">
        <Link to="/" className="auth-back-link">
          <ArrowLeft size={16} /> Back to Home
        </Link>
        <Link to="/" className="flex items-center gap-2.5" aria-label="Create AI home">
          <LogoMark size={38} />
          <span className="font-head text-[20px] font-extrabold tracking-tight text-[#061B68]">
            Create <span className="text-[#075BFA]">AI</span>
          </span>
        </Link>
      </div>

      <main className="auth-shell">
        <section className="auth-form-panel">
          {(mode === 'signin' || mode === 'signup') && (
            <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'signin'}
                className={`auth-tab ${mode === 'signin' ? 'is-active' : ''}`}
                onClick={() => switchTab('signin')}
              >
                Sign In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'signup'}
                className={`auth-tab ${mode === 'signup' ? 'is-active' : ''}`}
                onClick={() => switchTab('signup')}
              >
                Sign Up
              </button>
            </div>
          )}

          <div className="auth-heading">
            <h2>
              {mode === 'signin' && 'Sign In'}
              {mode === 'signup' && 'Create Account'}
              {mode === 'verify-otp' && 'Verify your email'}
              {mode === 'forgot' && 'Forgot password?'}
              {mode === 'reset-otp' && 'Reset your password'}
            </h2>
            <p>
              {mode === 'signin' && 'Enter your email and password to continue.'}
              {mode === 'signup' && 'Fill in your details to get started.'}
              {mode === 'verify-otp' && `Enter the 6-digit code sent to ${email || 'your email'}.`}
              {mode === 'forgot' && 'Enter your email to receive a password reset code.'}
              {mode === 'reset-otp' && `Enter the code sent to ${email} and choose a new password.`}
            </p>
          </div>

          {error && (
            <div className="auth-alert auth-alert-error" role="alert">
              <AlertCircle size={17} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {notice && (
            <div className="auth-alert auth-alert-success" role="status">
              <CheckCircle2 size={17} className="shrink-0 mt-0.5" />
              <span>{notice}</span>
            </div>
          )}

          {devOtp && (mode === 'verify-otp' || mode === 'reset-otp') && (
            <div className="auth-dev-otp">
              <span>Dev Preview OTP (add SMTP in <code>backend/.env</code> to email):</span>
              <strong>{devOtp}</strong>
            </div>
          )}

          {}
          {mode === 'signin' && (
            <form className="auth-form" onSubmit={handleSignIn}>
              <div className="auth-field">
                <label htmlFor="signin-email">Email Address</label>
                <div className="auth-input-wrap">
                  <span className="auth-input-icon"><Mail size={17} /></span>
                  <input
                    id="signin-email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="auth-input"
                  />
                </div>
              </div>

              <div className="auth-field">
                <div className="auth-label-row">
                  <label htmlFor="signin-password">Password</label>
                  <button
                    type="button"
                    className="auth-link-btn"
                    onClick={() => {
                      clearFeedback();
                      setMode('forgot');
                    }}
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="auth-input-wrap">
                  <span className="auth-input-icon"><Lock size={17} /></span>
                  <input
                    id="signin-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="auth-input has-toggle"
                  />
                  <button
                    type="button"
                    className="auth-eye-btn"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              <button type="submit" className="auth-submit" disabled={loading}>
                {loading ? <Loader2 size={18} className="animate-spin" /> : null}
                {loading ? 'Signing In…' : 'Sign In'}
                {!loading && <ArrowRight size={17} />}
              </button>
            </form>
          )}

          {}
          {mode === 'signup' && (
            <form className="auth-form" onSubmit={handleSignUp}>
              <div className="auth-field">
                <label htmlFor="signup-name">Full Name</label>
                <div className="auth-input-wrap">
                  <span className="auth-input-icon"><User size={17} /></span>
                  <input
                    id="signup-name"
                    type="text"
                    required
                    autoComplete="name"
                    placeholder="Alex Carter"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="auth-input"
                  />
                </div>
              </div>

              <div className="auth-field">
                <label htmlFor="signup-email">Email Address</label>
                <div className="auth-input-wrap">
                  <span className="auth-input-icon"><Mail size={17} /></span>
                  <input
                    id="signup-email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="auth-input"
                  />
                </div>
              </div>

              <div className="auth-field">
                <label htmlFor="signup-phone">Phone Number</label>
                <div className="auth-input-wrap">
                  <span className="auth-input-icon"><Phone size={17} /></span>
                  <input
                    id="signup-phone"
                    type="tel"
                    required
                    autoComplete="tel"
                    placeholder="+1 234 567 8900"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="auth-input"
                  />
                </div>
              </div>

              <div className="auth-field">
                <label htmlFor="signup-password">Password</label>
                <div className="auth-input-wrap">
                  <span className="auth-input-icon"><Lock size={17} /></span>
                  <input
                    id="signup-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    placeholder="Min 8 chars (letter + number)"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="auth-input has-toggle"
                  />
                  <button
                    type="button"
                    className="auth-eye-btn"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
                {password && (
                  <div className="auth-strength">
                    <div className="auth-strength-bars">
                      {[1, 2, 3, 4].map((bar) => (
                        <span
                          key={bar}
                          className={`auth-strength-bar ${strength.score >= bar ? `s${strength.score}` : ''}`}
                        />
                      ))}
                    </div>
                    <span className="auth-strength-label">{strength.label}</span>
                  </div>
                )}
              </div>

              <div className="auth-field">
                <label htmlFor="signup-confirm">Confirm Password</label>
                <div className="auth-input-wrap">
                  <span className="auth-input-icon"><KeyRound size={17} /></span>
                  <input
                    id="signup-confirm"
                    type={showConfirm ? 'text' : 'password'}
                    required
                    autoComplete="new-password"
                    placeholder="Re-enter your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="auth-input has-toggle"
                  />
                  <button
                    type="button"
                    className="auth-eye-btn"
                    onClick={() => setShowConfirm((v) => !v)}
                    aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                  >
                    {showConfirm ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              <button type="submit" className="auth-submit" disabled={loading}>
                {loading ? <Loader2 size={18} className="animate-spin" /> : null}
                {loading ? 'Creating Account…' : 'Sign Up'}
                {!loading && <ArrowRight size={17} />}
              </button>
            </form>
          )}

          {}
          {mode === 'verify-otp' && (
            <form className="auth-form" onSubmit={handleVerifyOtp}>
              <OtpInput value={otp} onChange={setOtp} disabled={loading} />

              <div className="auth-otp-meta">
                <span>Didn&apos;t receive the code?</span>
                <button
                  type="button"
                  className="auth-link-btn inline-flex items-center gap-1"
                  disabled={cooldown > 0 || loading}
                  onClick={() => handleResendOtp('signup')}
                >
                  <RefreshCw size={13} />
                  {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend OTP'}
                </button>
              </div>

              <button type="submit" className="auth-submit" disabled={loading || otp.length !== 6}>
                {loading ? <Loader2 size={18} className="animate-spin" /> : null}
                {loading ? 'Verifying…' : 'Verify OTP & Enter Workspace'}
                {!loading && <ArrowRight size={17} />}
              </button>

              <button
                type="button"
                className="auth-link-btn mx-auto mt-1"
                onClick={() => switchTab('signup')}
              >
                Use a different email address
              </button>
            </form>
          )}

          {}
          {mode === 'forgot' && (
            <form className="auth-form" onSubmit={handleForgotPassword}>
              <div className="auth-field">
                <label htmlFor="forgot-email">Registered Email Address</label>
                <div className="auth-input-wrap">
                  <span className="auth-input-icon"><Mail size={17} /></span>
                  <input
                    id="forgot-email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="auth-input"
                  />
                </div>
              </div>

              <button type="submit" className="auth-submit" disabled={loading}>
                {loading ? <Loader2 size={18} className="animate-spin" /> : null}
                {loading ? 'Sending Reset OTP…' : 'Send Password Reset OTP'}
                {!loading && <ArrowRight size={17} />}
              </button>

              <button
                type="button"
                className="auth-link-btn mx-auto mt-1"
                onClick={() => switchTab('signin')}
              >
                Back to Sign In
              </button>
            </form>
          )}

          {}
          {mode === 'reset-otp' && (
            <form className="auth-form" onSubmit={handleResetPassword}>
              <OtpInput value={otp} onChange={setOtp} disabled={loading} />

              <div className="auth-otp-meta">
                <span>Need a new code?</span>
                <button
                  type="button"
                  className="auth-link-btn inline-flex items-center gap-1"
                  disabled={cooldown > 0 || loading}
                  onClick={() => handleResendOtp('reset-password')}
                >
                  <RefreshCw size={13} />
                  {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend OTP'}
                </button>
              </div>

              <div className="auth-field">
                <label htmlFor="reset-password">New Password</label>
                <div className="auth-input-wrap">
                  <span className="auth-input-icon"><Lock size={17} /></span>
                  <input
                    id="reset-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    placeholder="Min 8 chars (letter + number)"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="auth-input has-toggle"
                  />
                  <button
                    type="button"
                    className="auth-eye-btn"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              <div className="auth-field">
                <label htmlFor="reset-confirm">Confirm New Password</label>
                <div className="auth-input-wrap">
                  <span className="auth-input-icon"><KeyRound size={17} /></span>
                  <input
                    id="reset-confirm"
                    type={showConfirm ? 'text' : 'password'}
                    required
                    placeholder="Re-enter new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="auth-input has-toggle"
                  />
                  <button
                    type="button"
                    className="auth-eye-btn"
                    onClick={() => setShowConfirm((v) => !v)}
                    aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                  >
                    {showConfirm ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              <button type="submit" className="auth-submit" disabled={loading || otp.length !== 6}>
                {loading ? <Loader2 size={18} className="animate-spin" /> : null}
                {loading ? 'Updating Password…' : 'Reset Password'}
                {!loading && <ArrowRight size={17} />}
              </button>
            </form>
          )}

          {(mode === 'signin' || mode === 'signup') && (
            <p className="auth-footer-note">
              {mode === 'signin' ? (
                <>
                  Don&apos;t have an account?{' '}
                  <button type="button" className="auth-link-btn" onClick={() => switchTab('signup')}>
                    Sign Up Free
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{' '}
                  <button type="button" className="auth-link-btn" onClick={() => switchTab('signin')}>
                    Sign In
                  </button>
                </>
              )}
            </p>
          )}
        </section>
      </main>
    </div>
  );
}
