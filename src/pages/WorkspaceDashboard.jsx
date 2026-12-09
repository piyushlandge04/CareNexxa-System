import React, { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  IndianRupee,
  LayoutDashboard,
  LogOut,
  Menu,
  Play,
  Printer,
  Stethoscope,
  UserCheck,
  UserPlus,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { hydrateClinicFromSupabase } from '../lib/supabaseSync';
import {
  appendAuditLog,
  cacheTenantFromCloud,
  clearSession,
  computeInvoiceTotals,
  formatINRFromPaise,
  getSession,
  loadTenantData,
  rupeesToPaise,
  saveTenantData,
} from '../store/clinicStore';
import DoctorOpdWorkspace from '../components/DoctorOpdWorkspace';
import RxPrintModal from '../components/RxPrintModal';
import { formatTokenNumber } from '../utils/opdClinical';

const WORKSPACE_MENU = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'frontdesk', label: 'Front Desk', icon: ClipboardList },
  { id: 'doctor', label: 'Doctor OPD', icon: Stethoscope },
  { id: 'billing', label: 'Billing & Payments', icon: IndianRupee },
];

const WorkspaceDashboard = () => {
  const navigate = useNavigate();
  const [session] = useState(() => getSession());
  const [data, setData] = useState(() => (session ? loadTenantData(session) : null));
  const [activeTab, setActiveTab] = useState('overview');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [soloMode, setSoloMode] = useState(false);
  const [msg, setMsg] = useState('');
  const [rxModalPayload, setRxModalPayload] = useState(null);

  const [patientForm, setPatientForm] = useState({
    name: '',
    age: '',
    gender: 'Male',
    village: '',
    mobile: '',
    allergies: '',
  });

  const [visitForm, setVisitForm] = useState({
    patientId: data?.patients[0]?.id || '',
    date: new Date().toISOString().slice(0, 10),
    start: '10:00',
    end: '10:20',
    visitType: 'New',
    bp: '',
    temp: '',
    pulse: '',
    spo2: '',
    weight: '',
    rbs: '',
  });

  const [activeVisitId, setActiveVisitId] = useState(
    data?.visits.find((v) => v.status !== 'CANCELLED' && v.status !== 'COMPLETED')?.id || ''
  );

  useEffect(() => {
    document.title = 'CareNexxa — Essential Clinic Workspace';
    return () => {
      document.title = 'CareNexxa — Modern Hospital Management';
    };
  }, []);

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

  const metrics = useMemo(() => {
    if (!data) {
      return {
        patients: 0,
        waiting: 0,
        completed: 0,
        todayCollectedPaise: 0,
        duePaise: 0,
      };
    }
    const todayStr = new Date().toISOString().slice(0, 10);
    const waiting = data.visits.filter(
      (v) => v.status === 'WAITING' || v.status === 'IN_CONSULTATION'
    ).length;
    const completed = data.visits.filter(
      (v) => v.status === 'COMPLETED' || v.status === 'CONSULTED'
    ).length;
    let todayCollectedPaise = 0;
    let duePaise = 0;
    data.invoices.forEach((inv) => {
      const t = computeInvoiceTotals(inv);
      const effectivePaidDate = inv.paidDate || inv.date;
      if (effectivePaidDate === todayStr) {
        todayCollectedPaise += t.paidPaise;
      }
      duePaise += t.duePaise;
    });
    return {
      patients: data.patients.length,
      waiting,
      completed,
      todayCollectedPaise,
      duePaise,
    };
  }, [data]);

  if (!session || !data) {
    return <Navigate to="/login" replace />;
  }

  if (data.subscription?.status !== 'Active') {
    return <Navigate to="/account/subscription" replace />;
  }

  const doctor = data.doctors[0] || {
    id: 'DOC-01',
    name: session.ownerName || 'Owner Doctor',
    qualification: 'MBBS',
    dept: 'General Medicine',
    feePaise: rupeesToPaise(500),
  };

  const persist = (nextData) => {
    setData(nextData);
    saveTenantData(data.tenantId, nextData);
  };

  const selectTab = (tabId) => {
    setActiveTab(tabId);
    setMobileOpen(false);
  };

  const handleSignOut = () => {
    clearSession();
    navigate('/login', { replace: true });
  };

  /* FRONT DESK: Register Patient */
  const handleRegisterPatient = (e) => {
    e.preventDefault();
    if (!patientForm.name.trim() || !/^\d{10}$/.test(patientForm.mobile.trim())) {
      setMsg('Enter patient name and a valid 10-digit mobile number.');
      return;
    }

    const newPat = {
      id: `PAT-${1001 + data.patients.length}`,
      name: patientForm.name.trim(),
      age: Number(patientForm.age) || 30,
      gender: patientForm.gender,
      village: patientForm.village.trim() || 'Local',
      mobile: patientForm.mobile.trim(),
      allergies: patientForm.allergies.trim() || 'None known',
      chronicConditions: [],
      bloodGroup: 'Unknown',
      habits: [],
      pregnancyLactation: 'Not Applicable',
      registeredAt: new Date().toISOString().slice(0, 10),
      archived: false,
    };

    const nextData = appendAuditLog(
      { ...data, patients: [newPat, ...data.patients] },
      session.email,
      'PATIENT_REGISTERED',
      `${newPat.name} (${newPat.id})`
    );
    persist(nextData);
    setVisitForm((p) => ({ ...p, patientId: newPat.id }));
    setPatientForm({
      name: '',
      age: '',
      gender: 'Male',
      village: '',
      mobile: '',
      allergies: '',
    });
    setMsg(`Front Desk: Registered ${newPat.name} (${newPat.id}).`);
  };

  /* FRONT DESK: Book Visit & Generate Token */
  const handleBookVisit = (e) => {
    e.preventDefault();
    if (!visitForm.patientId) {
      setMsg('Register or select a patient first.');
      return;
    }
    if (visitForm.end <= visitForm.start) {
      setMsg('End time must be after start time.');
      return;
    }
    const conflict = data.visits.some(
      (v) =>
        v.status !== 'CANCELLED' &&
        v.date === visitForm.date &&
        visitForm.start < v.end &&
        visitForm.end > v.start
    );
    if (conflict) {
      setMsg('This IST slot overlaps an active visit.');
      return;
    }

    const seqNum = data.visits.length + 1;
    const tokenNo = `#${String(seqNum).padStart(2, '0')}`;
    const newVisit = {
      id: `VIS-${2001 + data.visits.length}`,
      tokenNo,
      tokenOrder: seqNum,
      patientId: visitForm.patientId,
      doctorId: doctor.id,
      date: visitForm.date,
      start: visitForm.start,
      end: visitForm.end,
      visitType: visitForm.visitType || 'New',
      createdAt: new Date().toISOString(),
      status: 'WAITING',
      vitals: {
        bp: visitForm.bp.trim(),
        temp: visitForm.temp.trim(),
        pulse: visitForm.pulse.trim(),
        spo2: visitForm.spo2.trim(),
        weight: visitForm.weight.trim(),
        rbs: visitForm.rbs.trim(),
      },
    };

    const nextData = appendAuditLog(
      { ...data, visits: [newVisit, ...data.visits] },
      session.email,
      'VISIT_CREATED',
      `${tokenNo} (${newVisit.id}) added to Doctor queue`
    );
    persist(nextData);
    setActiveVisitId(newVisit.id);
    setVisitForm((p) => ({
      ...p,
      bp: '',
      temp: '',
      pulse: '',
      spo2: '',
      weight: '',
      rbs: '',
    }));
    setMsg(`Token ${tokenNo} booked and added to Doctor OPD queue.`);
  };

  const handleCancelVisit = (visitId) => {
    const updated = data.visits.map((v) =>
      v.id === visitId ? { ...v, status: 'CANCELLED' } : v
    );
    persist(
      appendAuditLog(
        { ...data, visits: updated },
        session.email,
        'VISIT_CANCELLED',
        `Cancelled ${visitId}`
      )
    );
    setMsg(`Cancelled ${visitId} and released slot.`);
  };

  /* Start Consultation from Overview */
  const handleStartConsultation = (visit) => {
    const updated = data.visits.map((v) =>
      v.id === visit.id ? { ...v, status: 'IN_CONSULTATION' } : v
    );
    persist(
      appendAuditLog(
        { ...data, visits: updated },
        session.email,
        'CONSULTATION_STARTED',
        `Doctor started ${visit.id}`
      )
    );
    setActiveVisitId(visit.id);
    selectTab('doctor');
  };

  /* BILLING: Record Payment */
  const handleMarkPaid = (invoiceId, method = 'UPI') => {
    const todayStr = new Date().toISOString().slice(0, 10);
    const updatedInvoices = data.invoices.map((inv) => {
      if (inv.id !== invoiceId) return inv;
      const totals = computeInvoiceTotals(inv);
      return {
        ...inv,
        paidPaise: totals.finalPaise,
        paymentStatus: 'Paid',
        paymentMethod: method,
        paidDate: todayStr,
      };
    });
    persist(
      appendAuditLog(
        { ...data, invoices: updatedInvoices },
        session.email,
        'INVOICE_PAID',
        `Marked ${invoiceId} as Paid (${method})`
      )
    );
    setMsg(`Payment recorded for ${invoiceId}.`);
  };

  const handleModalNextPatient = () => {
    setRxModalPayload(null);
    const waiting = data.visits.filter(
      (v) => v.status === 'WAITING' || v.status === 'IN_CONSULTATION'
    );
    const emergencyFirst = [...waiting].sort((a, b) => {
      if (a.visitType === 'Emergency' && b.visitType !== 'Emergency') return -1;
      if (b.visitType === 'Emergency' && a.visitType !== 'Emergency') return 1;
      return (a.tokenOrder || 0) - (b.tokenOrder || 0);
    });
    const next = emergencyFirst[0];
    if (next) {
      if (next.status === 'WAITING') {
        const updated = data.visits.map((v) =>
          v.id === next.id ? { ...v, status: 'IN_CONSULTATION' } : v
        );
        persist({ ...data, visits: updated });
      }
      setActiveVisitId(next.id);
    } else {
      setActiveVisitId('');
      setMsg('All queued consultations are completed.');
    }
  };

  const activeTitle = WORKSPACE_MENU.find((m) => m.id === activeTab)?.label || 'Overview';
  const isDoctorOpd = activeTab === 'doctor';

  return (
    <>
      <div className="portal-shell">
        {mobileOpen && (
          <div
            className="portal-backdrop no-print"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
        )}

        {/* Fixed Left Workspace Sidebar (240px) */}
        <aside className={`portal-sidebar no-print ${mobileOpen ? 'open' : ''}`}>
          <div className="portal-sidebar-head">
            <Link to="/workspace/dashboard" className="portal-brand">
              <img src="/logo.png" alt="CareNexxa logo" className="portal-logo" />
              <span>CareNexxa</span>
            </Link>
            <button
              type="button"
              className="portal-close-btn"
              onClick={() => setMobileOpen(false)}
              aria-label="Close workspace menu"
            >
              <X size={18} />
            </button>
          </div>

          <nav className="portal-nav" aria-label="Clinic Workspace">
            {WORKSPACE_MENU.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectTab(item.id)}
                  className={`portal-nav-link ${activeTab === item.id ? 'active' : ''}`}
                >
                  <Icon size={17} />
                  <span>{item.label}</span>
                </button>
              );
            })}

            <Link to="/account" className="portal-nav-link">
              <ArrowLeft size={17} />
              <span>Customer Portal</span>
            </Link>
          </nav>

          <div className="portal-sidebar-foot">
            <button type="button" onClick={handleSignOut} className="portal-nav-link signout">
              <LogOut size={17} />
              <span>Sign Out</span>
            </button>
          </div>
        </aside>

        {/* Main Content Area */}
        <div className="portal-body no-print">
          <header className="portal-header">
            <div className="portal-header-left">
              <button
                type="button"
                className="portal-menu-btn"
                onClick={() => setMobileOpen(true)}
                aria-label="Open workspace menu"
              >
                <Menu size={20} />
              </button>
              <div>
                <strong>
                  {activeTitle} · {data.settings.clinicName}
                </strong>
                <span>Essential ₹999 · Front Desk &amp; Doctor Unified Workspace</span>
              </div>
            </div>

            <div className="portal-header-right">
              <button
                type="button"
                role="switch"
                aria-checked={soloMode}
                onClick={() => {
                  const next = !soloMode;
                  setSoloMode(next);
                  setMsg(
                    next
                      ? 'Solo Mode ON: Quick-add walk-in patients directly inside Doctor OPD.'
                      : 'Solo Mode OFF: Standard Front Desk -> Doctor queue flow.'
                  );
                }}
                className={`solo-mode-toggle ${soloMode ? 'on' : ''}`}
                title="When ON, quick-add walk-in patients directly from Doctor OPD"
              >
                <UserCheck size={14} />
                <span>Solo Mode</span>
                <span className="solo-pill-track" aria-hidden="true">
                  <span className="solo-pill-thumb" />
                </span>
              </button>
            </div>
          </header>

          <main className={`portal-content ${isDoctorOpd ? 'opd-mode' : ''}`}>
            {/* KPI Strip */}
            <div className={`portal-kpi-row ${isDoctorOpd ? 'compact' : ''}`}>
              <div className="portal-card portal-kpi">
                <Users size={18} />
                <div>
                  <span>Patients</span>
                  <strong>{metrics.patients}</strong>
                </div>
              </div>
              <div className="portal-card portal-kpi">
                <CalendarClock size={18} />
                <div>
                  <span>Waiting / Active</span>
                  <strong>{metrics.waiting}</strong>
                </div>
              </div>
              <div className="portal-card portal-kpi">
                <Stethoscope size={18} />
                <div>
                  <span>Completed OPD</span>
                  <strong>{metrics.completed}</strong>
                </div>
              </div>
              <div className="portal-card portal-kpi">
                <IndianRupee size={18} />
                <div>
                  <span>Today&apos;s Collection</span>
                  <strong>{formatINRFromPaise(metrics.todayCollectedPaise)}</strong>
                </div>
              </div>
            </div>

            {msg && (
              <div className={`portal-alert success ${isDoctorOpd ? 'compact' : ''}`} role="status">
                <CheckCircle2 size={15} />
                <span>{msg}</span>
                <button
                  type="button"
                  className="opd-alert-dismiss"
                  onClick={() => setMsg('')}
                  aria-label="Dismiss message"
                >
                  <X size={14} />
                </button>
              </div>
            )}

            {/* OVERVIEW */}
            {activeTab === 'overview' && (
              <div className="portal-two-col">
                <div className="portal-card">
                  <h2>Front Desk &amp; Doctor Queue</h2>
                  {data.visits.length === 0 ? (
                    <p className="portal-muted">
                      No visits yet. Use Front Desk to register a patient &amp; book a slot.
                    </p>
                  ) : (
                    <div className="portal-list">
                      {data.visits.slice(0, 5).map((v, idx) => {
                        const pat = data.patients.find((p) => p.id === v.patientId);
                        return (
                          <div key={v.id} className="portal-list-row">
                            <div>
                              <strong>
                                {formatTokenNumber(v.tokenNo, idx + 1)} · {pat?.name || v.patientId}
                              </strong>
                              <span>
                                {v.visitType || 'New'} · {v.date} ({v.start}–{v.end} IST) · {v.status}
                              </span>
                            </div>
                            {v.status === 'WAITING' && (
                              <button
                                type="button"
                                className="portal-btn-primary"
                                onClick={() => handleStartConsultation(v)}
                              >
                                <Play size={13} />
                                <span>Consult</span>
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="portal-card">
                  <h2>Quick Workflow</h2>
                  <div className="portal-quick-links">
                    <button
                      type="button"
                      className="portal-btn-outline"
                      onClick={() => selectTab('frontdesk')}
                    >
                      1. Front Desk: Register Patient &amp; Book Token
                    </button>
                    <button
                      type="button"
                      className="portal-btn-outline"
                      onClick={() => selectTab('doctor')}
                    >
                      2. Doctor OPD: Rapid Consultation &amp; Smart Rx
                    </button>
                    <button
                      type="button"
                      className="portal-btn-outline"
                      onClick={() => selectTab('billing')}
                    >
                      3. Billing &amp; Payments: Collect INR &amp; Print Receipt
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* FRONT DESK INTAKE & BOOKING */}
            {activeTab === 'frontdesk' && (
              <div className="portal-two-col">
                <form onSubmit={handleRegisterPatient} className="portal-card portal-form">
                  <h2>1. Front Desk — Register Patient</h2>
                  <div className="portal-field">
                    <label>Patient Full Name *</label>
                    <input
                      type="text"
                      placeholder="Full Name"
                      value={patientForm.name}
                      onChange={(e) => setPatientForm((p) => ({ ...p, name: e.target.value }))}
                    />
                  </div>
                  <div className="portal-two-col-tight">
                    <div className="portal-field">
                      <label>Age</label>
                      <input
                        type="number"
                        min="0"
                        max="120"
                        placeholder="30"
                        value={patientForm.age}
                        onChange={(e) => setPatientForm((p) => ({ ...p, age: e.target.value }))}
                      />
                    </div>
                    <div className="portal-field">
                      <label>Gender</label>
                      <select
                        value={patientForm.gender}
                        onChange={(e) => setPatientForm((p) => ({ ...p, gender: e.target.value }))}
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>
                  <div className="portal-two-col-tight">
                    <div className="portal-field">
                      <label>Mobile (10 digits) *</label>
                      <input
                        type="tel"
                        inputMode="numeric"
                        maxLength={10}
                        placeholder="9876543210"
                        value={patientForm.mobile}
                        onChange={(e) =>
                          setPatientForm((p) => ({
                            ...p,
                            mobile: e.target.value.replace(/\D/g, '').slice(0, 10),
                          }))
                        }
                      />
                    </div>
                    <div className="portal-field">
                      <label>Village / Area</label>
                      <input
                        type="text"
                        placeholder="e.g. Khed / Shirur"
                        value={patientForm.village}
                        onChange={(e) => setPatientForm((p) => ({ ...p, village: e.target.value }))}
                      />
                    </div>
                  </div>
                  <div className="portal-field">
                    <label>Known Allergies</label>
                    <input
                      type="text"
                      placeholder="None / Penicillin..."
                      value={patientForm.allergies}
                      onChange={(e) =>
                        setPatientForm((p) => ({ ...p, allergies: e.target.value }))
                      }
                    />
                  </div>
                  <button type="submit" className="portal-btn-primary">
                    <UserPlus size={15} />
                    <span>Register Patient</span>
                  </button>
                </form>

                <form onSubmit={handleBookVisit} className="portal-card portal-form">
                  <h2>2. Front Desk — Book Visit &amp; Token</h2>
                  <div className="portal-two-col-tight">
                    <div className="portal-field">
                      <label>Select Patient</label>
                      <select
                        value={visitForm.patientId}
                        onChange={(e) =>
                          setVisitForm((p) => ({ ...p, patientId: e.target.value }))
                        }
                      >
                        <option value="">Choose patient...</option>
                        {data.patients.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.id} — {p.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="portal-field">
                      <label>Visit Type</label>
                      <select
                        value={visitForm.visitType}
                        onChange={(e) =>
                          setVisitForm((p) => ({ ...p, visitType: e.target.value }))
                        }
                      >
                        <option value="New">New</option>
                        <option value="Follow-up">Follow-up</option>
                        <option value="Emergency">Emergency (Pin Top)</option>
                      </select>
                    </div>
                  </div>

                  <div className="portal-field">
                    <label>Date</label>
                    <input
                      type="date"
                      value={visitForm.date}
                      onChange={(e) => setVisitForm((p) => ({ ...p, date: e.target.value }))}
                    />
                  </div>
                  <div className="portal-two-col-tight">
                    <div className="portal-field">
                      <label>Start (IST)</label>
                      <input
                        type="time"
                        value={visitForm.start}
                        onChange={(e) => setVisitForm((p) => ({ ...p, start: e.target.value }))}
                      />
                    </div>
                    <div className="portal-field">
                      <label>End (IST)</label>
                      <input
                        type="time"
                        value={visitForm.end}
                        onChange={(e) => setVisitForm((p) => ({ ...p, end: e.target.value }))}
                      />
                    </div>
                  </div>

                  <div className="portal-two-col-tight">
                    <div className="portal-field">
                      <label>Triage BP / Temp (Optional)</label>
                      <div className="portal-two-col-tight">
                        <input
                          type="text"
                          placeholder="BP 120/80"
                          value={visitForm.bp}
                          onChange={(e) => setVisitForm((p) => ({ ...p, bp: e.target.value }))}
                        />
                        <input
                          type="text"
                          placeholder="Temp °F"
                          value={visitForm.temp}
                          onChange={(e) => setVisitForm((p) => ({ ...p, temp: e.target.value }))}
                        />
                      </div>
                    </div>
                    <div className="portal-field">
                      <label>Pulse / SpO2 / Wt (Optional)</label>
                      <div className="portal-two-col-tight">
                        <input
                          type="text"
                          placeholder="Pulse"
                          value={visitForm.pulse}
                          onChange={(e) => setVisitForm((p) => ({ ...p, pulse: e.target.value }))}
                        />
                        <input
                          type="text"
                          placeholder="SpO2 %"
                          value={visitForm.spo2}
                          onChange={(e) => setVisitForm((p) => ({ ...p, spo2: e.target.value }))}
                        />
                      </div>
                    </div>
                  </div>

                  <button type="submit" className="portal-btn-primary">
                    <CalendarClock size={15} />
                    <span>Book Slot &amp; Generate Token</span>
                  </button>

                  {data.visits.length > 0 && (
                    <div className="portal-list" style={{ marginTop: '0.5rem' }}>
                      {data.visits.slice(0, 3).map((v, idx) => (
                        <div key={v.id} className="portal-list-row">
                          <span>
                            {formatTokenNumber(v.tokenNo, idx + 1)} ({v.visitType || 'New'} ·{' '}
                            {v.start}–{v.end}) · {v.status}
                          </span>
                          {v.status === 'WAITING' && (
                            <button
                              type="button"
                              className="portal-btn-outline"
                              onClick={() => handleCancelVisit(v.id)}
                            >
                              <XCircle size={13} />
                              <span>Cancel</span>
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </form>
              </div>
            )}

            {/* DOCTOR OPD — HIGH-SPEED 3-COLUMN CONSULTATION WORKSPACE */}
            {activeTab === 'doctor' && (
              <DoctorOpdWorkspace
                data={data}
                doctor={doctor}
                session={session}
                soloMode={soloMode}
                activeVisitId={activeVisitId}
                setActiveVisitId={setActiveVisitId}
                persist={persist}
                setMsg={setMsg}
                onOpenRxPrint={(consultRecord, patient) =>
                  setRxModalPayload({ consultRecord, patient })
                }
              />
            )}

            {/* BILLING & PAYMENTS */}
            {activeTab === 'billing' && (
              <div className="portal-card">
                <h2>Billing &amp; Payments</h2>
                {data.invoices.length === 0 ? (
                  <p className="portal-muted">
                    No invoices yet. Complete a consultation to generate an invoice.
                  </p>
                ) : (
                  <div className="portal-list">
                    {data.invoices.map((inv) => {
                      const totals = computeInvoiceTotals(inv);
                      const pat = data.patients.find((p) => p.id === inv.patientId);
                      return (
                        <div key={inv.id} className="portal-list-row">
                          <div>
                            <strong>
                              {inv.id} · {pat?.name || inv.patientId}
                            </strong>
                            <span>
                              {formatINRFromPaise(totals.finalPaise)} · {inv.paymentStatus}
                              {inv.inHouseMedicineDispensed ? ' · In-House Meds Dispensed' : ''}
                            </span>
                          </div>
                          <div className="portal-row-actions">
                            {inv.paymentStatus !== 'Paid' && (
                              <>
                                <button
                                  type="button"
                                  className="portal-btn-primary"
                                  onClick={() => handleMarkPaid(inv.id, 'UPI')}
                                >
                                  Collect UPI
                                </button>
                                <button
                                  type="button"
                                  className="portal-btn-outline"
                                  onClick={() => handleMarkPaid(inv.id, 'Cash')}
                                >
                                  Collect Cash
                                </button>
                              </>
                            )}
                            <Link
                              to={`/hospital/bill?invoiceId=${inv.id}`}
                              className="portal-btn-outline"
                            >
                              <Printer size={14} />
                              <span>Print Bill</span>
                            </Link>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </main>
        </div>
      </div>

      {rxModalPayload && (
        <RxPrintModal
          consultRecord={rxModalPayload.consultRecord}
          patient={rxModalPayload.patient}
          doctor={doctor}
          clinicSettings={data.settings}
          onClose={() => setRxModalPayload(null)}
          onGoToBilling={() => {
            setRxModalPayload(null);
            selectTab('billing');
          }}
          onNextPatient={handleModalNextPatient}
        />
      )}
    </>
  );
};

export default WorkspaceDashboard;
