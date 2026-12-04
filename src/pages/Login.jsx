import React, { useState } from 'react';
import { motion as Motion } from 'framer-motion';
import { Activity, ArrowLeft, ArrowRight, ShieldCheck, UserCheck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { loadDemoState, startDemoSession } from '../utils/demoStore';

const DEMO_ROLES = [
  { id: 'Front Desk Staff', desc: 'Register patients, schedule visits, issue INR invoices' },
  { id: 'Doctor', desc: 'Review assigned visits and daily schedule' },
  { id: 'Hospital Admin', desc: 'Inspect hospital totals and workspace settings' },
];

const Login = () => {
  const navigate = useNavigate();
  const currentHospital = loadDemoState().hospital.name;
  const [selectedRole, setSelectedRole] = useState('Front Desk Staff');

  const handleEnterDemo = (e) => {
    e.preventDefault();
    startDemoSession({ hospitalName: currentHospital, role: selectedRole });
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
          <span>Interactive Browser Demo</span>
        </div>

        <h1 className="auth-title">Sign in to Demo Portal</h1>
        <p className="auth-subtitle">
          Explore <strong>{currentHospital}</strong> using fictional session records—no password or personal credentials needed.
        </p>

        <form onSubmit={handleEnterDemo} className="auth-form">
          <div className="auth-field-group">
            <label className="auth-label">Select Demo Role</label>
            <div className="auth-role-list">
              {DEMO_ROLES.map((role) => {
                const isSelected = selectedRole === role.id;
                return (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => setSelectedRole(role.id)}
                    className={`auth-role-option ${isSelected ? 'selected' : ''}`}
                  >
                    <div className="auth-role-row">
                      <span className="auth-role-name">
                        <UserCheck size={15} />
                        {role.id}
                      </span>
                      <span className={`auth-radio ${isSelected ? 'checked' : ''}`} />
                    </div>
                    <span className="auth-role-desc">{role.desc}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <button type="submit" className="auth-submit-btn">
            <span>Enter Demo Workspace</span>
            <ArrowRight size={17} />
          </button>
        </form>

        <p className="auth-note">
          Google SSO and password recovery are disabled in demo mode and enabled per hospital during pilot deployment.
        </p>

        <div className="auth-footer-link">
          <span>Want to name a new demo hospital?</span>
          <Link to="/signup">Create Demo Workspace</Link>
        </div>
      </Motion.div>
    </div>
  );
};

export default Login;
