import React, { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { motion as Motion } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  Check,
  ClipboardList,
  CreditCard,
  LogOut,
  Printer,
  ShieldCheck,
  Stethoscope,
  X,
} from 'lucide-react';

const SESSION_KEY = 'carenexxa_hospital_session';

const SUBSCRIPTION_PLANS = [
  {
    id: 'basic',
    name: 'Basic',
    price: '₹999',
    period: '/ month',
    desc: 'For single-doctor clinics getting started.',
    features: ['Up to 3 Doctors', '10 Staff accounts', 'Patient registry & appointments', 'Standard email support'],
  },
  {
    id: 'pro',
    name: 'Pro',
    price: '₹1,499',
    period: '/ month',
    desc: 'For growing clinics managing daily OPD and INR billing.',
    features: ['Up to 10 Doctors', '30 Staff accounts', 'Automated INR billing + A4 print', 'Priority WhatsApp & email'],
    recommended: true,
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 'Custom',
    period: '',
    desc: 'For multi-department hospitals with custom tenancy & SLA.',
    features: ['Custom Doctors', 'Custom Staff accounts', 'Role-based access control', 'Dedicated support + SLA'],
  },
];

const WORKSPACE_PORTALS = [
  {
    id: 'front-desk',
    icon: ClipboardList,
    badge: 'Reception',
    title: 'Front Desk',
    desc: 'Patient intake, walk-in registration, visit scheduling, and token queue.',
    cta: 'Open Front Desk',
    to: '/hospital/desk',
    accent: 'teal',
  },
  {
    id: 'doctor',
    icon: Stethoscope,
    badge: 'OPD',
    title: 'Doctor Login',
    desc: 'Assigned consultation slots, waiting list status, and visit completion.',
    cta: 'Doctor Access',
    to: '/hospital/doctor',
    accent: 'blue',
  },
  {
    id: 'admin',
    icon: ShieldCheck,
    badge: 'Management',
    title: 'Admin Login',
    desc: 'Hospital roster, staff role permissions, revenue totals, and audit logs.',
    cta: 'Admin Access',
    to: '/hospital/admin',
    accent: 'indigo',
  },
];

const getSession = () => {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const HospitalLanding = () => {
  const navigate = useNavigate();
  const [session, setSession] = useState(() => getSession());
  const [selectedPortal, setSelectedPortal] = useState(null);
  const [staffId, setStaffId] = useState('');
  const [portalNotice, setPortalNotice] = useState('');
  const [showPlansModal, setShowPlansModal] = useState(false);
  const [planNotice, setPlanNotice] = useState('');

  useEffect(() => {
    document.title = 'CareNexxa — Hospital Workspace';
    return () => {
      document.title = 'CareNexxa — Modern Hospital Management';
    };
  }, []);

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  const hospitalName = session.hospitalName || 'City Care Hospital';
  const activePlanId = session.planId || 'pro';
  const activePlan = SUBSCRIPTION_PLANS.find((p) => p.id === activePlanId) || SUBSCRIPTION_PLANS[1];

  const handleSelectPlan = (plan) => {
    const updatedSession = { ...session, planId: plan.id };
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(updatedSession));
    setSession(updatedSession);
    setPlanNotice(
      plan.id === 'enterprise'
        ? `Enterprise plan inquiry noted for ${hospitalName}. Contact work.piyushlandge@gmail.com for custom rollout.`
        : `Workspace subscription updated to ${plan.name} (${plan.price} ${plan.period}) for ${hospitalName}.`
    );
  };

  const handleSignOut = () => {
    sessionStorage.removeItem(SESSION_KEY);
    navigate('/login', { replace: true });
  };

  const handleOpenPortal = (portal) => {
    setSelectedPortal(portal);
    setStaffId('');
    setPortalNotice('');
  };

  const handlePortalSubmit = (e) => {
    e.preventDefault();
    if (!staffId.trim()) {
      setPortalNotice('Enter your staff ID or email to continue.');
      return;
    }
    setPortalNotice(
      `${selectedPortal.title} for ${hospitalName} is ready for pilot role provisioning (${staffId.trim()}).`
    );
  };

  return (
    <div className="hospital-landing-shell">
      <header className="hospital-topbar">
        <div className="container hospital-topbar-inner">
          <div className="hospital-brand-group">
            <Link to="/hospital" className="hospital-brand-link">
              <img src="/logo.png" alt="CareNexxa logo" className="hospital-brand-logo" />
              <div>
                <strong>{hospitalName}</strong>
                <span>{session.email}</span>
              </div>
            </Link>
            <span className="hospital-scope-pill">
              <Activity size={13} />
              Hospital Workspace
            </span>
          </div>

          <div className="hospital-topbar-actions">
            <button
              type="button"
              onClick={() => {
                setPlanNotice('');
                setShowPlansModal(true);
              }}
              className="hospital-outline-btn"
            >
              <CreditCard size={15} />
              <span>Plan: {activePlan.name}</span>
            </button>
            <Link to="/hospital/bill" className="hospital-outline-btn">
              <Printer size={15} />
              <span>A4 Print Bill</span>
            </Link>
            <button type="button" onClick={handleSignOut} className="hospital-signout-btn">
              <LogOut size={15} />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="container hospital-one-window">
        <Motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="hospital-hero-banner compact"
        >
          <div>
            <h1>Welcome to {hospitalName} Workspace</h1>
            <p>
              Signed in as {session.email}. Select a department portal below to continue.
            </p>
          </div>
          <div className="hospital-hero-ctas">
            <Link to="/hospital/bill" className="hospital-hero-primary">
              <Printer size={16} />
              <span>Preview A4 Bill</span>
            </Link>
            <button
              type="button"
              onClick={() => {
                setPlanNotice('');
                setShowPlansModal(true);
              }}
              className="hospital-hero-secondary"
            >
              <CreditCard size={16} />
              <span>Manage Plan</span>
            </button>
            <Link to="/" className="hospital-hero-secondary">
              <span>Main Site</span>
            </Link>
          </div>
        </Motion.section>

        <section className="hospital-portal-grid" aria-label="Hospital department portals">
          {WORKSPACE_PORTALS.map((portal) => {
            const Icon = portal.icon;
            return (
              <div key={portal.id} className="hospital-portal-card">
                <div className="hospital-portal-top">
                  <div className={`hospital-portal-icon ${portal.accent}`}>
                    <Icon size={20} />
                  </div>
                  <span className="hospital-portal-badge">{portal.badge}</span>
                </div>
                <div className="hospital-portal-body">
                  <h2>{portal.title}</h2>
                  <p>{portal.desc}</p>
                </div>
                {portal.to ? (
                  <Link to={portal.to} className="hospital-portal-btn">
                    <span>{portal.cta}</span>
                    <ArrowRight size={15} />
                  </Link>
                ) : (
                  <button
                    type="button"
                    className="hospital-portal-btn"
                    onClick={() => handleOpenPortal(portal)}
                  >
                    <span>{portal.cta}</span>
                    <ArrowRight size={15} />
                  </button>
                )}
              </div>
            );
          })}
        </section>
      </main>

      {selectedPortal && (
        <div
          className="hospital-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="portal-modal-title"
          onClick={() => setSelectedPortal(null)}
        >
          <div className="hospital-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="hospital-modal-head">
              <div>
                <span className="hospital-portal-badge">{selectedPortal.badge}</span>
                <h2 id="portal-modal-title">{selectedPortal.title}</h2>
              </div>
              <button
                type="button"
                className="hospital-modal-close"
                onClick={() => setSelectedPortal(null)}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>
            <p className="hospital-panel-sub">
              {hospitalName} · Enter your assigned staff ID or email for {selectedPortal.title}.
            </p>
            <form onSubmit={handlePortalSubmit} className="split-login-form">
              <div className="split-field">
                <label htmlFor="portal-staff-id">Staff ID / Email</label>
                <input
                  id="portal-staff-id"
                  type="text"
                  placeholder={`e.g. ${session.email}`}
                  value={staffId}
                  onChange={(e) => {
                    setStaffId(e.target.value);
                    if (portalNotice) setPortalNotice('');
                  }}
                />
              </div>
              {portalNotice && (
                <div className="login-feedback info" role="status">
                  <span>{portalNotice}</span>
                </div>
              )}
              <button type="submit" className="split-submit-btn">
                <span>Continue to {selectedPortal.title}</span>
                <ArrowRight size={16} />
              </button>
            </form>
          </div>
        </div>
      )}

      {showPlansModal && (
        <div
          className="hospital-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="plans-modal-title"
          onClick={() => setShowPlansModal(false)}
        >
          <div className="hospital-plans-modal" onClick={(e) => e.stopPropagation()}>
            <div className="hospital-modal-head">
              <div>
                <span className="hospital-portal-badge">Workspace Subscription</span>
                <h2 id="plans-modal-title">Manage Subscription Plans</h2>
                <p className="hospital-panel-sub">
                  {hospitalName} · Current tier: <strong>{activePlan.name}</strong> ({activePlan.price} {activePlan.period})
                </p>
              </div>
              <button
                type="button"
                className="hospital-modal-close"
                onClick={() => setShowPlansModal(false)}
                aria-label="Close subscription modal"
              >
                <X size={18} />
              </button>
            </div>

            {planNotice && (
              <div className="login-feedback info" role="status">
                <span>{planNotice}</span>
              </div>
            )}

            <div className="hospital-sub-grid">
              {SUBSCRIPTION_PLANS.map((plan) => {
                const isCurrent = plan.id === activePlanId;
                return (
                  <div
                    key={plan.id}
                    className={`hospital-sub-card ${isCurrent ? 'current' : ''}`}
                  >
                    <div className="hospital-sub-head">
                      <h3>{plan.name}</h3>
                      {isCurrent && <span className="hospital-sub-active">Active</span>}
                    </div>
                    <div className="hospital-sub-price">
                      <strong>{plan.price}</strong>
                      {plan.period && <span>{plan.period}</span>}
                    </div>
                    <p className="hospital-panel-sub">{plan.desc}</p>
                    <ul className="hospital-sub-list">
                      {plan.features.map((feat) => (
                        <li key={feat}>
                          <Check size={14} />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                    <button
                      type="button"
                      disabled={isCurrent}
                      onClick={() => handleSelectPlan(plan)}
                      className={`hospital-sub-btn ${isCurrent ? 'active' : ''}`}
                    >
                      {isCurrent
                        ? 'Current Plan'
                        : plan.id === 'enterprise'
                        ? 'Request Custom Plan'
                        : `Switch to ${plan.name}`}
                    </button>
                  </div>
                );
              })}
            </div>

            <p className="hospital-sub-footnote">
              SaaS subscription tiers apply to your hospital workspace only and do not calculate patient bills.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default HospitalLanding;
