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
  UserPlus,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import {
  appendAuditLog,
  clearSession,
  computeInvoiceTotals,
  formatINRFromPaise,
  getSession,
  loadTenantData,
  paiseToRupees,
  rupeesToPaise,
  saveTenantData,
} from '../store/clinicStore';

const WORKSPACE_MENU = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'frontdesk', label: 'Front Desk', icon: ClipboardList },
  { id: 'doctor', label: 'Doctor OPD', icon: Stethoscope },
  { id: 'billing', label: 'INR Billing', icon: IndianRupee },
];

const WorkspaceDashboard = () => {
  const navigate = useNavigate();
  const [session] = useState(() => getSession());
  const [data, setData] = useState(() => (session ? loadTenantData(session) : null));
  const [activeTab, setActiveTab] = useState('overview');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [msg, setMsg] = useState('');

  const [patientForm, setPatientForm] = useState({
    name: '',
    age: '',
    gender: 'Male',
    mobile: '',
    allergies: '',
  });

  const [visitForm, setVisitForm] = useState({
    patientId: data?.patients[0]?.id || '',
    date: new Date().toISOString().slice(0, 10),
    start: '10:00',
    end: '10:20',
  });

  const [activeVisitId, setActiveVisitId] = useState(
    data?.visits.find((v) => v.status !== 'CANCELLED' && v.status !== 'COMPLETED')?.id || ''
  );

  const [consultForm, setConsultForm] = useState({
    chiefComplaints: '',
    bp: '',
    pulse: '',
    temp: '',
    diagnosis: '',
    treatmentPlan: '',
    feeRupees: '500',
  });

  useEffect(() => {
    document.title = 'CareNexxa — Essential Clinic Workspace';
    return () => {
      document.title = 'CareNexxa — Modern Hospital Management';
    };
  }, []);

  const metrics = useMemo(() => {
    if (!data) {
      return { patients: 0, waiting: 0, completed: 0, collectedPaise: 0, duePaise: 0 };
    }
    const waiting = data.visits.filter(
      (v) => v.status === 'WAITING' || v.status === 'IN_CONSULTATION'
    ).length;
    const completed = data.visits.filter(
      (v) => v.status === 'COMPLETED' || v.status === 'CONSULTED'
    ).length;
    let collectedPaise = 0;
    let duePaise = 0;
    data.invoices.forEach((inv) => {
      const t = computeInvoiceTotals(inv);
      collectedPaise += t.paidPaise;
      duePaise += t.duePaise;
    });
    return {
      patients: data.patients.length,
      waiting,
      completed,
      collectedPaise,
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
      mobile: patientForm.mobile.trim(),
      allergies: patientForm.allergies.trim() || 'None known',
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
    setPatientForm({ name: '', age: '', gender: 'Male', mobile: '', allergies: '' });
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

    const tokenNo = `T-${String(data.visits.length + 1).padStart(2, '0')}`;
    const newVisit = {
      id: `VIS-${2001 + data.visits.length}`,
      tokenNo,
      patientId: visitForm.patientId,
      doctorId: doctor.id,
      date: visitForm.date,
      start: visitForm.start,
      end: visitForm.end,
      status: 'WAITING',
    };

    const nextData = appendAuditLog(
      { ...data, visits: [newVisit, ...data.visits] },
      session.email,
      'VISIT_CREATED',
      `${tokenNo} (${newVisit.id}) added to Doctor queue`
    );
    persist(nextData);
    setActiveVisitId(newVisit.id);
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

  /* DOCTOR OPD: Start & Complete Consultation */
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
    setConsultForm((p) => ({
      ...p,
      feeRupees: String(paiseToRupees(doctor.feePaise || 50000)),
    }));
    selectTab('doctor');
  };

  const handleCompleteConsultation = (e) => {
    e.preventDefault();
    const visit = data.visits.find((v) => v.id === activeVisitId);
    if (!visit) {
      setMsg('Select an active visit in the Doctor queue first.');
      return;
    }
    if (!consultForm.chiefComplaints.trim()) {
      setMsg('Enter Chief Complaints before completing consultation.');
      return;
    }

    const consultRecord = {
      id: `CON-${Date.now().toString().slice(-5)}`,
      visitId: visit.id,
      patientId: visit.patientId,
      doctorId: doctor.id,
      date: visit.date,
      chiefComplaints: consultForm.chiefComplaints.trim(),
      vitals: {
        bp: consultForm.bp.trim(),
        pulse: consultForm.pulse.trim(),
        temp: consultForm.temp.trim(),
      },
      diagnosis: consultForm.diagnosis.trim(),
      treatmentPlan: consultForm.treatmentPlan.trim(),
    };

    const updatedVisits = data.visits.map((v) =>
      v.id === visit.id ? { ...v, status: 'COMPLETED' } : v
    );

    let nextInvoices = data.invoices;
    if (!data.invoices.some((inv) => inv.visitId === visit.id)) {
      const feePaise = rupeesToPaise(consultForm.feeRupees);
      const invId = `${data.settings.invoicePrefix || 'HOSP-2026-'}${String(
        data.invoices.length + 1
      ).padStart(3, '0')}`;
      nextInvoices = [
        {
          id: invId,
          visitId: visit.id,
          patientId: visit.patientId,
          doctorId: doctor.id,
          date: new Date().toISOString().slice(0, 10),
          lifecycle: 'Confirmed',
          paymentStatus: 'Unpaid',
          items: [{ desc: 'OPD Consultation', qty: 1, unitPricePaise: feePaise }],
          discountPaise: 0,
          taxPaise: 0,
          paidPaise: 0,
        },
        ...data.invoices,
      ];
    }

    persist(
      appendAuditLog(
        {
          ...data,
          consultations: [consultRecord, ...data.consultations],
          visits: updatedVisits,
          invoices: nextInvoices,
        },
        session.email,
        'CONSULTATION_COMPLETED',
        `Completed ${visit.id} and generated INR invoice draft`
      )
    );
    setConsultForm({
      chiefComplaints: '',
      bp: '',
      pulse: '',
      temp: '',
      diagnosis: '',
      treatmentPlan: '',
      feeRupees: '500',
    });
    setMsg(`Consultation completed for ${visit.id}. Invoice ready in Billing.`);
    selectTab('billing');
  };

  /* BILLING: Record Payment */
  const handleMarkPaid = (invoiceId, method = 'UPI') => {
    const updatedInvoices = data.invoices.map((inv) => {
      if (inv.id !== invoiceId) return inv;
      const totals = computeInvoiceTotals(inv);
      return { ...inv, paidPaise: totals.finalPaise, paymentStatus: 'Paid' };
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

  const activeConsultVisit = data.visits.find((v) => v.id === activeVisitId);
  const activeConsultPatient = activeConsultVisit
    ? data.patients.find((p) => p.id === activeConsultVisit.patientId)
    : null;

  const activeTitle = WORKSPACE_MENU.find((m) => m.id === activeTab)?.label || 'Overview';

  return (
    <div className="portal-shell">
      {mobileOpen && (
        <div
          className="portal-backdrop"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Fixed Left Workspace Sidebar (240px) */}
      <aside className={`portal-sidebar ${mobileOpen ? 'open' : ''}`}>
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

          <Link to="/hospital/bill" className="portal-nav-link">
            <Printer size={17} />
            <span>A5 / A4 Print</span>
          </Link>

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
      <div className="portal-body">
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
              <strong>{activeTitle} · {data.settings.clinicName}</strong>
              <span>Essential ₹999 · Front Desk &amp; Doctor Unified Workspace</span>
            </div>
          </div>

          <div className="portal-header-right">
            <Link to="/hospital/bill" className="portal-btn-outline">
              <Printer size={15} />
              <span>A5 / A4 Print</span>
            </Link>
          </div>
        </header>

        <main className="portal-content">
          {/* KPI Strip */}
          <div className="portal-kpi-row">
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
                <span>Collected INR</span>
                <strong>{formatINRFromPaise(metrics.collectedPaise)}</strong>
              </div>
            </div>
          </div>

          {msg && (
            <div className="portal-alert success" role="status">
              <CheckCircle2 size={16} />
              <span>{msg}</span>
            </div>
          )}

          {/* OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="portal-two-col">
              <div className="portal-card">
                <h2>Front Desk &amp; Doctor Queue</h2>
                {data.visits.length === 0 ? (
                  <p className="portal-muted">No visits yet. Use Front Desk to register a patient &amp; book a slot.</p>
                ) : (
                  <div className="portal-list">
                    {data.visits.slice(0, 5).map((v) => {
                      const pat = data.patients.find((p) => p.id === v.patientId);
                      return (
                        <div key={v.id} className="portal-list-row">
                          <div>
                            <strong>{v.tokenNo} · {pat?.name || v.patientId}</strong>
                            <span>{v.date} ({v.start}–{v.end} IST) · {v.status}</span>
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
                  <button type="button" className="portal-btn-outline" onClick={() => selectTab('frontdesk')}>
                    1. Front Desk: Register Patient &amp; Book Token
                  </button>
                  <button type="button" className="portal-btn-outline" onClick={() => selectTab('doctor')}>
                    2. Doctor OPD: Record Vitals &amp; Complete Visit
                  </button>
                  <button type="button" className="portal-btn-outline" onClick={() => selectTab('billing')}>
                    3. Billing: Collect INR Payment &amp; Print A5/A4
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
                </div>
                <div className="portal-field">
                  <label>Known Allergies</label>
                  <input
                    type="text"
                    placeholder="None / Penicillin..."
                    value={patientForm.allergies}
                    onChange={(e) => setPatientForm((p) => ({ ...p, allergies: e.target.value }))}
                  />
                </div>
                <button type="submit" className="portal-btn-primary">
                  <UserPlus size={15} />
                  <span>Register Patient</span>
                </button>
              </form>

              <form onSubmit={handleBookVisit} className="portal-card portal-form">
                <h2>2. Front Desk — Book Visit &amp; Token</h2>
                <div className="portal-field">
                  <label>Select Patient</label>
                  <select
                    value={visitForm.patientId}
                    onChange={(e) => setVisitForm((p) => ({ ...p, patientId: e.target.value }))}
                  >
                    <option value="">Choose patient...</option>
                    {data.patients.map((p) => (
                      <option key={p.id} value={p.id}>{p.id} — {p.name}</option>
                    ))}
                  </select>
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
                <button type="submit" className="portal-btn-primary">
                  <CalendarClock size={15} />
                  <span>Book Slot &amp; Generate Token</span>
                </button>

                {data.visits.length > 0 && (
                  <div className="portal-list" style={{ marginTop: '0.5rem' }}>
                    {data.visits.slice(0, 3).map((v) => (
                      <div key={v.id} className="portal-list-row">
                        <span>{v.tokenNo} ({v.start}–{v.end}) · {v.status}</span>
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

          {/* DOCTOR OPD */}
          {activeTab === 'doctor' && (
            <div className="portal-two-col">
              <form onSubmit={handleCompleteConsultation} className="portal-card portal-form">
                <h2>Doctor OPD Consultation</h2>
                {activeConsultPatient ? (
                  <p className="portal-muted">
                    Active: <strong>{activeConsultPatient.name}</strong> ({activeConsultPatient.id}) ·
                    Allergies: <strong>{activeConsultPatient.allergies || 'None'}</strong>
                  </p>
                ) : (
                  <p className="portal-muted">Select a waiting patient from the queue on the right.</p>
                )}

                <div className="portal-field">
                  <label>Chief Complaints *</label>
                  <input
                    type="text"
                    placeholder="Fever, cough, body ache..."
                    value={consultForm.chiefComplaints}
                    onChange={(e) =>
                      setConsultForm((p) => ({ ...p, chiefComplaints: e.target.value }))
                    }
                  />
                </div>

                <div className="portal-two-col-tight">
                  <div className="portal-field">
                    <label>BP (mmHg)</label>
                    <input
                      type="text"
                      placeholder="120/80"
                      value={consultForm.bp}
                      onChange={(e) => setConsultForm((p) => ({ ...p, bp: e.target.value }))}
                    />
                  </div>
                  <div className="portal-field">
                    <label>Temp (°F)</label>
                    <input
                      type="text"
                      placeholder="98.6"
                      value={consultForm.temp}
                      onChange={(e) => setConsultForm((p) => ({ ...p, temp: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="portal-field">
                  <label>Diagnosis &amp; Treatment Plan</label>
                  <input
                    type="text"
                    placeholder="Diagnosis / advice"
                    value={consultForm.diagnosis}
                    onChange={(e) => setConsultForm((p) => ({ ...p, diagnosis: e.target.value }))}
                  />
                </div>

                <div className="portal-field">
                  <label>OPD Consultation Fee (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={consultForm.feeRupees}
                    onChange={(e) => setConsultForm((p) => ({ ...p, feeRupees: e.target.value }))}
                  />
                </div>

                <button type="submit" className="portal-btn-primary">
                  <CheckCircle2 size={15} />
                  <span>Complete Consultation &amp; Create Bill</span>
                </button>
              </form>

              <div className="portal-card">
                <h2>Doctor Queue ({metrics.waiting})</h2>
                {data.visits.length === 0 ? (
                  <p className="portal-muted">No patients in queue.</p>
                ) : (
                  <div className="portal-list">
                    {data.visits.map((v) => {
                      const pat = data.patients.find((p) => p.id === v.patientId);
                      return (
                        <div key={v.id} className="portal-list-row">
                          <div>
                            <strong>{v.tokenNo} · {pat?.name || v.patientId}</strong>
                            <span>{v.start}–{v.end} IST · {v.status}</span>
                          </div>
                          {v.status !== 'COMPLETED' && v.status !== 'CANCELLED' && (
                            <button
                              type="button"
                              className="portal-btn-primary"
                              onClick={() => handleStartConsultation(v)}
                            >
                              <Play size={13} />
                              <span>{v.status === 'IN_CONSULTATION' ? 'Selected' : 'Start'}</span>
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* BILLING */}
          {activeTab === 'billing' && (
            <div className="portal-card">
              <h2>INR Billing &amp; A5 / A4 Print</h2>
              {data.invoices.length === 0 ? (
                <p className="portal-muted">No invoices yet. Complete a consultation to generate an invoice.</p>
              ) : (
                <div className="portal-list">
                  {data.invoices.map((inv) => {
                    const totals = computeInvoiceTotals(inv);
                    const pat = data.patients.find((p) => p.id === inv.patientId);
                    return (
                      <div key={inv.id} className="portal-list-row">
                        <div>
                          <strong>{inv.id} · {pat?.name || inv.patientId}</strong>
                          <span>{formatINRFromPaise(totals.finalPaise)} · {inv.paymentStatus}</span>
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
                          <Link to={`/hospital/bill?invoiceId=${inv.id}`} className="portal-btn-outline">
                            <Printer size={14} />
                            <span>Print</span>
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
  );
};

export default WorkspaceDashboard;
