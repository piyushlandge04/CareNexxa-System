import React, { useEffect, useMemo, useState } from 'react';
import {
  Link,
  NavLink,
  Navigate,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Bell,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  CreditCard,
  Download,
  HelpCircle,
  IndianRupee,
  LayoutDashboard,
  LifeBuoy,
  Lock,
  LogOut,
  Menu,
  Receipt,
  Settings,
  ShieldCheck,
  Stethoscope,
  TrendingUp,
  Unlock,
  Upload,
  User,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import SubscriptionConfirmModal from '../components/SubscriptionConfirmModal';
import {
  hydrateClinicFromSupabase,
  subscribeCloudSyncStatus,
  updateAccountPasswordInTable,
} from '../lib/supabaseSync';
import {
  ACCOUNTS_KEY,
  PLAN_CATALOG,
  SESSION_KEY,
  appendAuditLog,
  cacheTenantFromCloud,
  clearSession,
  computeInvoiceTotals,
  formatINRFromPaise,
  getSession,
  loadTenantData,
  saveSession,
  saveTenantData,
} from '../store/clinicStore';

const ESSENTIAL_FEATURES = [
  'Front Desk & Doctor login in one',
  'One clinic workspace',
  'Patient management',
  'Appointment & token queue',
  'OPD consultations',
  'Manual prescription generation',
  'Medical records',
  'Billing and payments',
  'A5 / A4 printing',
  'Expenses',
  'Revenue analytics',
];

const PORTAL_FAQS = [
  {
    q: 'Is CareNexxa registration free?',
    a: 'Yes. Creating your clinic account and accessing the Customer Account Portal is free. A subscription is only required to launch the operational Clinic Management Workspace.',
  },
  {
    q: 'What happens to patient records if my subscription expires?',
    a: 'All existing patient, consultation, and billing records are preserved safely. Renewing your Essential plan restores workspace access without creating a duplicate clinic.',
  },
  {
    q: 'How many users are included in CareNexxa Essential?',
    a: 'CareNexxa Essential (₹999/month) includes 1 clinic workspace and 1 owner doctor account.',
  },
];

const NAV_LINKS = [
  { to: '/account', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/account/profile', label: 'Profile & Clinic', icon: User },
  { to: '/account/subscription', label: 'Subscription', icon: CreditCard },
  { to: '/account/payments', label: 'Payment History', icon: Receipt },
  { to: '/account/settings', label: 'Settings', icon: Settings },
  { to: '/account/support', label: 'Help & Support', icon: LifeBuoy },
];

const HospitalLanding = ({ section: propSection }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [session, setSession] = useState(() => getSession());
  const [data, setData] = useState(() => (session ? loadTenantData(session) : null));

  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  // Derive active section from prop or URL pathname
  const pathPart = location.pathname.replace(/^\/account\/?/, '').split('/')[0];
  const activeSection = propSection || (pathPart || 'overview');

  const [ownerForm, setOwnerForm] = useState(() => ({
    ownerName: session?.ownerName || session?.hospitalName || '',
    email: session?.email || '',
    phone: session?.phone || data?.settings?.phone || '',
  }));

  const [clinicForm, setClinicForm] = useState(() => ({
    clinicName: data?.settings?.clinicName || session?.hospitalName || '',
    address: data?.settings?.address || '',
    phone: data?.settings?.phone || '',
    email: data?.settings?.email || session?.email || '',
    regNo: data?.settings?.regNo || '',
    logoUrl: data?.settings?.logoUrl || '/logo.png',
  }));

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [notifPrefs, setNotifPrefs] = useState(() => ({
    renewalReminders: data?.notifications?.renewalReminders ?? true,
    securityAlerts: data?.notifications?.securityAlerts ?? true,
    supportUpdates: data?.notifications?.supportUpdates ?? true,
  }));

  const [supportForm, setSupportForm] = useState({ subject: '', message: '' });
  const [cloudStatus, setCloudStatus] = useState({ status: 'idle', message: '' });
  const [confirmedReceipt, setConfirmedReceipt] = useState(null);

  useEffect(() => {
    document.title = 'CareNexxa — Customer Account Portal';
    return () => {
      document.title = 'CareNexxa — Modern Hospital Management';
    };
  }, []);

  useEffect(() => subscribeCloudSyncStatus(setCloudStatus), []);

  useEffect(() => {
    let active = true;
    const tenantId = data?.tenantId;
    if (!tenantId) return undefined;
    hydrateClinicFromSupabase(tenantId, data).then((merged) => {
      if (!active || !merged) return;
      cacheTenantFromCloud(merged.tenantId, merged);
      setData(merged);
    });
    return () => {
      active = false;
    };
    // Hydrate once on mount / tenant change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data?.tenantId]);

  const clinicAnalytics = useMemo(() => {
    if (!data) {
      return {
        invoicedPaise: 0,
        collectedPaise: 0,
        outstandingPaise: 0,
        expensesPaise: 0,
        netSurplusPaise: 0,
        unpaidCount: 0,
        collectionRate: 0,
        completedVisits: 0,
        byMethod: { UPI: 0, Cash: 0, Card: 0, 'Bank Transfer': 0 },
        chartData: [],
      };
    }

    let invoicedPaise = 0;
    let collectedPaise = 0;
    let outstandingPaise = 0;
    let unpaidCount = 0;

    (data.invoices || []).forEach((inv) => {
      const totals = computeInvoiceTotals(inv);
      invoicedPaise += totals.finalPaise;
      collectedPaise += totals.paidPaise;
      outstandingPaise += totals.duePaise;
      if (totals.duePaise > 0 && inv.lifecycle !== 'Voided') unpaidCount += 1;
    });

    const expensesPaise = (data.expenses || []).reduce(
      (sum, e) => sum + Number(e.amountPaise || 0),
      0
    );
    const netSurplusPaise = collectedPaise - expensesPaise;
    const collectionRate =
      invoicedPaise > 0 ? Math.round((collectedPaise / invoicedPaise) * 100) : 0;

    const completedVisits = (data.visits || []).filter(
      (v) => v.status === 'COMPLETED' || v.status === 'CONSULTED'
    ).length;

    const byMethod = { UPI: 0, Cash: 0, Card: 0, 'Bank Transfer': 0 };
    (data.payments || []).forEach((p) => {
      byMethod[p.method] = (byMethod[p.method] || 0) + Number(p.amountPaise || 0);
    });

    const chartData = [
      { name: 'Invoiced', amount: invoicedPaise / 100 },
      { name: 'Collected', amount: collectedPaise / 100 },
      { name: 'Pending', amount: outstandingPaise / 100 },
      { name: 'Expenses', amount: expensesPaise / 100 },
      { name: 'Net Surplus', amount: Math.max(0, netSurplusPaise / 100) },
    ];

    return {
      invoicedPaise,
      collectedPaise,
      outstandingPaise,
      expensesPaise,
      netSurplusPaise,
      unpaidCount,
      collectionRate,
      completedVisits,
      byMethod,
      chartData,
    };
  }, [data]);

  if (!session || !data) {
    return <Navigate to="/login" replace />;
  }

  const clinicName = data.settings.clinicName || session.hospitalName || 'Your Clinic';
  const subStatus = data.subscription?.status || 'Unsubscribed'; // 'Unsubscribed' | 'Payment Pending' | 'Active' | 'Expired'
  const isActiveSub = subStatus === 'Active';
  const payments = data.subscription?.payments || [];
  const essentialPlan = PLAN_CATALOG.essential;

  const persistTenant = (nextData) => {
    setData(nextData);
    saveTenantData(data.tenantId, nextData);
  };

  const handleSignOut = () => {
    clearSession();
    navigate('/login', { replace: true });
  };

  const handleLaunchWorkspace = () => {
    if (!isActiveSub) return;
    navigate('/workspace/dashboard');
  };

  const handleStartSubscription = () => {
    const today = new Date().toISOString().slice(0, 10);
    const pendingPay = {
      id: `SUB-PAY-${String(payments.length + 1).padStart(3, '0')}`,
      date: today,
      planId: 'essential',
      amountPaise: essentialPlan.pricePaise,
      method: 'UPI / Online',
      status: 'Pending',
    };
    const nextData = appendAuditLog(
      {
        ...data,
        subscription: {
          ...data.subscription,
          planId: 'essential',
          status: 'Payment Pending',
          payments: [pendingPay, ...payments],
        },
      },
      session.email,
      'SUBSCRIPTION_PAYMENT_INITIATED',
      'Essential ₹999/month awaiting verification'
    );
    persistTenant(nextData);
    setFeedback({
      type: 'info',
      text: 'Payment initiated (Payment Pending). Complete verification below to activate your workspace.',
    });
  };

  const handleVerifyPayment = () => {
    const today = new Date().toISOString().slice(0, 10);
    const renewalDateObj = new Date();
    renewalDateObj.setDate(renewalDateObj.getDate() + 30);
    const renewal = renewalDateObj.toISOString().slice(0, 10);

    let updatedPayments = payments;
    if (payments.length > 0 && payments[0].status === 'Pending') {
      updatedPayments = payments.map((p, idx) =>
        idx === 0 ? { ...p, status: 'Verified', date: today } : p
      );
    } else {
      updatedPayments = [
        {
          id: `SUB-PAY-${String(payments.length + 1).padStart(3, '0')}`,
          date: today,
          planId: 'essential',
          amountPaise: essentialPlan.pricePaise,
          method: 'UPI / Verified',
          status: 'Verified',
        },
        ...payments,
      ];
    }

    const nextSession = { ...session, planId: 'essential', subscriptionStatus: 'Active' };
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(nextSession));
    setSession(nextSession);

    const nextData = appendAuditLog(
      {
        ...data,
        subscription: {
          planId: 'essential',
          status: 'Active',
          startDate: data.subscription?.startDate || today,
          renewalDate: renewal,
          payments: updatedPayments,
        },
      },
      session.email,
      'SUBSCRIPTION_ACTIVATED',
      `Essential plan verified until ${renewal}`
    );
    persistTenant(nextData);
    setFeedback({
      type: 'success',
      text: `CareNexxa Essential is now Active until ${renewal}. You can now launch your clinic workspace.`,
    });

    const verifiedPayment = updatedPayments[0];
    const phoneDigits = String(
      ownerForm.phone || clinicForm.phone || session.phone || ''
    ).replace(/\D/g, '');
    setConfirmedReceipt({
      id: verifiedPayment.id,
      amountPaise: verifiedPayment.amountPaise,
      paidAt: new Date().toISOString(),
      renewalDate: renewal,
      accountName: ownerForm.ownerName || clinicName || session.email,
      maskedRef: phoneDigits.slice(-4) || '9990',
    });
  };

  const getPrimarySubCta = () => {
    if (subStatus === 'Active') {
      return { label: 'Launch Clinic Workspace', action: handleLaunchWorkspace };
    }
    if (subStatus === 'Expired') {
      return { label: 'Renew Subscription — ₹999/month', action: handleStartSubscription };
    }
    if (subStatus === 'Payment Pending') {
      return { label: 'Complete Payment', action: handleVerifyPayment };
    }
    return { label: 'Subscribe Now — ₹999/month', action: handleStartSubscription };
  };

  const primarySubCta = getPrimarySubCta();

  const handleSaveUnifiedProfile = (e) => {
    e.preventDefault();
    if (!ownerForm.ownerName.trim()) {
      setFeedback({ type: 'error', text: 'Owner name is required.' });
      return;
    }
    if (clinicForm.clinicName.trim().length < 2) {
      setFeedback({ type: 'error', text: 'Clinic name must be at least 2 characters.' });
      return;
    }
    const nextSession = {
      ...session,
      ownerName: ownerForm.ownerName.trim(),
      phone: ownerForm.phone.trim(),
      hospitalName: clinicForm.clinicName.trim(),
    };
    saveSession(nextSession);
    setSession(nextSession);
    persistTenant(
      appendAuditLog(
        {
          ...data,
          settings: {
            ...data.settings,
            clinicName: clinicForm.clinicName.trim(),
            address: clinicForm.address.trim(),
            phone: clinicForm.phone.trim(),
            email: clinicForm.email.trim(),
            regNo: clinicForm.regNo.trim(),
            logoUrl: clinicForm.logoUrl,
          },
        },
        session.email,
        'PROFILE_AND_CLINIC_UPDATED',
        `Updated owner & clinic profile for ${clinicForm.clinicName.trim()}`
      )
    );
    setFeedback({ type: 'success', text: 'Owner and clinic profile saved.' });
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setClinicForm((p) => ({ ...p, logoUrl: String(reader.result) }));
    };
    reader.readAsDataURL(file);
  };

  const handleDownloadReceipt = (pay) => {
    const receiptText = [
      'CARENEXXA SUBSCRIPTION RECEIPT',
      '==============================',
      `Transaction ID : ${pay.id}`,
      `Clinic         : ${clinicName}`,
      `Account Email  : ${session.email}`,
      `Plan           : CareNexxa Essential`,
      `Date           : ${pay.date}`,
      `Method         : ${pay.method}`,
      `Amount         : ${formatINRFromPaise(pay.amountPaise)}`,
      `Status         : ${pay.status}`,
    ].join('\n');
    const blob = new Blob([receiptText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${pay.id}-receipt.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleChangePassword = (e) => {
    e.preventDefault();
    if (passwordForm.newPassword.length < 6) {
      setFeedback({ type: 'error', text: 'New password must be at least 6 characters.' });
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setFeedback({ type: 'error', text: 'Passwords do not match.' });
      return;
    }
    try {
      const raw = localStorage.getItem(ACCOUNTS_KEY);
      const accounts = raw ? JSON.parse(raw) : [];
      const acc = accounts.find((a) => a.email.toLowerCase() === session.email.toLowerCase());
      if (acc && acc.password !== passwordForm.currentPassword) {
        setFeedback({ type: 'error', text: 'Current password is incorrect.' });
        return;
      }
      if (acc) {
        const nextAccs = accounts.map((a) =>
          a.email.toLowerCase() === session.email.toLowerCase()
            ? { ...a, password: passwordForm.newPassword }
            : a
        );
        localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(nextAccs));
      }
      updateAccountPasswordInTable({
        email: session.email,
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
    } catch {
      setFeedback({ type: 'error', text: 'Could not update password.' });
      return;
    }
    setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    setFeedback({ type: 'success', text: 'Password updated successfully.' });
  };

  const handleSaveNotifs = () => {
    persistTenant(
      appendAuditLog(
        { ...data, notifications: notifPrefs },
        session.email,
        'NOTIFICATION_PREFS_UPDATED',
        'Updated account notification preferences'
      )
    );
    setFeedback({ type: 'success', text: 'Notification preferences saved.' });
  };

  const handleSupportSubmit = (e) => {
    e.preventDefault();
    if (!supportForm.subject.trim() || !supportForm.message.trim()) {
      setFeedback({ type: 'error', text: 'Please enter a subject and message.' });
      return;
    }
    const sub = encodeURIComponent(`[CareNexxa Portal] ${supportForm.subject.trim()}`);
    const body = encodeURIComponent(
      `Clinic: ${clinicName}\nEmail: ${session.email}\n\n${supportForm.message.trim()}`
    );
    window.location.href = `mailto:work.piyushlandge@gmail.com?subject=${sub}&body=${body}`;
    setSupportForm({ subject: '', message: '' });
    setFeedback({ type: 'success', text: 'Support request prepared in your email app.' });
  };

  const statusBadgeClass =
    subStatus === 'Active'
      ? 'active'
      : subStatus === 'Payment Pending'
      ? 'pending'
      : 'inactive';

  return (
    <div className="portal-shell">
      {mobileOpen && (
        <div
          className="portal-backdrop"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Left Sidebar (240px) */}
      <aside className={`portal-sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="portal-sidebar-head">
          <Link to="/account" className="portal-brand">
            <img src="/logo.png" alt="CareNexxa logo" className="portal-logo" />
            <span>CareNexxa</span>
          </Link>
          <button
            type="button"
            className="portal-close-btn"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="portal-nav" aria-label="Customer Account Portal">
          {NAV_LINKS.slice(0, 2).map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => {
                  setMobileOpen(false);
                  setFeedback({ type: '', text: '' });
                }}
                className={({ isActive }) =>
                  `portal-nav-link ${isActive ? 'active' : ''}`
                }
              >
                <Icon size={17} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}

          <button
            type="button"
            className="portal-nav-link"
            onClick={() => {
              setMobileOpen(false);
              if (isActiveSub) {
                handleLaunchWorkspace();
              } else {
                navigate('/account/subscription');
                setFeedback({
                  type: 'info',
                  text: 'Activate CareNexxa Essential (₹999/month) to launch your Clinic Workspace.',
                });
              }
            }}
          >
            <Stethoscope size={17} />
            <span>Workspace</span>
            {isActiveSub ? (
              <Unlock size={14} style={{ marginLeft: 'auto', color: '#0D9488' }} aria-label="Workspace unlocked" />
            ) : (
              <Lock size={14} style={{ marginLeft: 'auto', opacity: 0.65 }} aria-label="Workspace locked" />
            )}
          </button>

          {NAV_LINKS.slice(2).map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => {
                  setMobileOpen(false);
                  setFeedback({ type: '', text: '' });
                }}
                className={({ isActive }) =>
                  `portal-nav-link ${isActive ? 'active' : ''}`
                }
              >
                <Icon size={17} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="portal-sidebar-foot">
          <button type="button" onClick={handleSignOut} className="portal-nav-link signout">
            <LogOut size={17} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="portal-body">
        {/* Sticky Header (72px) */}
        <header className="portal-header">
          <div className="portal-header-left">
            <button
              type="button"
              className="portal-menu-btn"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={20} />
            </button>
            <span className="portal-header-title">Customer Portal</span>
          </div>

          <div className="portal-header-right">
            {cloudStatus.status !== 'idle' && (
              <span
                title={cloudStatus.message || cloudStatus.status}
                style={{
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  padding: '4px 10px',
                  borderRadius: '999px',
                  border: '1px solid #e2e8f0',
                  background:
                    cloudStatus.status === 'synced'
                      ? '#ecfdf5'
                      : cloudStatus.status === 'needs_schema' || cloudStatus.status === 'error'
                        ? '#fef3c7'
                        : '#f8fafc',
                  color:
                    cloudStatus.status === 'synced'
                      ? '#047857'
                      : cloudStatus.status === 'needs_schema' || cloudStatus.status === 'error'
                        ? '#b45309'
                        : '#475569',
                }}
              >
                {cloudStatus.status === 'synced'
                  ? 'Cloud Synced'
                  : cloudStatus.status === 'syncing'
                    ? 'Syncing...'
                    : cloudStatus.status === 'needs_schema'
                      ? 'Run schema.sql'
                      : 'Local Mode'}
              </span>
            )}
            <div className="portal-dropdown-wrap">
              <button
                type="button"
                className="portal-icon-btn"
                onClick={() => {
                  setNotifOpen((p) => !p);
                  setProfileOpen(false);
                }}
                aria-label="Notifications"
              >
                <Bell size={18} />
                {subStatus !== 'Active' && <span className="portal-notif-dot" />}
              </button>
              {notifOpen && (
                <div className="portal-dropdown-menu">
                  <strong>Notifications</strong>
                  <p className="portal-muted">
                    {subStatus === 'Active'
                      ? `Essential subscription active until ${data.subscription.renewalDate}.`
                      : 'Activate CareNexxa Essential (₹999/mo) to launch your clinic workspace.'}
                  </p>
                </div>
              )}
            </div>

            <div className="portal-dropdown-wrap">
              <button
                type="button"
                className="portal-avatar-btn"
                onClick={() => {
                  setProfileOpen((p) => !p);
                  setNotifOpen(false);
                }}
              >
                <span className="portal-avatar">
                  {clinicName.slice(0, 2).toUpperCase()}
                </span>
                <span className="portal-avatar-name">{clinicName}</span>
                <ChevronDown size={14} />
              </button>

              {profileOpen && (
                <div className="portal-dropdown-menu">
                  <div className="portal-dropdown-user">
                    <strong>{clinicName}</strong>
                    <span>{session.email}</span>
                  </div>
                  <Link
                    to="/account/profile"
                    onClick={() => setProfileOpen(false)}
                    className="portal-dropdown-item"
                  >
                    Profile &amp; Clinic
                  </Link>
                  <Link
                    to="/account/settings"
                    onClick={() => setProfileOpen(false)}
                    className="portal-dropdown-item"
                  >
                    Settings
                  </Link>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="portal-dropdown-item danger"
                  >
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="portal-content">
          {feedback.text && (
            <div className={`portal-alert ${feedback.type}`} role="alert">
              {feedback.type === 'error' ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
              <span>{feedback.text}</span>
            </div>
          )}

          {/* OVERVIEW */}
          {activeSection === 'overview' && (
            <div className="portal-stack">
              <div className="portal-page-head">
                <h1>Welcome, {clinicName}</h1>
                <p>Manage your account, subscription, clinic revenue and analytics.</p>
              </div>

              {/* Clinic Revenue & Analytics KPI Strip */}
              <div className="portal-kpi-row">
                <div className="portal-card portal-kpi">
                  <IndianRupee size={18} />
                  <div>
                    <span>Total Invoiced</span>
                    <strong>{formatINRFromPaise(clinicAnalytics.invoicedPaise)}</strong>
                    <small className="portal-muted">{data.invoices.length} invoice(s)</small>
                  </div>
                </div>
                <div className="portal-card portal-kpi">
                  <TrendingUp size={18} />
                  <div>
                    <span>Actual Collections</span>
                    <strong>{formatINRFromPaise(clinicAnalytics.collectedPaise)}</strong>
                    <small className="portal-muted">{clinicAnalytics.collectionRate}% collected</small>
                  </div>
                </div>
                <div className="portal-card portal-kpi">
                  <Receipt size={18} />
                  <div>
                    <span>Outstanding Balance</span>
                    <strong>{formatINRFromPaise(clinicAnalytics.outstandingPaise)}</strong>
                    <small className="portal-muted">{clinicAnalytics.unpaidCount} pending bill(s)</small>
                  </div>
                </div>
                <div className="portal-card portal-kpi">
                  <Wallet size={18} />
                  <div>
                    <span>Net Cash Surplus</span>
                    <strong>{formatINRFromPaise(clinicAnalytics.netSurplusPaise)}</strong>
                    <small className="portal-muted">
                      Expenses: {formatINRFromPaise(clinicAnalytics.expensesPaise)}
                    </small>
                  </div>
                </div>
              </div>

              {/* Revenue & Clinic Analysis Bento */}
              <div className="portal-overview-grid">
                <section className="portal-card">
                  <div className="portal-card-head">
                    <div>
                      <h3>Revenue &amp; Expenses Analysis (INR)</h3>
                      <p className="portal-muted">Live totals derived from clinic invoices and expenses.</p>
                    </div>
                  </div>
                  <div style={{ width: '100%', height: 220 }}>
                    <ResponsiveContainer>
                      <BarChart data={clinicAnalytics.chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748B' }} />
                        <YAxis tick={{ fontSize: 12, fill: '#64748B' }} />
                        <Tooltip />
                        <Bar dataKey="amount" fill="#0F766E" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </section>

                <section className="portal-card">
                  <div className="portal-card-head">
                    <div>
                      <h3>Clinic Activity &amp; Payment Mix</h3>
                      <p className="portal-muted">Patients, visits, and payment methods.</p>
                    </div>
                    <Users size={18} className="portal-muted" />
                  </div>
                  <p className="portal-kv">
                    <span>Registered Patients</span>
                    <strong>{data.patients.length}</strong>
                  </p>
                  <p className="portal-kv">
                    <span>Total OPD Visits</span>
                    <strong>
                      {data.visits.length} ({clinicAnalytics.completedVisits} completed)
                    </strong>
                  </p>
                  <p className="portal-kv">
                    <span>UPI Collections</span>
                    <strong>{formatINRFromPaise(clinicAnalytics.byMethod.UPI)}</strong>
                  </p>
                  <p className="portal-kv">
                    <span>Cash / Card / Bank</span>
                    <strong>
                      {formatINRFromPaise(
                        clinicAnalytics.byMethod.Cash +
                          clinicAnalytics.byMethod.Card +
                          clinicAnalytics.byMethod['Bank Transfer']
                      )}
                    </strong>
                  </p>
                </section>
              </div>

              <div className="portal-overview-grid">
                {/* Account Status Card */}
                <section className="portal-card">
                  <div className="portal-card-head">
                    <h3>Account Status</h3>
                    <span className="portal-badge active">
                      {session.verified === false ? 'Pending Verification' : 'Verified'}
                    </span>
                  </div>
                  <p className="portal-kv">
                    <span>Email</span>
                    <strong>{session.email}</strong>
                  </p>
                  <p className="portal-kv">
                    <span>Account Type</span>
                    <strong>Free Customer Account</strong>
                  </p>
                </section>

                {/* Clinic Profile Summary */}
                <section className="portal-card">
                  <div className="portal-card-head">
                    <h3>Clinic Profile Summary</h3>
                    <Link to="/account/profile" className="portal-link">
                      Edit
                    </Link>
                  </div>
                  <p className="portal-kv">
                    <span>Clinic Name</span>
                    <strong>{clinicName}</strong>
                  </p>
                  <p className="portal-kv">
                    <span>Address</span>
                    <strong>{data.settings.address || 'Not set'}</strong>
                  </p>
                </section>

                {/* Current Subscription Card (Essential Only) */}
                <section className="portal-card portal-span-2">
                  <div className="portal-card-head">
                    <div>
                      <h3>CareNexxa Essential</h3>
                      <p className="portal-muted">₹999/month · Single-doctor clinic subscription</p>
                    </div>
                    <span className={`portal-badge ${statusBadgeClass}`}>{subStatus}</span>
                  </div>

                  <ul className="portal-feature-grid">
                    {ESSENTIAL_FEATURES.map((feat) => (
                      <li key={feat}>
                        <Check size={14} />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="portal-card-actions">
                    <button
                      type="button"
                      onClick={primarySubCta.action}
                      className="portal-btn-primary"
                    >
                      <span>{primarySubCta.label}</span>
                      <ArrowRight size={15} />
                    </button>
                    <Link to="/account/subscription" className="portal-btn-outline">
                      Subscription Details
                    </Link>
                  </div>
                </section>

                {/* Clinic Workspace Card */}
                <section className="portal-card">
                  <div className="portal-card-head">
                    <h3>Clinic Workspace</h3>
                    {isActiveSub ? <Unlock size={18} className="teal-text" /> : <Lock size={18} className="portal-muted" />}
                  </div>

                  {!isActiveSub ? (
                    <>
                      <strong className="portal-ws-title">Workspace Not Activated</strong>
                      <p className="portal-muted">
                        An active CareNexxa Essential subscription is required before launching the operational clinic workspace.
                      </p>
                      <button type="button" disabled className="portal-btn-disabled">
                        <Lock size={14} />
                        <span>Launch Workspace</span>
                      </button>
                    </>
                  ) : (
                    <>
                      <strong className="portal-ws-title">Activated</strong>
                      <p className="portal-kv">
                        <span>Clinic</span>
                        <strong>{clinicName}</strong>
                      </p>
                      <p className="portal-kv">
                        <span>Doctor Seat</span>
                        <strong>1 Owner Doctor Available</strong>
                      </p>
                      <button
                        type="button"
                        onClick={handleLaunchWorkspace}
                        className="portal-btn-primary"
                      >
                        <Stethoscope size={15} />
                        <span>Launch Clinic Workspace</span>
                      </button>
                    </>
                  )}
                </section>

                {/* Recent Subscription Payments */}
                <section className="portal-card">
                  <div className="portal-card-head">
                    <h3>Recent Subscription Payments</h3>
                    <Link to="/account/payments" className="portal-link">
                      View All
                    </Link>
                  </div>
                  {payments.length === 0 ? (
                    <p className="portal-muted">No subscription transactions yet.</p>
                  ) : (
                    <div className="portal-list">
                      {payments.slice(0, 3).map((p) => (
                        <div key={p.id} className="portal-list-row">
                          <div>
                            <strong>{p.id}</strong>
                            <span>{p.date}</span>
                          </div>
                          <div>
                            <strong>{formatINRFromPaise(p.amountPaise)}</strong>
                            <span>{p.status}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                {/* Help & Support Card */}
                <section className="portal-card">
                  <div className="portal-card-head">
                    <h3>Help &amp; Support</h3>
                    <HelpCircle size={18} className="portal-muted" />
                  </div>
                  <p className="portal-muted">
                    Need help activating your Essential plan or configuring your clinic?
                  </p>
                  <Link to="/account/support" className="portal-btn-outline">
                    Open Support Center
                  </Link>
                </section>

                {/* Quick Account Actions */}
                <section className="portal-card">
                  <h3>Quick Account Actions</h3>
                  <div className="portal-quick-links">
                    <Link to="/account/profile" className="portal-btn-outline">Edit Profile &amp; Clinic</Link>
                    <Link to="/account/subscription" className="portal-btn-outline">Manage Subscription</Link>
                    <Link to="/account/settings" className="portal-btn-outline">Security Settings</Link>
                  </div>
                </section>
              </div>
            </div>
          )}

          {/* UNIFIED PROFILE & CLINIC PROFILE */}
          {(activeSection === 'profile' || activeSection === 'clinic') && (
            <form onSubmit={handleSaveUnifiedProfile} className="portal-card portal-narrow">
              <div className="portal-card-head">
                <div>
                  <h2>Profile &amp; Clinic Information</h2>
                  <p className="portal-muted">
                    Manage your owner details and clinic registration in one place.
                  </p>
                </div>
                <span className="portal-badge active">
                  {session.verified === false ? 'Unverified' : 'Verified'}
                </span>
              </div>

              <div className="portal-form">
                <div className="portal-two-col-tight">
                  <div className="portal-field">
                    <label htmlFor="p-owner">Owner Name</label>
                    <input
                      id="p-owner"
                      type="text"
                      value={ownerForm.ownerName}
                      onChange={(e) => setOwnerForm((p) => ({ ...p, ownerName: e.target.value }))}
                    />
                  </div>
                  <div className="portal-field">
                    <label htmlFor="p-phone">Owner Mobile</label>
                    <input
                      id="p-phone"
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      value={ownerForm.phone}
                      onChange={(e) =>
                        setOwnerForm((p) => ({
                          ...p,
                          phone: e.target.value.replace(/\D/g, '').slice(0, 10),
                        }))
                      }
                    />
                  </div>
                </div>

                <div className="portal-field">
                  <label htmlFor="p-email">Account Email</label>
                  <input id="p-email" type="email" value={ownerForm.email} disabled />
                </div>

                <hr style={{ border: 'none', borderTop: '1px solid #E2E8F0', margin: '0.35rem 0' }} />

                <div className="portal-logo-upload">
                  <img src={clinicForm.logoUrl} alt="Clinic logo" className="portal-clinic-logo" />
                  <label className="portal-btn-outline" style={{ cursor: 'pointer' }}>
                    <Upload size={15} />
                    <span>Upload Clinic Logo</span>
                    <input type="file" accept="image/*" hidden onChange={handleLogoUpload} />
                  </label>
                </div>

                <div className="portal-field">
                  <label htmlFor="c-name">Clinic Name</label>
                  <input
                    id="c-name"
                    type="text"
                    value={clinicForm.clinicName}
                    onChange={(e) => setClinicForm((p) => ({ ...p, clinicName: e.target.value }))}
                  />
                </div>
                <div className="portal-field">
                  <label htmlFor="c-addr">Clinic Address</label>
                  <input
                    id="c-addr"
                    type="text"
                    value={clinicForm.address}
                    onChange={(e) => setClinicForm((p) => ({ ...p, address: e.target.value }))}
                  />
                </div>
                <div className="portal-two-col-tight">
                  <div className="portal-field">
                    <label htmlFor="c-phone">Clinic Phone</label>
                    <input
                      id="c-phone"
                      type="text"
                      value={clinicForm.phone}
                      onChange={(e) => setClinicForm((p) => ({ ...p, phone: e.target.value }))}
                    />
                  </div>
                  <div className="portal-field">
                    <label htmlFor="c-reg">Registration Info</label>
                    <input
                      id="c-reg"
                      type="text"
                      placeholder="Clinic Reg / License #"
                      value={clinicForm.regNo}
                      onChange={(e) => setClinicForm((p) => ({ ...p, regNo: e.target.value }))}
                    />
                  </div>
                </div>

                <button type="submit" className="portal-btn-primary">
                  Save Profile &amp; Clinic
                </button>
              </div>
            </form>
          )}

          {/* SUBSCRIPTION (Essential Only — Dark Glass Card) */}
          {activeSection === 'subscription' && (
            <div className="sub-dark-stage">
              <div className="sub-dark-card">
                <div className="sub-dark-glow" aria-hidden="true" />
                <div className="sub-dark-top">
                  <div className="sub-dark-icon">
                    <img src="/logo.png" alt="CareNexxa" />
                  </div>
                  <span className="sub-dark-pill">{subStatus}</span>
                </div>

                <h2 className="sub-dark-title">CareNexxa Essential</h2>
                <p className="sub-dark-desc">
                  Complete single-doctor clinic workspace. Patient intake, OPD consultations, and INR billing.
                </p>

                <div className="sub-dark-price">
                  <strong>₹999</strong>
                  <span>/month</span>
                </div>

                <button
                  type="button"
                  onClick={primarySubCta.action}
                  className="sub-dark-cta"
                >
                  {primarySubCta.label}
                </button>

                {subStatus === 'Active' && (
                  <button
                    type="button"
                    onClick={handleVerifyPayment}
                    className="sub-dark-cta-secondary"
                  >
                    Renew Subscription — ₹999/month
                  </button>
                )}

                <div className="sub-dark-meta">
                  <div>
                    <User size={15} />
                    <span><strong>1</strong> doctor seat available</span>
                  </div>
                  <div>
                    <Building2 size={15} />
                    <span><strong>1</strong> clinic workspace ({clinicName})</span>
                  </div>
                  <div>
                    <CreditCard size={15} />
                    <span>
                      Start: <strong>{data.subscription?.startDate || '—'}</strong> · Renews:{' '}
                      <strong>{data.subscription?.renewalDate || '—'}</strong>
                    </span>
                  </div>
                </div>

                <div className="sub-dark-divider">
                  <span>INCLUDED FEATURES</span>
                </div>

                <ul className="sub-dark-features">
                  {ESSENTIAL_FEATURES.map((feat) => (
                    <li key={feat}>
                      <span className="sub-dark-check">
                        <Check size={11} strokeWidth={3} />
                      </span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* PAYMENT HISTORY */}
          {activeSection === 'payments' && (
            <div className="portal-card">
              <h2>Payment History</h2>
              <p className="portal-muted">Subscription transactions and downloadable receipts.</p>

              {payments.length === 0 ? (
                <div className="portal-empty">
                  <Receipt size={28} />
                  <strong>No subscription transactions yet</strong>
                  <span>Once you subscribe to CareNexxa Essential, your receipts will appear here.</span>
                </div>
              ) : (
                <div className="portal-table-wrap">
                  <table className="portal-table">
                    <thead>
                      <tr>
                        <th>Transaction ID</th>
                        <th>Date</th>
                        <th>Amount</th>
                        <th>Method</th>
                        <th>Status</th>
                        <th>Receipt</th>
                      </tr>
                    </thead>
                    <tbody>
                      {payments.map((pay) => (
                        <tr key={pay.id}>
                          <td><strong>{pay.id}</strong></td>
                          <td>{pay.date}</td>
                          <td>{formatINRFromPaise(pay.amountPaise)}</td>
                          <td>{pay.method}</td>
                          <td>
                            <span
                              className={`portal-badge ${
                                pay.status === 'Verified' ? 'active' : 'pending'
                              }`}
                            >
                              {pay.status}
                            </span>
                          </td>
                          <td>
                            <button
                              type="button"
                              className="portal-btn-outline"
                              onClick={() => handleDownloadReceipt(pay)}
                            >
                              <Download size={14} />
                              <span>Download</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* SETTINGS */}
          {activeSection === 'settings' && (
            <div className="portal-two-col">
              <form onSubmit={handleChangePassword} className="portal-card portal-form">
                <h2>Change Password</h2>
                <div className="portal-field">
                  <label htmlFor="s-curr">Current Password</label>
                  <input
                    id="s-curr"
                    type="password"
                    value={passwordForm.currentPassword}
                    onChange={(e) =>
                      setPasswordForm((p) => ({ ...p, currentPassword: e.target.value }))
                    }
                  />
                </div>
                <div className="portal-field">
                  <label htmlFor="s-new">New Password</label>
                  <input
                    id="s-new"
                    type="password"
                    value={passwordForm.newPassword}
                    onChange={(e) =>
                      setPasswordForm((p) => ({ ...p, newPassword: e.target.value }))
                    }
                  />
                </div>
                <div className="portal-field">
                  <label htmlFor="s-conf">Confirm Password</label>
                  <input
                    id="s-conf"
                    type="password"
                    value={passwordForm.confirmPassword}
                    onChange={(e) =>
                      setPasswordForm((p) => ({ ...p, confirmPassword: e.target.value }))
                    }
                  />
                </div>
                <button type="submit" className="portal-btn-primary">
                  Update Password
                </button>
              </form>

              <div className="portal-stack">
                <div className="portal-card">
                  <h3>Notification Preferences</h3>
                  <label className="portal-check-row">
                    <input
                      type="checkbox"
                      checked={notifPrefs.renewalReminders}
                      onChange={(e) =>
                        setNotifPrefs((p) => ({ ...p, renewalReminders: e.target.checked }))
                      }
                    />
                    <span>Subscription renewal reminders</span>
                  </label>
                  <label className="portal-check-row">
                    <input
                      type="checkbox"
                      checked={notifPrefs.securityAlerts}
                      onChange={(e) =>
                        setNotifPrefs((p) => ({ ...p, securityAlerts: e.target.checked }))
                      }
                    />
                    <span>Account security alerts</span>
                  </label>
                  <label className="portal-check-row">
                    <input
                      type="checkbox"
                      checked={notifPrefs.supportUpdates}
                      onChange={(e) =>
                        setNotifPrefs((p) => ({ ...p, supportUpdates: e.target.checked }))
                      }
                    />
                    <span>Support ticket updates</span>
                  </label>
                  <button type="button" onClick={handleSaveNotifs} className="portal-btn-outline">
                    Save Preferences
                  </button>
                </div>

                <div className="portal-card">
                  <h3>Account Security &amp; Session</h3>
                  <p className="portal-kv">
                    <span>Signed In As</span>
                    <strong>{session.email}</strong>
                  </p>
                  <p className="portal-kv">
                    <span>Session Started</span>
                    <strong>{new Date(session.signedInAt).toLocaleString('en-IN')}</strong>
                  </p>
                  <button type="button" onClick={handleSignOut} className="portal-btn-danger">
                    <ShieldCheck size={15} />
                    <span>Sign Out Current Session</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* HELP & SUPPORT */}
          {activeSection === 'support' && (
            <div className="portal-two-col">
              <form onSubmit={handleSupportSubmit} className="portal-card portal-form">
                <h2>Submit Support Request</h2>
                <div className="portal-field">
                  <label htmlFor="sup-sub">Subject</label>
                  <input
                    id="sup-sub"
                    type="text"
                    placeholder="Subscription / Account / Setup inquiry"
                    value={supportForm.subject}
                    onChange={(e) => setSupportForm((p) => ({ ...p, subject: e.target.value }))}
                  />
                </div>
                <div className="portal-field">
                  <label htmlFor="sup-msg">Message</label>
                  <textarea
                    id="sup-msg"
                    rows={4}
                    placeholder="Describe your question..."
                    value={supportForm.message}
                    onChange={(e) => setSupportForm((p) => ({ ...p, message: e.target.value }))}
                  />
                </div>
                <button type="submit" className="portal-btn-primary">
                  Send Request
                </button>
              </form>

              <div className="portal-stack">
                <div className="portal-card">
                  <h3>Frequently Asked Questions</h3>
                  <div className="portal-faq-list">
                    {PORTAL_FAQS.map((item) => (
                      <div key={item.q} className="portal-faq-item">
                        <strong>{item.q}</strong>
                        <p>{item.a}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="portal-card">
                  <h3>Direct Support</h3>
                  <p className="portal-kv">
                    <span>Email</span>
                    <strong>work.piyushlandge@gmail.com</strong>
                  </p>
                  <p className="portal-kv">
                    <span>Phone</span>
                    <strong>+91 87 67 87 8004</strong>
                  </p>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      <SubscriptionConfirmModal
        receipt={confirmedReceipt}
        onClose={() => setConfirmedReceipt(null)}
        onLaunchWorkspace={handleLaunchWorkspace}
      />
    </div>
  );
};

export default HospitalLanding;
