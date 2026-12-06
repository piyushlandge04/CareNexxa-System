import React, { useState } from 'react';
import { motion as Motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';

const PORTAL_STEPS = [
  {
    num: '1',
    title: 'Hospital Sign In',
    desc: 'Access your isolated clinic workspace',
    active: true,
  },
  {
    num: '2',
    title: 'Front Desk & Queue',
    desc: 'Register patients & manage waiting list',
    active: false,
  },
  {
    num: '3',
    title: 'Doctor & INR Bills',
    desc: 'Consultations & printable A4 invoices',
    active: false,
  },
];

const SESSION_KEY = 'carenexxa_hospital_session';
const ACCOUNTS_KEY = 'carenexxa_hospital_accounts';

const DEMO_ACCOUNT = {
  hospitalName: 'City Care Hospital',
  email: 'admin@citycarehospital.com',
  password: 'PiyushAdmin@2026!',
};

const getRegisteredAccounts = () => {
  try {
    const raw = sessionStorage.getItem(ACCOUNTS_KEY);
    const saved = raw ? JSON.parse(raw) : [];
    return [DEMO_ACCOUNT, ...saved.filter((acc) => acc.email !== DEMO_ACCOUNT.email)];
  } catch {
    return [DEMO_ACCOUNT];
  }
};

const Login = () => {
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [hospitalName, setHospitalName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setFeedback({ type: '', text: '' });
  };

  const startSession = (account, authMode) => {
    sessionStorage.setItem(
      SESSION_KEY,
      JSON.stringify({
        email: account.email,
        hospitalName: account.hospitalName,
        mode: authMode,
        signedInAt: new Date().toISOString(),
      })
    );
    navigate('/hospital');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedHospital = hospitalName.trim();

    if (mode === 'signup' && trimmedHospital.length < 2) {
      setFeedback({ type: 'error', text: 'Please enter your hospital or clinic name.' });
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFeedback({ type: 'error', text: 'Please enter a valid hospital email address.' });
      return;
    }

    if (password.length < 6) {
      setFeedback({ type: 'error', text: 'Password must be at least 6 characters.' });
      return;
    }

    const accounts = getRegisteredAccounts();

    if (mode === 'login') {
      const matched = accounts.find(
        (acc) => acc.email.toLowerCase() === trimmedEmail && acc.password === password
      );
      if (!matched) {
        setFeedback({
          type: 'error',
          text: 'Strict Login: Invalid hospital email or password.',
        });
        return;
      }
      startSession(matched, 'strict-login');
      return;
    }

    if (accounts.some((acc) => acc.email.toLowerCase() === trimmedEmail)) {
      setFeedback({
        type: 'error',
        text: 'This hospital email is already registered. Switch to Login.',
      });
      return;
    }

    const newAccount = {
      hospitalName: trimmedHospital,
      email: trimmedEmail,
      password,
    };
    sessionStorage.setItem(
      ACCOUNTS_KEY,
      JSON.stringify([...accounts.filter((a) => a.email !== DEMO_ACCOUNT.email), newAccount])
    );
    startSession(newAccount, 'signup');
  };

  const handleGoogleSignUp = () => {
    setFeedback({
      type: 'info',
      text: 'Google sign-up is unavailable in Strict Login mode. Please use your hospital email and password, or create an account via Sign Up.',
    });
  };

  return (
    <div className="split-login-shell">
      <Motion.div
        initial={{ opacity: 0, y: 18, scale: 0.99 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className={`split-login-container ${mode === 'signup' ? 'is-signup' : ''}`}
      >
        {/* Left Gradient Panel */}
        <div className="split-login-visual">
          <div className="split-login-visual-top">
            <Link to="/" className="split-login-brand">
              <img src="/logo.png" alt="CareNexxa logo" className="split-login-logo" />
              <span>CareNexxa</span>
            </Link>
            <Link to="/" className="split-login-back">
              <ArrowLeft size={15} />
              <span>Home</span>
            </Link>
          </div>

          <Motion.div
            key={`hero-${mode}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="split-login-hero"
          >
            <h2>{mode === 'login' ? 'Manage Your Clinic' : 'Launch Your Workspace'}</h2>
            <p>
              {mode === 'login'
                ? 'Sign in to coordinate front-desk intake, waiting lists, doctor visits, and INR billing.'
                : 'Create your hospital-scoped workspace for patient intake, doctor scheduling, and INR billing.'}
            </p>

            <div className="split-login-steps">
              {PORTAL_STEPS.map((step) => (
                <div
                  key={step.num}
                  className={`split-step-card ${step.active ? 'active' : ''}`}
                >
                  <span className="split-step-num">{step.num}</span>
                  <strong>{step.title}</strong>
                  <span>{step.desc}</span>
                </div>
              ))}
            </div>
          </Motion.div>
        </div>

        {/* Right Form Panel */}
        <div className="split-login-form-pane">
          <div className="split-login-form-inner">
            <div className="split-auth-tabs" role="tablist" aria-label="Authentication mode">
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                className={`split-auth-tab ${mode === 'login' ? 'active' : ''}`}
                onClick={() => switchMode('login')}
              >
                {mode === 'login' && (
                  <Motion.span
                    layoutId="auth-tab-pill"
                    className="split-auth-tab-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  />
                )}
                <span className="split-auth-tab-label">Login</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'signup'}
                className={`split-auth-tab ${mode === 'signup' ? 'active' : ''}`}
                onClick={() => switchMode('signup')}
              >
                {mode === 'signup' && (
                  <Motion.span
                    layoutId="auth-tab-pill"
                    className="split-auth-tab-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  />
                )}
                <span className="split-auth-tab-label">Sign Up</span>
              </button>
            </div>

            <Motion.div
              key={mode}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
                <span className="split-form-eyebrow">
                  {mode === 'login' ? 'Secure Staff Access' : 'New Workspace'}
                </span>
                <h1 className="split-login-heading">
                  {mode === 'login' ? 'Hospital Login' : 'Hospital Sign Up'}
                </h1>
                <p className="split-login-sub">
                  {mode === 'login'
                    ? 'Enter your hospital email and password to continue.'
                    : 'Create your hospital workspace account in seconds.'}
                </p>

                <form onSubmit={handleSubmit} className="split-login-form" noValidate>
                  {mode === 'signup' && (
                    <div className="split-field">
                      <label htmlFor="login-hospital">Hospital / Clinic Name</label>
                      <div className="split-input-wrap">
                        <Building2 size={16} className="split-input-icon" />
                        <input
                          id="login-hospital"
                          type="text"
                          placeholder="e.g. City Care Hospital"
                          value={hospitalName}
                          onChange={(e) => {
                            setHospitalName(e.target.value);
                            if (feedback.text) setFeedback({ type: '', text: '' });
                          }}
                        />
                      </div>
                    </div>
                  )}

                  <div className="split-field">
                    <label htmlFor="login-email">Hospital Email</label>
                    <div className="split-input-wrap">
                      <Mail size={16} className="split-input-icon" />
                      <input
                        id="login-email"
                        type="email"
                        placeholder="admin@hospital.com"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (feedback.text) setFeedback({ type: '', text: '' });
                        }}
                      />
                    </div>
                  </div>

                  <div className="split-field">
                    <label htmlFor="login-password">Password</label>
                    <div className="split-input-wrap split-password-wrap">
                      <Lock size={16} className="split-input-icon" />
                      <input
                        id="login-password"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          if (feedback.text) setFeedback({ type: '', text: '' });
                        }}
                      />
                      <button
                        type="button"
                        className="split-eye-btn"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  {feedback.text && (
                    <div className={`login-feedback ${feedback.type}`} role="alert">
                      {feedback.type === 'error' ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
                      <span>{feedback.text}</span>
                    </div>
                  )}

                  <button type="submit" className="split-submit-btn">
                    <span>{mode === 'login' ? 'Login' : 'Create Account'}</span>
                    <ArrowRight size={16} />
                  </button>
                </form>
              </Motion.div>

            <div className="split-or-divider">
              <span>Or</span>
            </div>

            <button
              type="button"
              className="split-google-btn"
              onClick={handleGoogleSignUp}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                />
              </svg>
              <span>Sign up with Google</span>
            </button>

            <div className="split-login-footer">
              {mode === 'login' ? (
                <>
                  <span>New clinic or hospital?</span>
                  <button
                    type="button"
                    className="split-inline-switch"
                    onClick={() => switchMode('signup')}
                  >
                    Sign Up
                  </button>
                </>
              ) : (
                <>
                  <span>Already have an account?</span>
                  <button
                    type="button"
                    className="split-inline-switch"
                    onClick={() => switchMode('login')}
                  >
                    Login
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </Motion.div>
    </div>
  );
};

export default Login;
