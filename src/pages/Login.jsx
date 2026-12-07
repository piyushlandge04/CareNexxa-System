import React, { useState } from 'react';
import { motion as Motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
} from 'lucide-react';

const SESSION_KEY = 'carenexxa_hospital_session';
const ACCOUNTS_KEY = 'carenexxa_hospital_accounts';

const DEFAULT_DEMO_ACCOUNT = {
  hospitalName: 'CareNexxa Demo Clinic',
  email: 'Piyushlandge@gmail.com',
  phone: '9876543210',
  password: 'PiyushAdmin@2026!',
  verified: true,
  subscriptionStatus: 'Unsubscribed',
};

const PORTAL_STEPS = [
  {
    num: '1',
    title: 'Register your account',
    active: true,
  },
  {
    num: '2',
    title: 'Set up your clinic profile',
    active: false,
  },
  {
    num: '3',
    title: 'Activate your workspace',
    active: false,
  },
];

const getRegisteredAccounts = () => {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    const accounts = Array.isArray(parsed) ? parsed : [];
    const hasDefaultDemo = accounts.some(
      (acc) => acc.email?.toLowerCase() === DEFAULT_DEMO_ACCOUNT.email.toLowerCase()
    );
    if (!hasDefaultDemo) {
      const seeded = [DEFAULT_DEMO_ACCOUNT, ...accounts];
      localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(seeded));
      return seeded;
    }
    return accounts;
  } catch {
    return [DEFAULT_DEMO_ACCOUNT];
  }
};

const Login = ({ initialMode = 'signup' }) => {
  const navigate = useNavigate();
  const [mode, setMode] = useState(initialMode);
  const [phone, setPhone] = useState('');
  const [hospitalName, setHospitalName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setFeedback({ type: '', text: '' });
  };

  const startSession = (account, authMode, destination = '/account') => {
    sessionStorage.setItem(
      SESSION_KEY,
      JSON.stringify({
        email: account.email,
        hospitalName: account.hospitalName,
        phone: account.phone || '',
        verified: account.verified !== false,
        subscriptionStatus: account.subscriptionStatus || 'Unsubscribed',
        mode: authMode,
        signedInAt: new Date().toISOString(),
      })
    );
    navigate(destination);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedHospital = hospitalName.trim();
    const trimmedPhone = phone.trim();

    if (mode === 'signup') {
      if (!/^\d{10}$/.test(trimmedPhone)) {
        setFeedback({ type: 'error', text: 'Please enter a valid 10-digit phone number.' });
        return;
      }
      if (trimmedHospital.length < 2) {
        setFeedback({ type: 'error', text: 'Please enter your hospital or clinic name.' });
        return;
      }
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFeedback({ type: 'error', text: 'Please enter a valid email address.' });
      return;
    }

    if (password.length < 6) {
      setFeedback({ type: 'error', text: 'Password must be at least 6 characters.' });
      return;
    }

    const accounts = getRegisteredAccounts();

    if (mode === 'login') {
      if (accounts.length === 0) {
        setFeedback({
          type: 'error',
          text: 'No hospital account registered yet. Click "Join Us" below to create your account first.',
        });
        return;
      }
      const matched = accounts.find(
        (acc) => acc.email.toLowerCase() === trimmedEmail && acc.password === password
      );
      if (!matched) {
        setFeedback({
          type: 'error',
          text: 'Invalid hospital email or password.',
        });
        return;
      }
      startSession(matched, 'strict-login', matched.verified === false ? '/verify' : '/account');
      return;
    }

    if (accounts.some((acc) => acc.email.toLowerCase() === trimmedEmail)) {
      setFeedback({
        type: 'error',
        text: 'This email is already registered. Please log in.',
      });
      return;
    }

    const newAccount = {
      hospitalName: trimmedHospital,
      email: trimmedEmail,
      phone: trimmedPhone,
      password,
      verified: false,
      subscriptionStatus: 'Unsubscribed',
    };
    localStorage.setItem(
      ACCOUNTS_KEY,
      JSON.stringify([...accounts, newAccount])
    );
    startSession(newAccount, 'signup', '/verify');
  };

  return (
    <div className="ref-auth-shell">
      <Motion.div
        initial={{ opacity: 0, y: 16, scale: 0.99 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className={`ref-auth-card ${mode === 'login' ? 'is-login' : ''}`}
      >
        {/* Left Visual Card */}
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

          <Motion.div
            key={mode}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="ref-auth-hero"
          >
            <span className="ref-auth-pill">
              {mode === 'signup' ? 'Join Us to Build' : 'Hospital Portal'}
            </span>
            <h2>{mode === 'signup' ? 'Start your Journey' : 'Welcome Back'}</h2>
            <p>
              {mode === 'signup'
                ? 'Follow these simple steps to set up your account.'
                : 'Sign in with your hospital email and password to continue.'}
            </p>

            <div className="ref-auth-steps">
              {PORTAL_STEPS.map((step) => (
                <div
                  key={step.num}
                  className={`ref-step-box ${step.active ? 'active' : ''}`}
                >
                  <span className="ref-step-circle">{step.num}</span>
                  <strong>{step.title}</strong>
                </div>
              ))}
            </div>
          </Motion.div>
        </div>

        {/* Right Form Panel */}
        <div className="ref-auth-form-pane">
          <Motion.div
            key={`form-${mode}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="ref-auth-form-inner"
          >
            <h1 className="ref-auth-title">
              {mode === 'signup' ? 'Join Us' : 'Log In'}
            </h1>

            <form onSubmit={handleSubmit} className="ref-auth-form" noValidate>
              {mode === 'signup' && (
                <>
                  <div className="ref-field">
                    <label htmlFor="ref-phone">Phone number</label>
                    <div className="ref-phone-input">
                      <span className="ref-phone-prefix">🇮🇳 +91</span>
                      <input
                        id="ref-phone"
                        type="tel"
                        inputMode="numeric"
                        maxLength={10}
                        placeholder="9876543210"
                        value={phone}
                        onChange={(e) => {
                          const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 10);
                          setPhone(digitsOnly);
                          if (feedback.text) setFeedback({ type: '', text: '' });
                        }}
                      />
                    </div>
                  </div>

                  <div className="ref-two-col">
                    <div className="ref-field">
                      <label htmlFor="ref-hospital">Hospital Name</label>
                      <input
                        id="ref-hospital"
                        type="text"
                        placeholder="Your Hospital Name"
                        value={hospitalName}
                        onChange={(e) => {
                          setHospitalName(e.target.value);
                          if (feedback.text) setFeedback({ type: '', text: '' });
                        }}
                      />
                    </div>
                    <div className="ref-field">
                      <label htmlFor="ref-email">Hospital Email</label>
                      <div className="ref-input-status">
                        <input
                          id="ref-email"
                          type="email"
                          placeholder="admin@clinic.com"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            if (feedback.text) setFeedback({ type: '', text: '' });
                          }}
                        />
                        {isEmailValid && <Check size={15} className="ref-valid-check" />}
                      </div>
                    </div>
                  </div>
                </>
              )}

              {mode === 'login' && (
                <div className="ref-field">
                  <label htmlFor="ref-login-email">Hospital Email</label>
                  <div className="ref-input-status">
                    <input
                      id="ref-login-email"
                      type="email"
                      placeholder="admin@yourhospital.com"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (feedback.text) setFeedback({ type: '', text: '' });
                      }}
                    />
                    {isEmailValid && <Check size={15} className="ref-valid-check" />}
                  </div>
                </div>
              )}

              <div className="ref-field">
                <label htmlFor="ref-password">Password</label>
                <div className="ref-input-status">
                  <input
                    id="ref-password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••••••"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (feedback.text) setFeedback({ type: '', text: '' });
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
              </div>

              {feedback.text && (
                <div className={`login-feedback ${feedback.type}`} role="alert">
                  {feedback.type === 'error' ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
                  <span>{feedback.text}</span>
                </div>
              )}

              <button type="submit" className="ref-continue-btn">
                {mode === 'signup' ? 'Continue' : 'Log In'}
              </button>
            </form>

            <div className="ref-switch-line">
              {mode === 'signup' ? (
                <>
                  <span>Already have an account?</span>
                  <button type="button" onClick={() => switchMode('login')}>
                    Log in
                  </button>
                </>
              ) : (
                <>
                  <span>Don&apos;t have an account?</span>
                  <button type="button" onClick={() => switchMode('signup')}>
                    Join Us
                  </button>
                </>
              )}
            </div>

            <p className="ref-legal-note">
              By signing up I confirm that I carefully read and agree to the CareNexxa{' '}
              <Link to="/#contact">Privacy Policy</Link> and{' '}
              <Link to="/#contact">Terms of Service</Link>.
            </p>
          </Motion.div>
        </div>
      </Motion.div>
    </div>
  );
};

export default Login;
