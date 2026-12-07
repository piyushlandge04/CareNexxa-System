import React, { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { motion as Motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  CreditCard,
  LogOut,
  Plus,
  ShieldCheck,
  Stethoscope,
  Trash2,
} from 'lucide-react';

import {
  appendAuditLog,
  loadTenantData,
  rupeesToPaise,
  saveTenantData,
} from '../store/clinicStore';

const SESSION_KEY = 'carenexxa_hospital_session';

const PLANS = [
  {
    id: 'essential',
    name: 'Essential',
    price: '₹999',
    period: '/ month',
    modeLabel: 'Single-Doctor OPD Dashboard (Owner Doctor)',
    features: ['1 Owner Doctor', '0 Front desk accounts', 'Patient registry, Rx & billing', 'A4 & A5 print'],
  },
  {
    id: 'pro',
    name: 'Professional',
    price: '₹1,499',
    period: '/ month',
    modeLabel: 'Full Role-Based Dashboards (Front Desk, Doctor, Owner)',
    features: ['Up to 2 Doctors', '1 Front desk seat', 'Automated INR billing + A5/A4 print', 'Inventory & advanced analytics'],
    recommended: true,
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 'Custom',
    period: '',
    modeLabel: 'Multi-Department Role-Based Dashboards',
    features: ['Custom Doctors', 'Custom Staff accounts', 'Role-based access control', 'Dedicated support + SLA'],
  },
];

const STEPS = [
  { num: 1, label: 'Register Hospital', icon: Building2 },
  { num: 2, label: 'Select Plan', icon: CreditCard },
  { num: 3, label: 'Verify Access', icon: ShieldCheck },
  { num: 4, label: 'Doctors & Fees', icon: Stethoscope },
];

const getSession = () => {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const HospitalOnboarding = () => {
  const navigate = useNavigate();
  const [session] = useState(() => getSession());
  const [step, setStep] = useState(1);
  const [error, setError] = useState('');

  const [hospitalInfo, setHospitalInfo] = useState(() => ({
    name: session?.hospitalName || '',
    address: '',
    phone: '',
  }));

  const [selectedPlan, setSelectedPlan] = useState(session?.planId || 'pro');
  const [verifiedPilot, setVerifiedPilot] = useState(true);

  const [doctors, setDoctors] = useState([
    {
      id: 'DOC-01',
      name: '',
      dept: 'General Medicine',
      fee: '500',
      start: '09:00',
      end: '17:00',
    },
  ]);

  useEffect(() => {
    document.title = 'CareNexxa — Hospital Onboarding';
    return () => {
      document.title = 'CareNexxa — Modern Hospital Management';
    };
  }, []);

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  const handleSignOut = () => {
    sessionStorage.removeItem(SESSION_KEY);
    navigate('/login', { replace: true });
  };

  const handleNext = () => {
    setError('');
    if (step === 1) {
      if (hospitalInfo.name.trim().length < 2) {
        setError('Please enter your hospital or clinic name.');
        return;
      }
      if (hospitalInfo.address.trim().length < 4) {
        setError('Please enter your hospital city or street address.');
        return;
      }
      if (!/^\d{10}$/.test(hospitalInfo.phone.trim())) {
        setError('Please enter a valid 10-digit hospital contact number.');
        return;
      }
    }

    if (step === 3 && !verifiedPilot) {
      setError('Please confirm pilot workspace activation to continue.');
      return;
    }

    setStep((prev) => Math.min(4, prev + 1));
  };

  const handleAddDoctor = () => {
    setDoctors((prev) => [
      ...prev,
      {
        id: `DOC-0${prev.length + 1}`,
        name: '',
        dept: 'General Medicine',
        fee: '500',
        start: '09:00',
        end: '17:00',
      },
    ]);
  };

  const handleUpdateDoctor = (index, field, value) => {
    setDoctors((prev) =>
      prev.map((doc, idx) => (idx === index ? { ...doc, [field]: value } : doc))
    );
  };

  const handleRemoveDoctor = (index) => {
    if (doctors.length === 1) return;
    setDoctors((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleActivate = (e) => {
    e.preventDefault();
    setError('');

    const invalidDoc = doctors.some((d) => {
      const feeNum = Number(d.fee);
      return (
        !d.name.trim() ||
        !d.dept.trim() ||
        Number.isNaN(feeNum) ||
        feeNum < 0 ||
        d.end <= d.start
      );
    });

    if (invalidDoc) {
      setError('Each doctor needs a name, department, nonnegative ₹ fee, and end time after start time.');
      return;
    }

    const updatedSession = {
      ...session,
      hospitalName: hospitalInfo.name.trim(),
      address: hospitalInfo.address.trim(),
      phone: hospitalInfo.phone.trim(),
      planId: selectedPlan,
      onboarded: true,
      doctors: doctors.map((d) => ({
        ...d,
        name: d.name.trim(),
        dept: d.dept.trim(),
        fee: Number(d.fee),
      })),
    };

    sessionStorage.setItem(SESSION_KEY, JSON.stringify(updatedSession));
    const tenant = loadTenantData(updatedSession);
    if (tenant) {
      const updatedTenant = appendAuditLog(
        {
          ...tenant,
          setupComplete: true,
          settings: {
            ...tenant.settings,
            clinicName: updatedSession.hospitalName,
            address: updatedSession.address,
            phone: updatedSession.phone,
          },
          doctors: updatedSession.doctors.map((d, i) => ({
            id: d.id || `DOC-0${i + 1}`,
            name: d.name,
            qualification: 'MBBS',
            dept: d.dept || 'General Medicine',
            regNo: '',
            feePaise: rupeesToPaise(d.fee),
            followUpFeePaise: 30000,
            start: d.start,
            end: d.end,
            active: true,
          })),
        },
        updatedSession.email,
        'WORKSPACE_SETUP_COMPLETED',
        `Configured ${updatedSession.hospitalName}`
      );
      saveTenantData(tenant.tenantId, updatedTenant);
    }
    navigate('/workspace/dashboard', { replace: true });
  };

  const activePlanObj = PLANS.find((p) => p.id === selectedPlan) || PLANS[1];

  return (
    <div className="hospital-landing-shell">
      <header className="hospital-topbar">
        <div className="container hospital-topbar-inner">
          <Link to="/hospital" className="hospital-brand-link">
            <img src="/logo.png" alt="CareNexxa logo" className="hospital-brand-logo" />
            <div>
              <strong>CareNexxa Onboarding</strong>
              <span>{session.email}</span>
            </div>
          </Link>

          <button type="button" onClick={handleSignOut} className="hospital-signout-btn">
            <LogOut size={15} />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      <main className="container onboarding-main">
        <div className="onboarding-stepper" aria-label="Onboarding steps">
          {STEPS.map((s) => {
            const Icon = s.icon;
            const isDone = step > s.num;
            const isActive = step === s.num;
            return (
              <div
                key={s.num}
                className={`onboarding-step-item ${isActive ? 'active' : ''} ${isDone ? 'done' : ''}`}
              >
                <span className="onboarding-step-circle">
                  {isDone ? <Check size={15} /> : <Icon size={15} />}
                </span>
                <span>{s.label}</span>
              </div>
            );
          })}
        </div>

        <Motion.div
          key={step}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="onboarding-card"
        >
          {/* STEP 1: REGISTER HOSPITAL */}
          {step === 1 && (
            <div>
              <h1>Register Your Hospital</h1>
              <p className="hospital-panel-sub">
                Set up your isolated hospital workspace profile.
              </p>

              <div className="hospital-form-grid" style={{ marginTop: '1.25rem' }}>
                <div className="split-field">
                  <label htmlFor="onb-name">Hospital / Clinic Name</label>
                  <input
                    id="onb-name"
                    type="text"
                    placeholder="e.g. Your Hospital Name"
                    value={hospitalInfo.name}
                    onChange={(e) =>
                      setHospitalInfo((prev) => ({ ...prev, name: e.target.value }))
                    }
                  />
                </div>
                <div className="split-field">
                  <label htmlFor="onb-address">Hospital Address</label>
                  <input
                    id="onb-address"
                    type="text"
                    placeholder="e.g. Kharadi, Pune, Maharashtra"
                    value={hospitalInfo.address}
                    onChange={(e) =>
                      setHospitalInfo((prev) => ({ ...prev, address: e.target.value }))
                    }
                  />
                </div>
                <div className="split-field">
                  <label htmlFor="onb-phone">Front Desk Phone (10 digits)</label>
                  <input
                    id="onb-phone"
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    placeholder="9876543210"
                    value={hospitalInfo.phone}
                    onChange={(e) => {
                      const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 10);
                      setHospitalInfo((prev) => ({ ...prev, phone: digitsOnly }));
                    }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: SELECT SUBSCRIPTION */}
          {step === 2 && (
            <div>
              <h1>Select Subscription Plan</h1>
              <p className="hospital-panel-sub">
                Choose the operating tier for {hospitalInfo.name || 'your hospital'}.
              </p>

              <div className="hospital-sub-grid" style={{ marginTop: '1.25rem' }}>
                {PLANS.map((plan) => {
                  const isCurrent = selectedPlan === plan.id;
                  return (
                    <button
                      key={plan.id}
                      type="button"
                      onClick={() => setSelectedPlan(plan.id)}
                      className={`hospital-sub-card onboarding-plan-pick ${isCurrent ? 'current' : ''}`}
                    >
                      <div className="hospital-sub-head">
                        <h3>{plan.name}</h3>
                        {isCurrent && <span className="hospital-sub-active">Selected</span>}
                      </div>
                      <div className="hospital-sub-price">
                        <strong>{plan.price}</strong>
                        {plan.period && <span>{plan.period}</span>}
                      </div>
                      <p className="hospital-panel-sub">{plan.modeLabel}</p>
                      <ul className="hospital-sub-list">
                        {plan.features.map((f) => (
                          <li key={f}>
                            <Check size={14} />
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 3: VERIFY ACCESS */}
          {step === 3 && (
            <div>
              <h1>Verify Subscription &amp; Activate</h1>
              <p className="hospital-panel-sub">
                Confirm your pilot workspace tier before configuring doctors and fees.
              </p>

              <div className="onboarding-verify-box">
                <div>
                  <span className="hospital-id-badge">Selected Tier</span>
                  <h2>
                    {activePlanObj.name} · {activePlanObj.price} {activePlanObj.period}
                  </h2>
                  <p className="hospital-panel-sub">
                    Operating Mode: <strong>{activePlanObj.modeLabel}</strong>
                  </p>
                </div>
                <div className="login-feedback info">
                  <CheckCircle2 size={16} />
                  <span>
                    Pilot onboarding mode: no card or live payment is collected here.
                  </span>
                </div>
                <label className="onboarding-checkbox">
                  <input
                    type="checkbox"
                    checked={verifiedPilot}
                    onChange={(e) => setVerifiedPilot(e.target.checked)}
                  />
                  <span>
                    Confirm activation of <strong>{hospitalInfo.name}</strong> workspace ({session.email})
                  </span>
                </label>
              </div>
            </div>
          )}

          {/* STEP 4: CONFIGURE DOCTORS, FEES & WORKING HOURS */}
          {step === 4 && (
            <form id="onboarding-final-form" onSubmit={handleActivate}>
              <div className="hospital-list-header">
                <div>
                  <h1>Doctors, Fees (₹) &amp; IST Hours</h1>
                  <p className="hospital-panel-sub">
                    Configure consultation fees and working hours (Asia/Kolkata).
                  </p>
                </div>
                <button
                  type="button"
                  className="hospital-mini-btn"
                  onClick={handleAddDoctor}
                >
                  <Plus size={14} />
                  <span>Add Doctor</span>
                </button>
              </div>

              <div className="onboarding-doc-list">
                {doctors.map((doc, idx) => (
                  <div key={doc.id} className="onboarding-doc-row">
                    <div className="split-field">
                      <label>Doctor Name</label>
                      <input
                        type="text"
                        placeholder="Dr. Name"
                        value={doc.name}
                        onChange={(e) => handleUpdateDoctor(idx, 'name', e.target.value)}
                      />
                    </div>
                    <div className="split-field">
                      <label>Department</label>
                      <input
                        type="text"
                        placeholder="Cardiology"
                        value={doc.dept}
                        onChange={(e) => handleUpdateDoctor(idx, 'dept', e.target.value)}
                      />
                    </div>
                    <div className="split-field">
                      <label>OPD Fee (₹)</label>
                      <input
                        type="number"
                        min="0"
                        value={doc.fee}
                        onChange={(e) => handleUpdateDoctor(idx, 'fee', e.target.value)}
                      />
                    </div>
                    <div className="split-field">
                      <label>Start (IST)</label>
                      <input
                        type="time"
                        value={doc.start}
                        onChange={(e) => handleUpdateDoctor(idx, 'start', e.target.value)}
                      />
                    </div>
                    <div className="split-field">
                      <label>End (IST)</label>
                      <input
                        type="time"
                        value={doc.end}
                        onChange={(e) => handleUpdateDoctor(idx, 'end', e.target.value)}
                      />
                    </div>
                    <button
                      type="button"
                      className="hospital-icon-del"
                      onClick={() => handleRemoveDoctor(idx)}
                      aria-label="Remove doctor"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </form>
          )}

          {error && (
            <div className="login-feedback error" role="alert" style={{ marginTop: '1rem' }}>
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          <div className="onboarding-actions">
            {step > 1 ? (
              <button
                type="button"
                className="hospital-outline-btn"
                onClick={() => {
                  setError('');
                  setStep((prev) => prev - 1);
                }}
              >
                <ArrowLeft size={15} />
                <span>Back</span>
              </button>
            ) : (
              <span />
            )}

            {step < 4 ? (
              <button type="button" className="split-submit-btn onboarding-next-btn" onClick={handleNext}>
                <span>Continue</span>
                <ArrowRight size={16} />
              </button>
            ) : (
              <button
                type="submit"
                form="onboarding-final-form"
                className="split-submit-btn onboarding-next-btn"
              >
                <span>Activate Hospital Workspace</span>
                <ArrowRight size={16} />
              </button>
            )}
          </div>
        </Motion.div>
      </main>
    </div>
  );
};

export default HospitalOnboarding;
