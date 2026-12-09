import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion as Motion } from 'framer-motion';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
} from 'lucide-react';
import {
  registerClinicAccount,
  resendVerificationEmail,
  verifyClinicLogin,
} from '../lib/supabaseAuth';

const AUTH_STEPS = [
  { num: '1', title: 'Register your account' },
  { num: '2', title: 'Set up your clinic profile' },
  { num: '3', title: 'Activate your workspace' },
];

const PLAN_LABELS = {
  trial: 'Free Trial · 3 Months',
  essential: 'Essential · ₹999/month',
};

const AuthSplitLayout = ({ mode }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const activeMode = mode || (location.pathname === '/login' ? 'login' : 'signup');
  const isLogin = activeMode === 'login';
  const redirectPath = location.state?.from?.pathname || '/dashboard';
  const selectedPlanKey = searchParams.get('plan');
  const selectedPlanLabel = PLAN_LABELS[selectedPlanKey] || '';

  const [phone, setPhone] = useState('');
  const [clinicName, setClinicName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [pendingVerifyEmail, setPendingVerifyEmail] = useState('');
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  useEffect(() => {
    document.title = isLogin
      ? 'CareNexxa — Log In'
      : 'CareNexxa — Sign Up';
    return () => {
      document.title = 'CareNexxa — Modern Hospital Management';
    };
  }, [isLogin]);

  const trimmedEmail = email.trim();
  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail);
  const isClinicValid = clinicName.trim().length >= 2;
  const isPasswordStrong =
    password.length >= 8 && /[a-zA-Z]/.test(password) && /\d/.test(password);

  const clearFeedback = () => {
    if (feedback.text) setFeedback({ type: '', text: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    if (!isLogin) {
      if (!/^\d{10}$/.test(phone.trim())) {
        setFeedback({ type: 'error', text: 'Please enter a valid 10-digit mobile number.' });
        return;
      }
      if (!isClinicValid) {
        setFeedback({ type: 'error', text: 'Please enter your clinic or hospital name.' });
        return;
      }
    }

    if (!isEmailValid) {
      setFeedback({ type: 'error', text: 'Please enter a valid clinic email address.' });
      return;
    }

    if (!isPasswordStrong) {
      setFeedback({
        type: 'error',
        text: 'Password must be at least 8 characters and include letters and numbers.',
      });
      return;
    }

    setSubmitting(true);
    setPendingVerifyEmail('');
    try {
      if (isLogin) {
        const res = await verifyClinicLogin({ email: trimmedEmail, password });
        if (res.error || !res.session) {
          if (res.emailNotConfirmed) {
            setPendingVerifyEmail(trimmedEmail);
          }
          setFeedback({
            type: 'error',
            text: res.error?.message || 'Invalid clinic email or password.',
          });
          return;
        }
        setPassword('');
        navigate(redirectPath, { replace: true });
        return;
      }

      const res = await registerClinicAccount({
        email: trimmedEmail,
        password,
        hospitalName: clinicName,
        phone,
        planId: selectedPlanKey || 'trial',
      });
      if (res.error || !res.user) {
        setFeedback({
          type: 'error',
          text: res.error?.message || 'Could not register account. Please try again.',
        });
        return;
      }

      setPassword('');
      if (res.session) {
        navigate('/dashboard', { replace: true });
        return;
      }

      setPendingVerifyEmail(trimmedEmail);
      setFeedback({
        type: 'info',
        text: `Verification email sent to ${trimmedEmail}. Confirm your email to sign in.`,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (!pendingVerifyEmail) return;
    const { error } = await resendVerificationEmail(pendingVerifyEmail);
    setFeedback(
      error
        ? { type: 'error', text: error.message }
        : { type: 'info', text: `Verification email resent to ${pendingVerifyEmail}.` }
    );
  };

  return (
    <div className="ref-auth-shell">
      <Motion.div
        initial={{ opacity: 0, y: 16, scale: 0.99 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
        className={`ref-auth-card ${isLogin ? 'is-login' : ''}`}
      >
        {/* Blue-Cyan Mesh Visual Panel */}
        <div className="ref-auth-visual">
          <div className="ref-auth-visual-top">
            <Link to="/" className="ref-auth-brand">
              <img src="/logo.png" alt="CareNexxa logo" className="ref-auth-logo" />
              <span>CareNexxa</span>
            </Link>
            <Link to="/" className="ref-auth-home">
              <ArrowLeft size={14} />
              <span>Home</span>
            </Link>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <Motion.div
              key={activeMode}
              initial={{ opacity: 0, x: isLogin ? 18 : -18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: isLogin ? -18 : 18 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="ref-auth-hero"
            >
              <span className="ref-auth-pill">
                {isLogin ? 'Clinic Portal Access' : 'Join Us to Build'}
              </span>
              <h2>{isLogin ? 'Welcome Back' : 'Start your Journey'}</h2>
              <p>
                {isLogin
                  ? 'Sign in with your clinic email and password to continue.'
                  : 'Follow these simple steps to set up your clinic account.'}
              </p>

              <div className="ref-auth-steps">
                {AUTH_STEPS.map((step, idx) => (
                  <Motion.div
                    key={step.num}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.24, delay: idx * 0.05 }}
                    className={`ref-step-box ${idx === 0 ? 'active' : ''}`}
                  >
                    <span className="ref-step-circle">{step.num}</span>
                    <strong>{step.title}</strong>
                  </Motion.div>
                ))}
              </div>
            </Motion.div>
          </AnimatePresence>
        </div>

        {/* Form Panel */}
        <div className="ref-auth-form-pane">
          <AnimatePresence mode="wait" initial={false}>
            <Motion.div
              key={`form-${activeMode}`}
              initial={{ opacity: 0, x: isLogin ? -22 : 22 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: isLogin ? 22 : -22 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="ref-auth-form-inner"
            >
              <h1 className="ref-auth-title">{isLogin ? 'Log In' : 'Join Us'}</h1>
            {!isLogin && selectedPlanLabel && (
              <p className="ref-auth-plan-tag">{selectedPlanLabel}</p>
            )}

            <form onSubmit={handleSubmit} className="ref-auth-form" autoComplete="off" noValidate>
              {!isLogin && (
                <>
                  <div className="ref-field">
                    <label htmlFor="auth-phone">Phone number</label>
                    <div className="ref-phone-input">
                      <span className="ref-phone-prefix">🇮🇳 +91</span>
                      <input
                        id="auth-phone"
                        type="tel"
                        inputMode="numeric"
                        maxLength={10}
                        autoComplete="off"
                        placeholder="9876543210"
                        value={phone}
                        onChange={(e) => {
                          setPhone(e.target.value.replace(/\D/g, '').slice(0, 10));
                          clearFeedback();
                        }}
                      />
                    </div>
                  </div>

                  <div className="ref-two-col">
                    <div className="ref-field">
                      <label htmlFor="auth-clinic">Clinic Name</label>
                      <div className="ref-input-status">
                        <input
                          id="auth-clinic"
                          type="text"
                          autoComplete="off"
                          placeholder="Your Clinic Name"
                          value={clinicName}
                          onChange={(e) => {
                            setClinicName(e.target.value);
                            clearFeedback();
                          }}
                        />
                        {isClinicValid && <Check size={15} className="ref-valid-check" />}
                      </div>
                    </div>

                    <div className="ref-field">
                      <label htmlFor="auth-email">Clinic Email</label>
                      <div className="ref-input-status">
                        <input
                          id="auth-email"
                          type="email"
                          autoComplete="off"
                          placeholder="admin@clinic.com"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            clearFeedback();
                          }}
                        />
                        {isEmailValid && <Check size={15} className="ref-valid-check" />}
                      </div>
                    </div>
                  </div>
                </>
              )}

              {isLogin && (
                <div className="ref-field">
                  <label htmlFor="auth-login-email">Clinic Email</label>
                  <div className="ref-input-status">
                    <input
                      id="auth-login-email"
                      type="email"
                      autoComplete="off"
                      placeholder="admin@yourclinic.com"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        clearFeedback();
                      }}
                    />
                    {isEmailValid && <Check size={15} className="ref-valid-check" />}
                  </div>
                </div>
              )}

              <div className="ref-field">
                <label htmlFor="auth-password">Password</label>
                <div className="ref-input-status">
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="••••••••••••"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      clearFeedback();
                    }}
                  />
                  <button
                    type="button"
                    className="ref-eye-btn"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                <p className="ref-password-hint">
                  At least 8 characters including letters and numbers.
                </p>
              </div>

              {feedback.text && (
                <div className={`login-feedback ${feedback.type}`} role="alert">
                  {feedback.type === 'error' ? (
                    <AlertCircle size={16} />
                  ) : (
                    <CheckCircle2 size={16} />
                  )}
                  <span>
                    {feedback.text}
                    {pendingVerifyEmail && (
                      <>
                        {' '}
                        <button
                          type="button"
                          onClick={handleResend}
                          style={{
                            border: 'none',
                            background: 'transparent',
                            color: '#0d9488',
                            fontWeight: 700,
                            textDecoration: 'underline',
                            cursor: 'pointer',
                            padding: 0,
                          }}
                        >
                          Resend email
                        </button>
                      </>
                    )}
                  </span>
                </div>
              )}

              <button type="submit" className="ref-continue-btn" disabled={submitting}>
                {submitting ? 'Please wait...' : isLogin ? 'Log In' : 'Continue'}
              </button>
            </form>

            <div className="ref-switch-line">
              {isLogin ? (
                <>
                  <span>Don&apos;t have an account?</span>
                  <Link to="/register" onClick={clearFeedback}>
                    Join Us
                  </Link>
                </>
              ) : (
                <>
                  <span>Already have an account?</span>
                  <Link to="/login" onClick={clearFeedback}>
                    Log in
                  </Link>
                </>
              )}
            </div>

            <p className="ref-legal-note">
              By {isLogin ? 'signing in' : 'signing up'} I confirm that I have read and agree to
              the CareNexxa <Link to="/#contact">Privacy Policy</Link> and{' '}
              <Link to="/#contact">Terms of Service</Link>.
            </p>
            </Motion.div>
          </AnimatePresence>
        </div>
      </Motion.div>
    </div>
  );
};

export default AuthSplitLayout;
