import React, { useState, useMemo, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  Users,
  Calendar,
  CreditCard,
  Settings,
  Bell,
  Search,
  LayoutDashboard,
  LogOut,
  TrendingUp,
  Plus,
  Trash2,
  Printer,
  CheckCircle2,
  Menu,
  X,
  ArrowRight,
  Inbox,
  RotateCcw,
  CalendarCheck,
  ShieldCheck,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  DEMO_DOCTORS,
  clearDemoSession,
  formatINR,
  formatISTDateTime,
  getDemoSession,
  hasDoctorOverlap,
  loadDemoState,
  resetDemoState,
  saveDemoState,
} from '../utils/demoStore';

const NAV_TABS = [
  { name: 'Overview', icon: LayoutDashboard },
  { name: 'Patients', icon: Users },
  { name: 'Appointments', icon: Calendar },
  { name: 'Billing', icon: CreditCard },
  { name: 'Analytics', icon: TrendingUp },
  { name: 'Settings', icon: Settings },
];

const toLocalDatetimeInput = (date) => {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

const getDefaultSlotInputs = () => {
  const start = new Date();
  start.setMinutes(0, 0, 0);
  start.setHours(start.getHours() + 1);
  const end = new Date(start.getTime() + 30 * 60 * 1000);
  return {
    start: toLocalDatetimeInput(start),
    end: toLocalDatetimeInput(end),
  };
};

const Dashboard = () => {
  const navigate = useNavigate();
  const [session] = useState(() => getDemoSession());
  const [state, setState] = useState(() => loadDemoState());
  const [activeTab, setActiveTab] = useState('Overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);

  // Patient form state
  const [patientForm, setPatientForm] = useState({ name: '', age: '', gender: 'Male', phone: '' });
  const [patientSearch, setPatientSearch] = useState('');
  const [patientError, setPatientError] = useState('');

  // Appointment form state
  const defaultSlots = useMemo(() => getDefaultSlotInputs(), []);
  const [aptForm, setAptForm] = useState({
    patientId: '',
    doctorId: DEMO_DOCTORS[0].id,
    startTime: defaultSlots.start,
    endTime: defaultSlots.end,
    notes: '',
  });
  const [aptError, setAptError] = useState('');

  // Billing form state
  const [selectedVisitId, setSelectedVisitId] = useState('');
  const [billItems, setBillItems] = useState([
    { desc: 'Consultation Fee', qty: '1', rate: '500' },
  ]);
  const [billError, setBillError] = useState('');

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setShowNotifications(false);
        setMobileNavOpen(false);
        setSearchQuery('');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const updateWorkspace = (updater) => {
    setState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      saveDemoState(next);
      return next;
    });
  };

  if (!session?.active) {
    return (
      <div className="auth-shell">
        <div className="auth-card" style={{ textAlign: 'center' }}>
          <div className="auth-demo-pill" style={{ margin: '0 auto 1rem' }}>
            <ShieldCheck size={14} />
            <span>Demo Session Required</span>
          </div>
          <h1 className="auth-title">No Active Demo Session</h1>
          <p className="auth-subtitle">
            Sign in to the interactive demo portal to access patient registration, scheduling, and billing.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <Link to="/login" className="auth-submit-btn">
              <span>Go to Demo Sign In</span>
              <ArrowRight size={16} />
            </Link>
            <Link to="/" className="auth-back-link" style={{ justifyContent: 'center' }}>
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Derived metrics (single source of truth)
  const activeAppointments = state.appointments.filter((a) => a.status !== 'Cancelled');
  const paidRevenue = state.invoices
    .filter((inv) => inv.status === 'Paid')
    .reduce((sum, inv) => sum + inv.total, 0);
  const unpaidInvoices = state.invoices.filter((inv) => inv.status !== 'Paid');

  // Global search results
  const trimmedSearch = searchQuery.trim().toLowerCase();
  const globalMatches = trimmedSearch
    ? [
        ...state.patients
          .filter((p) => p.name.toLowerCase().includes(trimmedSearch) || p.id.toLowerCase().includes(trimmedSearch))
          .map((p) => ({ kind: 'Patients', label: `${p.name} (${p.id})`, sub: `${p.age || '—'} / ${p.gender}` })),
        ...state.appointments
          .filter(
            (a) =>
              a.patientName.toLowerCase().includes(trimmedSearch) ||
              a.doctorName.toLowerCase().includes(trimmedSearch) ||
              a.id.toLowerCase().includes(trimmedSearch)
          )
          .map((a) => ({ kind: 'Appointments', label: `${a.patientName} · ${a.doctorName}`, sub: a.status })),
        ...state.invoices
          .filter(
            (inv) =>
              inv.invoiceNo.toLowerCase().includes(trimmedSearch) ||
              inv.patientName.toLowerCase().includes(trimmedSearch)
          )
          .map((inv) => ({ kind: 'Billing', label: `${inv.invoiceNo} · ${inv.patientName}`, sub: `${formatINR(inv.total)} · ${inv.status}` })),
      ].slice(0, 6)
    : [];

  const filteredPatients = state.patients.filter((p) => {
    const q = patientSearch.trim().toLowerCase();
    if (!q) return true;
    return p.name.toLowerCase().includes(q) || p.id.toLowerCase().includes(q);
  });

  const handleSignOut = () => {
    clearDemoSession();
    navigate('/login');
  };

  const handleRegisterPatient = (e) => {
    e.preventDefault();
    const displayName = patientForm.name.trim();
    if (!displayName) {
      setPatientError('Patient display name cannot be blank.');
      return;
    }

    const nextNum = state.counters.patient + 1;
    const newPatient = {
      id: `PAT-${nextNum}`,
      name: displayName,
      age: patientForm.age.trim() || '—',
      gender: patientForm.gender,
      phone: patientForm.phone.trim() || '—',
      createdAt: new Date().toISOString(),
    };

    updateWorkspace((prev) => ({
      ...prev,
      patients: [newPatient, ...prev.patients],
      counters: { ...prev.counters, patient: nextNum },
      notifications: [
        {
          id: `notif-${Date.now()}`,
          title: 'Patient registered',
          detail: `${newPatient.name} (${newPatient.id}) added to registry.`,
          time: 'Just now',
        },
        ...prev.notifications,
      ].slice(0, 8),
    }));

    setPatientError('');
    setPatientForm({ name: '', age: '', gender: 'Male', phone: '' });
    if (!aptForm.patientId) {
      setAptForm((prev) => ({ ...prev, patientId: newPatient.id }));
    }
  };

  const handleBookAppointment = (e) => {
    e.preventDefault();
    const patient = state.patients.find((p) => p.id === aptForm.patientId);
    if (!patient) {
      setAptError('Select an existing patient first.');
      return;
    }

    const startMs = new Date(aptForm.startTime).getTime();
    const endMs = new Date(aptForm.endTime).getTime();
    if (Number.isNaN(startMs) || Number.isNaN(endMs) || endMs <= startMs) {
      setAptError('End time must be after start time.');
      return;
    }

    if (hasDoctorOverlap(state.appointments, aptForm.doctorId, aptForm.startTime, aptForm.endTime)) {
      setAptError('Selected doctor already has an active overlapping appointment in this window.');
      return;
    }

    const doctor = DEMO_DOCTORS.find((d) => d.id === aptForm.doctorId) || DEMO_DOCTORS[0];
    const nextNum = state.counters.appointment + 1;
    const newApt = {
      id: `APT-${nextNum}`,
      patientId: patient.id,
      patientName: patient.name,
      patientAgeGender: `${patient.age} / ${patient.gender}`,
      doctorId: doctor.id,
      doctorName: doctor.name,
      department: doctor.department,
      startTime: aptForm.startTime,
      endTime: aptForm.endTime,
      notes: aptForm.notes.trim(),
      status: 'Scheduled',
      createdAt: new Date().toISOString(),
    };

    updateWorkspace((prev) => ({
      ...prev,
      appointments: [newApt, ...prev.appointments],
      counters: { ...prev.counters, appointment: nextNum },
      notifications: [
        {
          id: `notif-${Date.now()}`,
          title: 'Visit scheduled',
          detail: `${newApt.patientName} booked with ${newApt.doctorName}.`,
          time: 'Just now',
        },
        ...prev.notifications,
      ].slice(0, 8),
    }));

    setAptError('');
    const nextStart = new Date(endMs);
    const nextEnd = new Date(endMs + 30 * 60 * 1000);
    setAptForm((prev) => ({
      ...prev,
      startTime: toLocalDatetimeInput(nextStart),
      endTime: toLocalDatetimeInput(nextEnd),
      notes: '',
    }));
    setSelectedVisitId(newApt.id);
  };

  const handleCancelAppointment = (aptId) => {
    updateWorkspace((prev) => ({
      ...prev,
      appointments: prev.appointments.map((a) =>
        a.id === aptId ? { ...a, status: 'Cancelled' } : a
      ),
    }));
  };

  const selectedVisit = activeAppointments.find((a) => a.id === selectedVisitId) || activeAppointments[0] || null;
  const existingVisitInvoice = selectedVisit
    ? state.invoices.find((inv) => inv.visitId === selectedVisit.id)
    : null;

  const handleBillItemChange = (index, field, value) => {
    setBillItems((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item))
    );
    if (billError) setBillError('');
  };

  const handleAddBillRow = () => {
    setBillItems((prev) => [...prev, { desc: '', qty: '1', rate: '0' }]);
  };

  const handleRemoveBillRow = (index) => {
    if (billItems.length === 1) return;
    setBillItems((prev) => prev.filter((_, idx) => idx !== index));
  };

  const computedPreviewTotal = billItems.reduce((sum, row) => {
    const qty = Number(row.qty);
    const rate = Number(row.rate);
    if (!Number.isInteger(qty) || qty <= 0 || Number.isNaN(rate) || rate < 0) return sum;
    return sum + qty * rate;
  }, 0);

  const handleIssueInvoice = (e) => {
    e.preventDefault();
    if (!selectedVisit) {
      setBillError('Schedule an active visit before issuing an invoice.');
      return;
    }

    if (existingVisitInvoice) {
      setBillError('An invoice already exists for this visit.');
      return;
    }

    const parsedItems = [];
    for (let i = 0; i < billItems.length; i += 1) {
      const desc = billItems[i].desc.trim();
      const qty = Number(billItems[i].qty);
      const rate = Number(billItems[i].rate);

      if (!desc) {
        setBillError(`Item #${i + 1} needs a description.`);
        return;
      }
      if (!Number.isInteger(qty) || qty < 1) {
        setBillError(`Item #${i + 1} quantity must be a positive whole number.`);
        return;
      }
      if (!Number.isFinite(rate) || rate < 0) {
        setBillError(`Item #${i + 1} unit amount must be 0 or greater.`);
        return;
      }

      parsedItems.push({
        sr: i + 1,
        desc,
        qty,
        rate,
        amt: qty * rate,
      });
    }

    const total = parsedItems.reduce((sum, item) => sum + item.amt, 0);
    const nextNum = state.counters.invoice;
    const invoiceNo = `INV-2026-${String(nextNum).padStart(4, '0')}`;

    const newInvoice = {
      id: invoiceNo,
      invoiceNo,
      visitId: selectedVisit.id,
      patientId: selectedVisit.patientId,
      patientName: selectedVisit.patientName,
      ageGender: selectedVisit.patientAgeGender || '—',
      doctor: selectedVisit.doctorName,
      department: selectedVisit.department,
      visitDate: selectedVisit.startTime,
      issuedAt: new Date().toISOString(),
      items: parsedItems,
      total,
      paid: 0,
      due: total,
      status: 'Unpaid',
      paymentMode: 'Pending',
      paymentDate: null,
    };

    updateWorkspace((prev) => ({
      ...prev,
      invoices: [newInvoice, ...prev.invoices],
      counters: { ...prev.counters, invoice: nextNum + 1 },
      notifications: [
        {
          id: `notif-${Date.now()}`,
          title: 'Invoice issued',
          detail: `${invoiceNo} (${formatINR(total)}) created for ${selectedVisit.patientName}.`,
          time: 'Just now',
        },
        ...prev.notifications,
      ].slice(0, 8),
    }));

    setBillError('');
  };

  const handleMarkInvoicePaid = (invoiceNo) => {
    updateWorkspace((prev) => {
      const target = prev.invoices.find((inv) => inv.invoiceNo === invoiceNo);
      if (!target || target.status === 'Paid') {
        return prev;
      }

      return {
        ...prev,
        invoices: prev.invoices.map((inv) =>
          inv.invoiceNo === invoiceNo
            ? {
                ...inv,
                status: 'Paid',
                paid: inv.total,
                due: 0,
                paymentMode: 'Cash / Front Desk',
                paymentDate: new Date().toISOString(),
              }
            : inv
        ),
        notifications: [
          {
            id: `notif-${Date.now()}`,
            title: 'Payment recorded',
            detail: `${invoiceNo} marked Paid (${formatINR(target.total)}).`,
            time: 'Just now',
          },
          ...prev.notifications,
        ].slice(0, 8),
      };
    });
  };

  const handleResetDemo = () => {
    const fresh = resetDemoState();
    setState(fresh);
    setSelectedVisitId('');
    setPatientError('');
    setAptError('');
    setBillError('');
  };

  const doctorChartData = DEMO_DOCTORS.map((doc) => ({
    doctor: doc.name.replace('Demo ', ''),
    visits: activeAppointments.filter((a) => a.doctorId === doc.id).length,
    billed: state.invoices
      .filter((inv) => inv.doctor === doc.name)
      .reduce((sum, inv) => sum + inv.total, 0),
  }));

  const selectTab = (tabName) => {
    setActiveTab(tabName);
    setMobileNavOpen(false);
    setShowNotifications(false);
  };

  return (
    <div className="dash-shell">
      {/* Sidebar (Desktop) + Slide-over (Mobile) */}
      {mobileNavOpen && (
        <div
          className="dash-mobile-backdrop"
          onClick={() => setMobileNavOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside className={`dash-sidebar ${mobileNavOpen ? 'open' : ''}`} aria-label="Workspace Navigation">
        <div className="dash-sidebar-top">
          <Link to="/" className="minimal-nav-brand">
            <Activity size={20} strokeWidth={2.25} className="teal-text" />
            <span>CareNexxa</span>
          </Link>
          <button
            type="button"
            className="dash-close-btn"
            onClick={() => setMobileNavOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        <div className="dash-hospital-chip">
          <span className="dash-hospital-label">Demo Workspace</span>
          <strong>{state.hospital.name}</strong>
        </div>

        <nav className="dash-nav-list">
          {NAV_TABS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.name;
            return (
              <button
                key={item.name}
                type="button"
                onClick={() => selectTab(item.name)}
                aria-current={isActive ? 'page' : undefined}
                className={`dash-nav-item ${isActive ? 'active' : ''}`}
              >
                <Icon size={18} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>

        <div className="dash-sidebar-footer">
          <button type="button" onClick={handleSignOut} className="dash-signout-btn">
            <LogOut size={17} />
            <span>Sign Out Demo</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="dash-main">
        <header className="dash-header">
          <div className="dash-header-left">
            <button
              type="button"
              className="dash-menu-btn"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={20} />
            </button>
            <div>
              <h1 className="dash-page-title">{activeTab}</h1>
              <p className="dash-page-sub">
                {state.hospital.name} · {session.role} · {state.hospital.timezone}
              </p>
            </div>
          </div>

          <div className="dash-header-actions">
            <div className="dash-search-wrap">
              <Search size={16} className="dash-search-icon" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search patient, visit, or invoice..."
                aria-label="Global workspace search"
                className="dash-search-input"
              />
              {trimmedSearch && (
                <div className="dash-search-popover">
                  {globalMatches.length === 0 ? (
                    <p className="dash-empty-text">No matching records found.</p>
                  ) : (
                    globalMatches.map((m, i) => (
                      <button
                        key={`${m.kind}-${i}`}
                        type="button"
                        className="dash-search-hit"
                        onClick={() => {
                          selectTab(m.kind);
                          setSearchQuery('');
                        }}
                      >
                        <span>{m.label}</span>
                        <small>{m.kind} · {m.sub}</small>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            <div style={{ position: 'relative' }}>
              <button
                type="button"
                className="dash-icon-btn"
                onClick={() => setShowNotifications((prev) => !prev)}
                aria-label="Toggle notifications"
              >
                <Bell size={18} />
                {state.notifications.length > 0 && <span className="dash-notif-dot" />}
              </button>

              {showNotifications && (
                <div className="dash-notif-popover">
                  <div className="dash-notif-head">
                    <strong>Notifications</strong>
                    {state.notifications.length > 0 && (
                      <button
                        type="button"
                        onClick={() => updateWorkspace((prev) => ({ ...prev, notifications: [] }))}
                        className="dash-text-btn"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                  {state.notifications.length === 0 ? (
                    <p className="dash-empty-text">No notifications.</p>
                  ) : (
                    <div className="dash-notif-list">
                      {state.notifications.map((n) => (
                        <div key={n.id} className="dash-notif-item">
                          <strong>{n.title}</strong>
                          <p>{n.detail}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </header>

        {/* OVERVIEW TAB */}
        {activeTab === 'Overview' && (
          <div className="dash-section-stack">
            <div className="dash-kpi-grid">
              <button type="button" onClick={() => selectTab('Patients')} className="minimal-card dash-kpi-card">
                <span className="dash-kpi-label">Registered Patients</span>
                <strong className="dash-kpi-value">{state.patients.length}</strong>
                <span className="dash-kpi-link">Open Registry →</span>
              </button>

              <button type="button" onClick={() => selectTab('Appointments')} className="minimal-card dash-kpi-card">
                <span className="dash-kpi-label">Active Visits</span>
                <strong className="dash-kpi-value">{activeAppointments.length}</strong>
                <span className="dash-kpi-link">Open Schedule →</span>
              </button>

              <button type="button" onClick={() => selectTab('Billing')} className="minimal-card dash-kpi-card">
                <span className="dash-kpi-label">Collected Revenue</span>
                <strong className="dash-kpi-value">{formatINR(paidRevenue)}</strong>
                <span className="dash-kpi-link">Open Billing →</span>
              </button>

              <button type="button" onClick={() => selectTab('Billing')} className="minimal-card dash-kpi-card">
                <span className="dash-kpi-label">Unpaid Invoices</span>
                <strong className="dash-kpi-value">{unpaidInvoices.length}</strong>
                <span className="dash-kpi-link">Review Bills →</span>
              </button>
            </div>

            <div className="dash-two-col">
              <section className="minimal-card dash-panel">
                <div className="dash-panel-head">
                  <h2>Inpatient Admissions</h2>
                  <span className="dash-pill-muted">Outpatient Demo</span>
                </div>
                <div className="dash-empty-box">
                  <Inbox size={36} strokeWidth={1.25} />
                  <p>No inpatient admissions recorded</p>
                  <span>Inpatient admission workflows are excluded from this front-desk demo.</span>
                </div>
              </section>

              <section className="minimal-card dash-panel">
                <div className="dash-panel-head">
                  <h2>Front-Desk Quick Actions</h2>
                </div>
                <div className="dash-quick-list">
                  <button type="button" onClick={() => selectTab('Patients')} className="dash-quick-item">
                    <div className="icon-chip"><Users size={18} /></div>
                    <div>
                      <strong>1. Register Patient</strong>
                      <span>Create unique patient ID</span>
                    </div>
                    <ArrowRight size={16} />
                  </button>

                  <button type="button" onClick={() => selectTab('Appointments')} className="dash-quick-item">
                    <div className="icon-chip"><CalendarCheck size={18} /></div>
                    <div>
                      <strong>2. Schedule Visit</strong>
                      <span>Assign doctor &amp; time slot</span>
                    </div>
                    <ArrowRight size={16} />
                  </button>

                  <button type="button" onClick={() => selectTab('Billing')} className="dash-quick-item">
                    <div className="icon-chip"><CreditCard size={18} /></div>
                    <div>
                      <strong>3. Issue INR Invoice</strong>
                      <span>Generate &amp; print A4 bill</span>
                    </div>
                    <ArrowRight size={16} />
                  </button>
                </div>
              </section>
            </div>
          </div>
        )}

        {/* PATIENTS TAB */}
        {activeTab === 'Patients' && (
          <div className="dash-two-col">
            <section className="minimal-card dash-panel">
              <h2 className="dash-panel-title">Register Patient</h2>
              <form onSubmit={handleRegisterPatient} className="dash-form" noValidate>
                <div className="dash-field">
                  <label htmlFor="patient-name">Display Name *</label>
                  <input
                    id="patient-name"
                    type="text"
                    placeholder="e.g. Demo Patient A"
                    value={patientForm.name}
                    onChange={(e) => {
                      setPatientForm((p) => ({ ...p, name: e.target.value }));
                      if (patientError) setPatientError('');
                    }}
                  />
                </div>

                <div className="dash-form-row">
                  <div className="dash-field">
                    <label htmlFor="patient-age">Age</label>
                    <input
                      id="patient-age"
                      type="number"
                      min="0"
                      max="120"
                      placeholder="28"
                      value={patientForm.age}
                      onChange={(e) => setPatientForm((p) => ({ ...p, age: e.target.value }))}
                    />
                  </div>
                  <div className="dash-field">
                    <label htmlFor="patient-gender">Gender</label>
                    <select
                      id="patient-gender"
                      value={patientForm.gender}
                      onChange={(e) => setPatientForm((p) => ({ ...p, gender: e.target.value }))}
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                <div className="dash-field">
                  <label htmlFor="patient-phone">Phone (Optional)</label>
                  <input
                    id="patient-phone"
                    type="tel"
                    placeholder="+91 98XXXXXXXX"
                    value={patientForm.phone}
                    onChange={(e) => setPatientForm((p) => ({ ...p, phone: e.target.value }))}
                  />
                </div>

                {patientError && <p className="auth-error">{patientError}</p>}

                <button type="submit" className="auth-submit-btn">
                  <Plus size={16} />
                  <span>Register Patient</span>
                </button>
              </form>
            </section>

            <section className="minimal-card dash-panel">
              <div className="dash-panel-head">
                <h2>Patient Registry ({filteredPatients.length})</h2>
                <input
                  type="search"
                  placeholder="Filter by name or ID..."
                  value={patientSearch}
                  onChange={(e) => setPatientSearch(e.target.value)}
                  className="dash-inline-search"
                />
              </div>

              {filteredPatients.length === 0 ? (
                <div className="dash-empty-box">
                  <Users size={32} strokeWidth={1.25} />
                  <p>{state.patients.length === 0 ? 'No patients registered yet' : 'No matching patients'}</p>
                  <span>Register a patient on the left to generate a unique ID.</span>
                </div>
              ) : (
                <div className="dash-record-list">
                  {filteredPatients.map((p) => (
                    <div key={p.id} className="dash-record-row">
                      <div>
                        <strong>{p.name}</strong>
                        <span>{p.id} · {p.age} / {p.gender} · {p.phone}</span>
                      </div>
                      <button
                        type="button"
                        className="dash-row-action"
                        onClick={() => {
                          setAptForm((prev) => ({ ...prev, patientId: p.id }));
                          selectTab('Appointments');
                        }}
                      >
                        Book Visit
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {/* APPOINTMENTS TAB */}
        {activeTab === 'Appointments' && (
          <div className="dash-two-col">
            <section className="minimal-card dash-panel">
              <h2 className="dash-panel-title">Schedule Visit (IST)</h2>
              <form onSubmit={handleBookAppointment} className="dash-form" noValidate>
                <div className="dash-field">
                  <label htmlFor="apt-patient">Patient *</label>
                  <select
                    id="apt-patient"
                    value={aptForm.patientId}
                    onChange={(e) => {
                      setAptForm((a) => ({ ...a, patientId: e.target.value }));
                      if (aptError) setAptError('');
                    }}
                  >
                    <option value="">Select registered patient...</option>
                    {state.patients.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.id})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="dash-field">
                  <label htmlFor="apt-doctor">Doctor *</label>
                  <select
                    id="apt-doctor"
                    value={aptForm.doctorId}
                    onChange={(e) => {
                      setAptForm((a) => ({ ...a, doctorId: e.target.value }));
                      if (aptError) setAptError('');
                    }}
                  >
                    {DEMO_DOCTORS.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name} · {d.department}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="dash-field">
                  <label htmlFor="apt-start">Start Time (Asia/Kolkata)</label>
                  <input
                    id="apt-start"
                    type="datetime-local"
                    value={aptForm.startTime}
                    onChange={(e) => {
                      setAptForm((a) => ({ ...a, startTime: e.target.value }));
                      if (aptError) setAptError('');
                    }}
                  />
                </div>

                <div className="dash-field">
                  <label htmlFor="apt-end">End Time (Asia/Kolkata)</label>
                  <input
                    id="apt-end"
                    type="datetime-local"
                    value={aptForm.endTime}
                    onChange={(e) => {
                      setAptForm((a) => ({ ...a, endTime: e.target.value }));
                      if (aptError) setAptError('');
                    }}
                  />
                </div>

                {aptError && <p className="auth-error">{aptError}</p>}

                <button type="submit" className="auth-submit-btn">
                  <CalendarCheck size={16} />
                  <span>Book Appointment</span>
                </button>
              </form>
            </section>

            <section className="minimal-card dash-panel">
              <div className="dash-panel-head">
                <h2>Visit Schedule ({state.appointments.length})</h2>
              </div>

              {state.appointments.length === 0 ? (
                <div className="dash-empty-box">
                  <Calendar size={32} strokeWidth={1.25} />
                  <p>No visits scheduled yet</p>
                  <span>Select a patient and doctor to book the first appointment.</span>
                </div>
              ) : (
                <div className="dash-record-list">
                  {state.appointments.map((apt) => (
                    <div key={apt.id} className="dash-record-row">
                      <div>
                        <strong>{apt.patientName} ({apt.patientId})</strong>
                        <span>
                          {apt.doctorName} · {formatISTDateTime(apt.startTime)}
                        </span>
                      </div>
                      <div className="dash-row-buttons">
                        <span className={`dash-status-pill ${apt.status === 'Cancelled' ? 'muted' : 'active'}`}>
                          {apt.status}
                        </span>
                        {apt.status !== 'Cancelled' && (
                          <>
                            <button
                              type="button"
                              className="dash-row-action"
                              onClick={() => {
                                setSelectedVisitId(apt.id);
                                selectTab('Billing');
                              }}
                            >
                              Bill
                            </button>
                            <button
                              type="button"
                              className="dash-row-danger"
                              onClick={() => handleCancelAppointment(apt.id)}
                            >
                              Cancel
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {/* BILLING TAB */}
        {activeTab === 'Billing' && (
          <div className="dash-two-col">
            <section className="minimal-card dash-panel">
              <h2 className="dash-panel-title">Issue Visit Invoice (INR)</h2>

              {activeAppointments.length === 0 ? (
                <div className="dash-empty-box">
                  <CreditCard size={32} strokeWidth={1.25} />
                  <p>No active visits to bill</p>
                  <span>Schedule an appointment first, then return here to issue an INR bill.</span>
                  <button
                    type="button"
                    className="dash-row-action"
                    style={{ marginTop: '0.75rem' }}
                    onClick={() => selectTab('Appointments')}
                  >
                    Go to Appointments
                  </button>
                </div>
              ) : (
                <form onSubmit={handleIssueInvoice} className="dash-form" noValidate>
                  <div className="dash-field">
                    <label htmlFor="bill-visit">Select Active Visit</label>
                    <select
                      id="bill-visit"
                      value={selectedVisit?.id || ''}
                      onChange={(e) => {
                        setSelectedVisitId(e.target.value);
                        setBillError('');
                      }}
                    >
                      {activeAppointments.map((apt) => (
                        <option key={apt.id} value={apt.id}>
                          {apt.id} · {apt.patientName} ({apt.doctorName})
                        </option>
                      ))}
                    </select>
                  </div>

                  {existingVisitInvoice ? (
                    <div className="dash-existing-invoice">
                      <p>
                        Invoice <strong>{existingVisitInvoice.invoiceNo}</strong> has already been issued for this visit ({formatINR(existingVisitInvoice.total)} · {existingVisitInvoice.status}).
                      </p>
                      <div className="dash-row-buttons">
                        {existingVisitInvoice.status !== 'Paid' && (
                          <button
                            type="button"
                            className="dash-row-action"
                            onClick={() => handleMarkInvoicePaid(existingVisitInvoice.invoiceNo)}
                          >
                            Mark Paid ({formatINR(existingVisitInvoice.total)})
                          </button>
                        )}
                        <Link
                          to={`/bill?invoiceId=${encodeURIComponent(existingVisitInvoice.invoiceNo)}`}
                          className="dash-row-action"
                        >
                          <Printer size={14} /> Open Print Bill
                        </Link>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="dash-bill-items">
                        {billItems.map((item, idx) => (
                          <div key={idx} className="dash-bill-row">
                            <input
                              type="text"
                              placeholder="Item description"
                              value={item.desc}
                              onChange={(e) => handleBillItemChange(idx, 'desc', e.target.value)}
                              aria-label={`Item ${idx + 1} description`}
                            />
                            <input
                              type="number"
                              min="1"
                              step="1"
                              placeholder="Qty"
                              value={item.qty}
                              onChange={(e) => handleBillItemChange(idx, 'qty', e.target.value)}
                              aria-label={`Item ${idx + 1} quantity`}
                            />
                            <input
                              type="number"
                              min="0"
                              step="1"
                              placeholder="₹ Rate"
                              value={item.rate}
                              onChange={(e) => handleBillItemChange(idx, 'rate', e.target.value)}
                              aria-label={`Item ${idx + 1} rate`}
                            />
                            <button
                              type="button"
                              onClick={() => handleRemoveBillRow(idx)}
                              className="dash-icon-btn"
                              aria-label="Remove line item"
                              disabled={billItems.length === 1}
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        ))}
                      </div>

                      <div className="dash-bill-toolbar">
                        <button type="button" onClick={handleAddBillRow} className="dash-text-btn">
                          + Add Line Item
                        </button>
                        <strong>Total: {formatINR(computedPreviewTotal)}</strong>
                      </div>

                      {billError && <p className="auth-error">{billError}</p>}

                      <button type="submit" className="auth-submit-btn">
                        <span>Issue INR Invoice</span>
                        <ArrowRight size={16} />
                      </button>
                    </>
                  )}
                </form>
              )}
            </section>

            <section className="minimal-card dash-panel">
              <div className="dash-panel-head">
                <h2>Issued Invoices ({state.invoices.length})</h2>
                <Link to="/bill" className="dash-text-btn">
                  Sample A4 Bill
                </Link>
              </div>

              {state.invoices.length === 0 ? (
                <div className="dash-empty-box">
                  <Printer size={32} strokeWidth={1.25} />
                  <p>No invoices issued yet</p>
                  <span>Select a visit and add INR items to issue a printable bill.</span>
                </div>
              ) : (
                <div className="dash-record-list">
                  {state.invoices.map((inv) => (
                    <div key={inv.invoiceNo} className="dash-record-row">
                      <div>
                        <strong>{inv.invoiceNo} · {inv.patientName}</strong>
                        <span>
                          {formatINR(inv.total)} · {inv.items.length} item(s) · {inv.doctor}
                        </span>
                      </div>
                      <div className="dash-row-buttons">
                        <span className={`dash-status-pill ${inv.status === 'Paid' ? 'active' : 'warn'}`}>
                          {inv.status}
                        </span>
                        {inv.status !== 'Paid' && (
                          <button
                            type="button"
                            className="dash-row-action"
                            onClick={() => handleMarkInvoicePaid(inv.invoiceNo)}
                          >
                            <CheckCircle2 size={14} /> Record Full Payment
                          </button>
                        )}
                        <Link
                          to={`/bill?invoiceId=${encodeURIComponent(inv.invoiceNo)}`}
                          className="dash-row-action"
                        >
                          <Printer size={14} /> Print
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {/* ANALYTICS TAB */}
        {activeTab === 'Analytics' && (
          <div className="dash-section-stack">
            <div className="dash-kpi-grid">
              <div className="minimal-card dash-kpi-card" style={{ cursor: 'default' }}>
                <span className="dash-kpi-label">Total Billed</span>
                <strong className="dash-kpi-value">
                  {formatINR(state.invoices.reduce((sum, inv) => sum + inv.total, 0))}
                </strong>
              </div>
              <div className="minimal-card dash-kpi-card" style={{ cursor: 'default' }}>
                <span className="dash-kpi-label">Collected</span>
                <strong className="dash-kpi-value">{formatINR(paidRevenue)}</strong>
              </div>
              <div className="minimal-card dash-kpi-card" style={{ cursor: 'default' }}>
                <span className="dash-kpi-label">Outstanding Due</span>
                <strong className="dash-kpi-value">
                  {formatINR(unpaidInvoices.reduce((sum, inv) => sum + inv.due, 0))}
                </strong>
              </div>
              <div className="minimal-card dash-kpi-card" style={{ cursor: 'default' }}>
                <span className="dash-kpi-label">Total Invoices</span>
                <strong className="dash-kpi-value">{state.invoices.length}</strong>
              </div>
            </div>

            <section className="minimal-card dash-panel">
              <div className="dash-panel-head">
                <h2>Doctor Activity &amp; Billing Summary</h2>
                <span className="dash-pill-muted">Derived from active workspace records</span>
              </div>

              {activeAppointments.length === 0 && state.invoices.length === 0 ? (
                <div className="dash-empty-box">
                  <TrendingUp size={32} strokeWidth={1.25} />
                  <p>No operational records yet</p>
                  <span>Schedule visits and issue invoices to populate live analytics.</span>
                </div>
              ) : (
                <div style={{ width: '100%', height: 280 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={doctorChartData} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="doctor" stroke="#64748b" fontSize={12} />
                      <YAxis stroke="#64748b" fontSize={12} allowDecimals={false} />
                      <Tooltip />
                      <Bar dataKey="visits" name="Active Visits" fill="#1abc9c" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </section>
          </div>
        )}

        {/* SETTINGS TAB */}
        {activeTab === 'Settings' && (
          <section className="minimal-card dash-panel" style={{ maxWidth: '640px' }}>
            <h2 className="dash-panel-title">Hospital Workspace Settings</h2>
            <div className="dash-settings-list">
              <div>
                <span>Hospital Name</span>
                <strong>{state.hospital.name}</strong>
              </div>
              <div>
                <span>Address</span>
                <strong>{state.hospital.address}</strong>
              </div>
              <div>
                <span>Billing Email</span>
                <strong>{state.hospital.email}</strong>
              </div>
              <div>
                <span>Timezone &amp; Currency</span>
                <strong>{state.hospital.timezone} · INR (₹)</strong>
              </div>
              <div>
                <span>Current Session Role</span>
                <strong>{session.role} (Demo Mode)</strong>
              </div>
            </div>

            <div className="dash-settings-actions">
              <button type="button" onClick={handleResetDemo} className="dash-row-danger">
                <RotateCcw size={15} /> Reset Demo Records
              </button>
              <button type="button" onClick={handleSignOut} className="dash-row-action">
                <LogOut size={15} /> Sign Out Demo
              </button>
            </div>
          </section>
        )}
      </main>
    </div>
  );
};

export default Dashboard;
