import React, { useState, useEffect } from 'react';
import { motion as Motion } from 'framer-motion';
import { Activity, ArrowLeft, ArrowRight, Building2, ShieldCheck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { DEFAULT_HOSPITAL, startDemoSession } from '../utils/demoStore';

const Signup = () => {
  const [hospitalName, setHospitalName] = useState(DEFAULT_HOSPITAL.name);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'Open Demo Hospital | CareNexxa';
    return () => {
      document.title = previousTitle;
    };
  }, []);

  const handleCreateDemo = (e) => {
    e.preventDefault();
    const trimmed = hospitalName.trim();
    if (!trimmed) {
      setError('Please enter a nonblank demo hospital name.');
      return;
    }
    setError('');
    startDemoSession({ hospitalName: trimmed, role: 'Hospital Admin' });
    navigate('/dashboard');
  };

  return (
    <div className="auth-shell">
      <div className="auth-topbar">
        <Link to="/" className="auth-back-link">
          <ArrowLeft size={16} />
          <span>Back to Home</span>
        </Link>
        <Link to="/" className="minimal-nav-brand">
          <Activity size={20} strokeWidth={2.25} className="teal-text" />
          <span>CareNexxa</span>
        </Link>
      </div>

      <Motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="auth-card"
      >
        <div className="auth-demo-pill">
          <ShieldCheck size={14} />
          <span>Demo Workspace Setup</span>
        </div>

        <h1 className="auth-title">Open a Demo Hospital</h1>
        <p className="auth-subtitle">
          Launch an isolated browser session to test patient registration, doctor scheduling, and printable INR billing.
        </p>

        <form onSubmit={handleCreateDemo} className="auth-form" noValidate>
          <div className="auth-field-group">
            <label htmlFor="demo-hospital-name" className="auth-label">
              Hospital Display Name
            </label>
            <div className="auth-input-wrap">
              <Building2 size={17} className="auth-input-icon" />
              <input
                id="demo-hospital-name"
                type="text"
                className="auth-input"
                placeholder="e.g. CareNexxa Demo Hospital"
                value={hospitalName}
                onChange={(e) => {
                  setHospitalName(e.target.value);
                  if (error) setError('');
                }}
              />
            </div>
            {error && <p className="auth-error">{error}</p>}
          </div>

          <button type="submit" className="auth-submit-btn">
            <span>Launch Demo Hospital</span>
            <ArrowRight size={17} />
          </button>
        </form>

        <p className="auth-note">
          No email or password is collected in demo mode. All data stays local to this browser session.
        </p>

        <div className="auth-footer-link">
          <span>Already have an active demo workspace?</span>
          <Link to="/login">Sign in to Demo</Link>
        </div>
      </Motion.div>
    </div>
  );
};

export default Signup;
