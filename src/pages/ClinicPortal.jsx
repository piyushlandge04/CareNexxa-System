import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  CheckCircle2,
  CreditCard,
  LogOut,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { supabase } from '../lib/supabaseClient';

const PLAN_NAMES = {
  trial: 'Free Trial · ₹0 / 3 months',
  essential: 'Essential · ₹999 / month',
};

const ClinicProfileForm = ({ claims, user, profile, initialName, initialPhone, initialPlan, refreshProfile, setFeedback }) => {
  const [hospitalName, setHospitalName] = useState(initialName);
  const [phone, setPhone] = useState(initialPhone);
  const [saving, setSaving] = useState(false);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (saving || !supabase || !claims?.sub) return;
    if (hospitalName.trim().length < 2) {
      setFeedback({ type: 'error', text: 'Clinic name must be at least 2 characters.' });
      return;
    }

    setSaving(true);
    try {
      const { error } = await supabase
        .from('clinic_profiles')
        .upsert({
          id: claims.sub,
          email: claims.email || user?.email || '',
          hospital_name: hospitalName.trim(),
          phone: phone.trim() || null,
          plan_id: initialPlan,
        })
        .eq('id', claims.sub);

      if (error) {
        setFeedback({ type: 'error', text: error.message });
        return;
      }

      await refreshProfile();
      setFeedback({ type: 'info', text: 'Clinic profile saved via Supabase RLS.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSaveProfile} className="portal-card portal-form">
      <div className="portal-card-head">
        <div>
          <h2>Clinic Profile Settings</h2>
          <p className="portal-muted">
            Reads and updates only your authenticated row in <code>public.clinic_profiles</code>.
          </p>
        </div>
        <span className="portal-badge active">{profile ? 'RLS Enforced' : 'Syncing Profile'}</span>
      </div>

      <div className="portal-two-col">
        <div className="portal-field">
          <label htmlFor="portal-clinic-name">Clinic / Hospital Name</label>
          <input
            id="portal-clinic-name"
            type="text"
            value={hospitalName}
            onChange={(e) => setHospitalName(e.target.value)}
          />
        </div>
        <div className="portal-field">
          <label htmlFor="portal-phone">Clinic Phone</label>
          <input
            id="portal-phone"
            type="tel"
            inputMode="numeric"
            maxLength={10}
            value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
          />
        </div>
      </div>

      <div className="portal-form-footer">
        <button type="submit" className="portal-btn-primary" disabled={saving}>
          {saving ? 'Saving...' : 'Save Clinic Profile'}
        </button>
      </div>
    </form>
  );
};

const ClinicPortal = () => {
  const navigate = useNavigate();
  const { claims, user, profile, refreshProfile, signOut } = useAuth();
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const initialName =
    profile?.hospital_name || user?.user_metadata?.hospital_name || 'CareNexxa Clinic';
  const initialPhone = profile?.phone || user?.user_metadata?.phone || '';
  const initialPlan = profile?.plan_id || user?.user_metadata?.plan_id || 'trial';

  useEffect(() => {
    document.title = 'CareNexxa — Protected Clinic Portal';
    return () => {
      document.title = 'CareNexxa — Modern Hospital Management';
    };
  }, []);

  const handleSignOut = async () => {
    await signOut();
    navigate('/login', { replace: true });
  };

  const displayEmail = claims?.email || user?.email || profile?.email || 'Authenticated User';

  return (
    <div className="portal-shell">
      <div className="portal-body" style={{ marginLeft: 0 }}>
        <header className="portal-header">
          <div className="portal-header-left">
            <Link to="/" className="portal-brand" style={{ textDecoration: 'none' }}>
              <img src="/logo.png" alt="CareNexxa logo" className="portal-logo" />
              <div className="portal-brand-text">
                <span>CareNexxa</span>
                <small>Protected Clinic Portal</small>
              </div>
            </Link>
          </div>

          <div className="portal-header-right">
            <Link to="/" className="portal-btn-outline" style={{ textDecoration: 'none' }}>
              <ArrowLeft size={15} />
              <span>Website</span>
            </Link>
            <button type="button" onClick={handleSignOut} className="portal-btn-danger">
              <LogOut size={15} />
              <span>Sign Out</span>
            </button>
          </div>
        </header>

        <main className="portal-content">
          <section className="portal-hero-bento">
            <div className="portal-hero-top">
              <div className="portal-hero-copy">
                <span className="portal-hero-badge">
                  <ShieldCheck size={13} style={{ marginRight: '4px', verticalAlign: '-2px' }} />
                  Supabase Auth Protected · Verified JWT
                </span>
                <h1>Welcome, {initialName}</h1>
                <p>
                  Signed in as <strong>{displayEmail}</strong>. Your clinic data is isolated with
                  PostgreSQL Row-Level Security.
                </p>
              </div>
            </div>

            <div className="portal-hero-kpis cols-3">
              <div className="portal-hero-kpi-card">
                <span className="portal-pastel-icon is-emerald">
                  <Building2 size={17} />
                </span>
                <div className="portal-hero-kpi-meta">
                  <span>Clinic Name</span>
                  <strong style={{ fontSize: '1.05rem' }}>{initialName}</strong>
                  <small>Owner ID: {String(claims?.sub || '').slice(0, 8)}…</small>
                </div>
              </div>

              <div className="portal-hero-kpi-card">
                <span className="portal-pastel-icon is-blue">
                  <CreditCard size={17} />
                </span>
                <div className="portal-hero-kpi-meta">
                  <span>Selected Plan</span>
                  <strong style={{ fontSize: '1.05rem' }}>
                    {PLAN_NAMES[initialPlan] || initialPlan}
                  </strong>
                  <small>{profile?.subscription_status || 'Active'}</small>
                </div>
              </div>

              <div className="portal-hero-kpi-card">
                <span className="portal-pastel-icon is-cyan">
                  <Phone size={17} />
                </span>
                <div className="portal-hero-kpi-meta">
                  <span>Contact Mobile</span>
                  <strong style={{ fontSize: '1.05rem' }}>
                    {initialPhone || 'Not added'}
                  </strong>
                  <small>Verified session active</small>
                </div>
              </div>
            </div>
          </section>

          {feedback.text && (
            <div className={`login-feedback ${feedback.type}`} role="alert">
              {feedback.type === 'error' ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
              <span>{feedback.text}</span>
            </div>
          )}

          <ClinicProfileForm
            key={`${profile?.id || 'init'}-${profile?.updated_at || '0'}`}
            claims={claims}
            user={user}
            profile={profile}
            initialName={initialName}
            initialPhone={initialPhone}
            initialPlan={initialPlan}
            refreshProfile={refreshProfile}
            setFeedback={setFeedback}
          />
        </main>
      </div>
    </div>
  );
};

export default ClinicPortal;
