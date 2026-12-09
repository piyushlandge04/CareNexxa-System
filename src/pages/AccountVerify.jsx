import React, { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, MailCheck, ShieldCheck } from 'lucide-react';
import { markAccountVerifiedInTable, verifySupabaseOtp } from '../lib/supabaseSync';
import {
  ACCOUNTS_KEY,
  appendAuditLog,
  getSession,
  loadTenantData,
  saveSession,
  saveTenantData,
} from '../store/clinicStore';

const AccountVerify = () => {
  const navigate = useNavigate();
  const [session] = useState(() => getSession());
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    document.title = 'CareNexxa — Verify Account';
    return () => {
      document.title = 'CareNexxa — Modern Hospital Management';
    };
  }, []);

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  if (session.verified) {
    return <Navigate to="/account" replace />;
  }

  const handleVerify = async (e) => {
    e.preventDefault();
    if (verifying) return;
    if (!/^\d{4,6}$/.test(code.trim())) {
      setError('Enter the 6-digit verification code from your email.');
      return;
    }

    setVerifying(true);
    try {
      if (session.supabasePendingOtp) {
        const res = await verifySupabaseOtp({
          email: session.email,
          token: code.trim(),
        });
        if (res.error) {
          setError(res.error.message || 'Invalid verification code.');
          return;
        }
      }

      await markAccountVerifiedInTable(session.email);

      const updatedSession = {
        ...session,
        verified: true,
        supabasePendingOtp: false,
      };
      saveSession(updatedSession);

      try {
        const raw = localStorage.getItem(ACCOUNTS_KEY);
        const accounts = raw ? JSON.parse(raw) : [];
        const nextAccounts = accounts.map((a) =>
          a.email.toLowerCase() === session.email.toLowerCase()
            ? { ...a, verified: true, supabasePendingOtp: false }
            : a
        );
        localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(nextAccounts));
      } catch {
        // ignore storage update issue
      }

      const tenant = loadTenantData(updatedSession);
      if (tenant) {
        saveTenantData(
          tenant.tenantId,
          appendAuditLog(tenant, session.email, 'ACCOUNT_VERIFIED', 'Email/mobile verified')
        );
      }

      navigate('/account', { replace: true });
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="ref-auth-shell">
      <div className="portal-verify-card">
        <div className="portal-verify-head">
          <img src="/logo.png" alt="CareNexxa logo" className="portal-verify-logo" />
          <div>
            <strong>CareNexxa</strong>
            <span>Free Account Verification</span>
          </div>
        </div>

        <div className="portal-verify-icon">
          <MailCheck size={24} />
        </div>

        <h1>Verify Your Clinic Account</h1>
        <p className="portal-muted">
          Confirm <strong>{session.email}</strong>
          {session.phone ? ` (+91 ${session.phone})` : ''} to access your free Customer Account Portal.
        </p>

        <form onSubmit={handleVerify} className="portal-form">
          <div className="portal-field">
            <label htmlFor="verify-code">Verification Code</label>
            <input
              id="verify-code"
              type="text"
              inputMode="numeric"
              maxLength={6}
              placeholder="Enter 6-digit code (e.g. 123456)"
              value={code}
              onChange={(e) => {
                setCode(e.target.value.replace(/\D/g, '').slice(0, 6));
                if (error) setError('');
              }}
            />
          </div>

          {error && <div className="portal-alert error">{error}</div>}

          <button
            type="submit"
            className="portal-btn-primary"
            style={{ width: '100%' }}
            disabled={verifying}
          >
            <ShieldCheck size={16} />
            <span>{verifying ? 'Verifying...' : 'Verify & Open Customer Portal'}</span>
            <ArrowRight size={15} />
          </button>
        </form>

        <div className="portal-verify-note">
          <CheckCircle2 size={14} />
          <span>Registration is free. No subscription payment is required yet.</span>
        </div>

        <div style={{ textAlign: 'center', marginTop: '0.75rem' }}>
          <Link to="/login" className="portal-link-muted">
            Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AccountVerify;
