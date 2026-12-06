import React, { useEffect, useMemo, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  Clock,
  IndianRupee,
  LayoutDashboard,
  Plus,
  Printer,
  Stethoscope,
  Trash2,
  UserPlus,
  Users,
  XCircle,
} from 'lucide-react';
import ClinicDashboardShell from '../components/ClinicDashboardShell';

const SESSION_KEY = 'carenexxa_hospital_session';

const DOCTORS = [
  { id: 'DOC-01', name: 'Dr. Anita Desai', dept: 'Cardiology', slots: ['09:00 AM', '11:00 AM', '02:00 PM'] },
  { id: 'DOC-02', name: 'Dr. Vikram Mehta', dept: 'General Medicine', slots: ['10:00 AM', '01:00 PM', '03:30 PM'] },
  { id: 'DOC-03', name: 'Dr. Priya Nair', dept: 'Pediatrics', slots: ['09:30 AM', '12:00 PM', '04:00 PM'] },
];

const DEFAULT_DATA = {
  patients: [
    { id: 'PAT-1001', name: 'Rahul Sharma', age: 28, gender: 'Male', phone: '9876543210' },
    { id: 'PAT-1002', name: 'Meera Iyer', age: 34, gender: 'Female', phone: '9820112233' },
  ],
  visits: [
    {
      id: 'VIS-2001',
      patientId: 'PAT-1001',
      doctorId: 'DOC-01',
      date: '2026-12-06',
      start: '10:00',
      end: '10:30',
      status: 'Scheduled',
    },
    {
      id: 'VIS-2002',
      patientId: 'PAT-1002',
      doctorId: 'DOC-02',
      date: '2026-12-06',
      start: '10:30',
      end: '11:00',
      status: 'Completed',
    },
  ],
  invoices: [
    {
      id: 'HOSP-2026-001',
      visitId: 'VIS-2001',
      items: [
        { label: 'OPD Consultation', qty: 1, rate: 500 },
        { label: 'Sterile Dressing', qty: 2, rate: 125 },
      ],
      status: 'Unpaid',
    },
    {
      id: 'HOSP-2026-002',
      visitId: 'VIS-2002',
      items: [{ label: 'OPD Consultation', qty: 1, rate: 500 }],
      status: 'Paid',
    },
  ],
};

const getSession = () => {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const loadDeskData = (email) => {
  try {
    const raw = sessionStorage.getItem(`carenexxa_desk_${email}`);
    return raw ? JSON.parse(raw) : DEFAULT_DATA;
  } catch {
    return DEFAULT_DATA;
  }
};

const formatINR = (value) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value);

const calcInvoiceTotal = (items) =>
  items.reduce((sum, item) => sum + item.qty * item.rate, 0);

const getInitials = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0].toUpperCase())
    .join('') || 'PT';

const DeskDashboard = () => {
  const [session] = useState(() => getSession());
  const [activeView, setActiveView] = useState('overview');
  const [globalSearch, setGlobalSearch] = useState('');

  const initialData = useMemo(
    () => (session ? loadDeskData(session.email) : DEFAULT_DATA),
    [session]
  );

  const [patients, setPatients] = useState(initialData.patients);
  const [visits, setVisits] = useState(initialData.visits);
  const [invoices, setInvoices] = useState(initialData.invoices);

  const [patientForm, setPatientForm] = useState({
    name: '',
    age: '',
    gender: 'Male',
    phone: '',
  });
  const [patientMsg, setPatientMsg] = useState({ type: '', text: '' });

  const [visitForm, setVisitForm] = useState({
    patientId: initialData.patients[0]?.id || '',
    doctorId: DOCTORS[0].id,
    date: '2026-12-06',
    start: '11:00',
    end: '11:30',
  });
  const [visitMsg, setVisitMsg] = useState({ type: '', text: '' });

  const [billVisitId, setBillVisitId] = useState(initialData.visits[0]?.id || '');
  const [lineItems, setLineItems] = useState([
    { label: 'OPD Consultation', qty: 1, rate: 500 },
  ]);
  const [billMsg, setBillMsg] = useState({ type: '', text: '' });

  useEffect(() => {
    document.title = 'CareNexxa — Front Desk Dashboard';
    return () => {
      document.title = 'CareNexxa — Modern Hospital Management';
    };
  }, []);

  useEffect(() => {
    if (!session) return;
    sessionStorage.setItem(
      `carenexxa_desk_${session.email}`,
      JSON.stringify({ patients, visits, invoices })
    );
  }, [session, patients, visits, invoices]);

  const filteredPatients = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    if (!q) return patients;
    return patients.filter(
      (p) => p.name.toLowerCase().includes(q) || p.id.toLowerCase().includes(q)
    );
  }, [patients, globalSearch]);

  const metrics = useMemo(() => {
    const scheduled = visits.filter((v) => v.status === 'Scheduled').length;
    const completed = visits.filter((v) => v.status === 'Completed').length;
    const cancelled = visits.filter((v) => v.status === 'Cancelled').length;
    let collected = 0;
    let unpaidAmount = 0;
    let unpaidCount = 0;
    invoices.forEach((inv) => {
      const total = calcInvoiceTotal(inv.items);
      if (inv.status === 'Paid') {
        collected += total;
      } else {
        unpaidAmount += total;
        unpaidCount += 1;
      }
    });
    const totalBilled = collected + unpaidAmount;
    const paidPct = totalBilled > 0 ? Math.round((collected / totalBilled) * 100) : 0;
    return {
      totalPatients: patients.length,
      totalVisits: visits.length,
      scheduled,
      completed,
      cancelled,
      collected,
      unpaidAmount,
      unpaidCount,
      paidPct,
    };
  }, [patients.length, visits, invoices]);

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  const hospitalName = session.hospitalName || 'City Care Hospital';
  const planName = (session.planId || 'pro').replace(/^\w/, (c) => c.toUpperCase());

  const getPatient = (id) => patients.find((p) => p.id === id);
  const getDoctor = (id) => DOCTORS.find((d) => d.id === id);

  const nextInQueue = visits.find((v) => v.status === 'Scheduled');
  const nextQueuePatient = nextInQueue ? getPatient(nextInQueue.patientId) : null;

  const handleRegisterPatient = (e) => {
    e.preventDefault();
    const trimmedName = patientForm.name.trim();
    const ageNum = Number(patientForm.age);

    if (!trimmedName) {
      setPatientMsg({ type: 'error', text: 'Patient name is required.' });
      return;
    }
    if (!Number.isInteger(ageNum) || ageNum < 0 || ageNum > 120) {
      setPatientMsg({ type: 'error', text: 'Enter a valid age between 0 and 120.' });
      return;
    }
    if (!/^\d{10}$/.test(patientForm.phone.trim())) {
      setPatientMsg({ type: 'error', text: 'Enter a valid 10-digit mobile number.' });
      return;
    }

    const nextId = `PAT-${1001 + patients.length}`;
    const newPatient = {
      id: nextId,
      name: trimmedName,
      age: ageNum,
      gender: patientForm.gender,
      phone: patientForm.phone.trim(),
    };
    setPatients((prev) => [newPatient, ...prev]);
    setVisitForm((prev) => ({ ...prev, patientId: nextId }));
    setPatientForm({ name: '', age: '', gender: 'Male', phone: '' });
    setPatientMsg({ type: 'success', text: `Registered ${newPatient.name} (${newPatient.id}).` });
  };

  const handleScheduleVisit = (e) => {
    e.preventDefault();
    if (!visitForm.patientId || !visitForm.doctorId || !visitForm.date) {
      setVisitMsg({ type: 'error', text: 'Select patient, doctor, and date.' });
      return;
    }
    if (visitForm.end <= visitForm.start) {
      setVisitMsg({ type: 'error', text: 'End time must be after start time.' });
      return;
    }

    const hasConflict = visits.some(
      (v) =>
        v.status === 'Scheduled' &&
        v.doctorId === visitForm.doctorId &&
        v.date === visitForm.date &&
        visitForm.start < v.end &&
        visitForm.end > v.start
    );

    if (hasConflict) {
      setVisitMsg({
        type: 'error',
        text: 'Doctor already has an overlapping active visit in this slot.',
      });
      return;
    }

    const nextVisit = {
      id: `VIS-${2001 + visits.length}`,
      ...visitForm,
      status: 'Scheduled',
    };
    setVisits((prev) => [nextVisit, ...prev]);
    setBillVisitId(nextVisit.id);
    setVisitMsg({
      type: 'success',
      text: `Booked ${nextVisit.id} (${nextVisit.start}–${nextVisit.end} IST).`,
    });
  };

  const handleCancelVisit = (visitId) => {
    setVisits((prev) =>
      prev.map((v) => (v.id === visitId ? { ...v, status: 'Cancelled' } : v))
    );
    setVisitMsg({
      type: 'info',
      text: `Visit ${visitId} cancelled and doctor slot released.`,
    });
  };

  const handleAddLineItem = () => {
    setLineItems((prev) => [...prev, { label: '', qty: 1, rate: 0 }]);
  };

  const handleUpdateLineItem = (index, field, value) => {
    setLineItems((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item))
    );
  };

  const handleRemoveLineItem = (index) => {
    if (lineItems.length === 1) return;
    setLineItems((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleCreateInvoice = (e) => {
    e.preventDefault();
    if (!billVisitId) {
      setBillMsg({ type: 'error', text: 'Select a scheduled visit first.' });
      return;
    }
    if (invoices.some((inv) => inv.visitId === billVisitId)) {
      setBillMsg({
        type: 'error',
        text: 'An invoice already exists for this visit (one invoice per visit).',
      });
      return;
    }

    const parsedItems = lineItems.map((item) => ({
      label: item.label.trim(),
      qty: Number(item.qty),
      rate: Number(item.rate),
    }));

    const hasInvalid = parsedItems.some(
      (item) =>
        !item.label ||
        !Number.isInteger(item.qty) ||
        item.qty <= 0 ||
        Number.isNaN(item.rate) ||
        item.rate < 0
    );

    if (hasInvalid) {
      setBillMsg({
        type: 'error',
        text: 'Each item needs a description, positive whole quantity, and nonnegative ₹ rate.',
      });
      return;
    }

    const nextInv = {
      id: `HOSP-2026-${String(invoices.length + 1).padStart(3, '0')}`,
      visitId: billVisitId,
      items: parsedItems,
      status: 'Unpaid',
    };
    setInvoices((prev) => [nextInv, ...prev]);
    setLineItems([{ label: 'OPD Consultation', qty: 1, rate: 500 }]);
    setBillMsg({
      type: 'success',
      text: `Issued invoice ${nextInv.id} for ${formatINR(calcInvoiceTotal(parsedItems))}.`,
    });
  };

  const handleRecordPayment = (invoiceId) => {
    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === invoiceId && inv.status !== 'Paid'
          ? { ...inv, status: 'Paid' }
          : inv
      )
    );
  };

  const navItems = [
    { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'appointments', label: 'Appointments', icon: CalendarClock, badge: metrics.scheduled },
    { id: 'patients', label: 'Patients', icon: Users, badge: metrics.totalPatients },
    { id: 'billing', label: 'INR Billing', icon: IndianRupee, badge: metrics.unpaidCount },
  ];

  const ringRadius = 38;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringOffset = ringCirc - (metrics.paidPct / 100) * ringCirc;

  return (
    <ClinicDashboardShell
      roleLabel="Front Desk"
      hospitalName={hospitalName}
      email={session.email}
      planName={planName}
      navItems={navItems}
      activeNav={activeView}
      onSelectNav={setActiveView}
      greeting={`Front Desk · ${hospitalName}`}
      subtitle="Manage patient intake, doctor slots, and INR billing in one view."
      searchValue={globalSearch}
      onSearchChange={setGlobalSearch}
      primaryAction={{
        label: 'New Appointment',
        icon: <Plus size={16} />,
        onClick: () => setActiveView('appointments'),
      }}
    >
      {/* 4 KPI Strip */}
      <section className="clinic-kpi-grid" aria-label="Front desk KPIs">
        <div className="clinic-kpi-card">
          <div className="clinic-kpi-icon teal">
            <Users size={20} />
          </div>
          <div>
            <span>Registered Patients</span>
            <strong>{metrics.totalPatients}</strong>
            <small>Unique PAT IDs</small>
          </div>
        </div>

        <div className="clinic-kpi-card">
          <div className="clinic-kpi-icon emerald">
            <CalendarClock size={20} />
          </div>
          <div>
            <span>Appointments</span>
            <strong>{metrics.totalVisits}</strong>
            <small>{metrics.completed} completed</small>
          </div>
        </div>

        <div className="clinic-kpi-card">
          <div className="clinic-kpi-icon blue">
            <Clock size={20} />
          </div>
          <div>
            <span>In Queue</span>
            <strong>{metrics.scheduled}</strong>
            <small>Active IST slots</small>
          </div>
        </div>

        <div className="clinic-kpi-card">
          <div className="clinic-kpi-icon mint">
            <IndianRupee size={20} />
          </div>
          <div>
            <span>Collected Revenue</span>
            <strong>{formatINR(metrics.collected)}</strong>
            <small>{metrics.unpaidCount} unpaid invoice(s)</small>
          </div>
        </div>
      </section>

      {/* OVERVIEW BENTO */}
      {activeView === 'overview' && (
        <div className="clinic-bento-grid">
          <div className="clinic-bento-left">
            {/* Today's Appointments Card */}
            <section className="clinic-card">
              <div className="clinic-card-head">
                <h2>Today&apos;s Appointments</h2>
                <button
                  type="button"
                  className="clinic-ghost-btn"
                  onClick={() => setActiveView('appointments')}
                >
                  Manage All
                </button>
              </div>

              <div className="clinic-appt-list">
                {visits.slice(0, 4).map((v) => {
                  const pat = getPatient(v.patientId);
                  const doc = getDoctor(v.doctorId);
                  return (
                    <div key={v.id} className="clinic-appt-row">
                      <div className="clinic-appt-time">
                        <strong>{v.start}</strong>
                        <span>IST</span>
                      </div>
                      <div className="clinic-avatar-circle">
                        {getInitials(pat?.name)}
                      </div>
                      <div className="clinic-appt-patient">
                        <strong>{pat?.name || v.patientId}</strong>
                        <span>
                          {v.patientId} · {pat ? `${pat.age} yrs, ${pat.gender}` : ''}
                        </span>
                      </div>
                      <div className="clinic-appt-doc">
                        <strong>{doc?.dept || 'OPD'}</strong>
                        <span>{doc?.name || v.doctorId}</span>
                      </div>
                      <span className={`hospital-status-pill ${v.status.toLowerCase()}`}>
                        {v.status}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Bottom Split: Recent Patients + Billing Summary Donut */}
            <div className="clinic-split-subgrid">
              <section className="clinic-card">
                <div className="clinic-card-head">
                  <h2>Recent Patient Records</h2>
                  <button
                    type="button"
                    className="clinic-ghost-btn"
                    onClick={() => setActiveView('patients')}
                  >
                    View All
                  </button>
                </div>
                <div className="clinic-table-wrap">
                  <table className="clinic-table">
                    <thead>
                      <tr>
                        <th>Patient</th>
                        <th>ID</th>
                        <th>Age / Gender</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredPatients.slice(0, 5).map((p) => (
                        <tr key={p.id}>
                          <td>
                            <div className="clinic-table-name">
                              <span className="clinic-mini-avatar">{getInitials(p.name)}</span>
                              <span>{p.name}</span>
                            </div>
                          </td>
                          <td>{p.id}</td>
                          <td>{p.age} / {p.gender}</td>
                          <td>
                            <span className="hospital-status-pill scheduled">Active</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              <section className="clinic-card">
                <div className="clinic-card-head">
                  <h2>Billing Summary</h2>
                  <Link to="/hospital/bill" className="clinic-ghost-btn">
                    A4 Bill
                  </Link>
                </div>

                <div className="clinic-donut-row">
                  <div>
                    <strong className="clinic-big-inr">{formatINR(metrics.collected)}</strong>
                    <span className="clinic-muted-sm">Total Collected</span>
                    <div className="clinic-legend">
                      <div>
                        <i className="dot paid" />
                        <span>Paid: {formatINR(metrics.collected)}</span>
                      </div>
                      <div>
                        <i className="dot unpaid" />
                        <span>Due: {formatINR(metrics.unpaidAmount)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="clinic-donut-wrap">
                    <svg width="96" height="96" viewBox="0 0 96 96">
                      <circle
                        cx="48"
                        cy="48"
                        r={ringRadius}
                        fill="none"
                        stroke="#e2e8f0"
                        strokeWidth="10"
                      />
                      <circle
                        cx="48"
                        cy="48"
                        r={ringRadius}
                        fill="none"
                        stroke="#0d9488"
                        strokeWidth="10"
                        strokeDasharray={ringCirc}
                        strokeDashoffset={ringOffset}
                        strokeLinecap="round"
                        transform="rotate(-90 48 48)"
                      />
                    </svg>
                    <span>{metrics.paidPct}%</span>
                  </div>
                </div>
              </section>
            </div>
          </div>

          <div className="clinic-bento-right">
            {/* Doctors Availability */}
            <section className="clinic-card">
              <div className="clinic-card-head">
                <h2>Doctors Availability</h2>
                <button
                  type="button"
                  className="clinic-ghost-btn"
                  onClick={() => setActiveView('appointments')}
                >
                  Book Slot
                </button>
              </div>
              <div className="clinic-doc-list">
                {DOCTORS.map((doc) => (
                  <div key={doc.id} className="clinic-doc-row">
                    <div className="clinic-doc-info">
                      <span className="clinic-avatar-circle doc">
                        <Stethoscope size={16} />
                      </span>
                      <div>
                        <strong>{doc.name}</strong>
                        <span>{doc.dept}</span>
                      </div>
                    </div>
                    <div className="clinic-slot-chips">
                      {doc.slots.map((slot) => (
                        <span key={slot} className="clinic-slot-chip">
                          {slot}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Queue Management */}
            <section className="clinic-card">
              <div className="clinic-card-head">
                <h2>Queue Management</h2>
                <button
                  type="button"
                  className="clinic-ghost-btn"
                  onClick={() => setActiveView('appointments')}
                >
                  View Queue
                </button>
              </div>

              <div className="clinic-queue-tiles">
                <div className="clinic-q-tile blue">
                  <strong>{metrics.scheduled}</strong>
                  <span>Waiting</span>
                </div>
                <div className="clinic-q-tile teal">
                  <strong>{metrics.completed}</strong>
                  <span>Completed</span>
                </div>
                <div className="clinic-q-tile amber">
                  <strong>{metrics.unpaidCount}</strong>
                  <span>In Billing</span>
                </div>
                <div className="clinic-q-tile slate">
                  <strong>{metrics.cancelled}</strong>
                  <span>Cancelled</span>
                </div>
              </div>

              {nextInQueue && (
                <div className="clinic-next-queue">
                  <span className="clinic-next-label">Next in Queue</span>
                  <div className="clinic-next-row">
                    <div className="clinic-avatar-circle">
                      {getInitials(nextQueuePatient?.name)}
                    </div>
                    <div>
                      <strong>{nextQueuePatient?.name || nextInQueue.patientId}</strong>
                      <span>{getDoctor(nextInQueue.doctorId)?.name}</span>
                    </div>
                    <span className="hospital-id-badge">{nextInQueue.start} IST</span>
                  </div>
                </div>
              )}
            </section>
          </div>
        </div>
      )}

      {/* PATIENTS */}
      {activeView === 'patients' && (
        <section className="hospital-workspace-grid">
          <form onSubmit={handleRegisterPatient} className="hospital-panel-card">
            <h2>Register Patient</h2>
            <p className="hospital-panel-sub">
              Generates a unique PAT ID; duplicate names remain separate records.
            </p>
            <div className="hospital-form-grid">
              <div className="split-field">
                <label htmlFor="desk-pat-name">Full Name</label>
                <input
                  id="desk-pat-name"
                  type="text"
                  placeholder="e.g. Aarav Kulkarni"
                  value={patientForm.name}
                  onChange={(e) =>
                    setPatientForm((prev) => ({ ...prev, name: e.target.value }))
                  }
                />
              </div>
              <div className="hospital-two-col">
                <div className="split-field">
                  <label htmlFor="desk-pat-age">Age</label>
                  <input
                    id="desk-pat-age"
                    type="number"
                    min="0"
                    max="120"
                    placeholder="28"
                    value={patientForm.age}
                    onChange={(e) =>
                      setPatientForm((prev) => ({ ...prev, age: e.target.value }))
                    }
                  />
                </div>
                <div className="split-field">
                  <label htmlFor="desk-pat-gender">Gender</label>
                  <select
                    id="desk-pat-gender"
                    value={patientForm.gender}
                    onChange={(e) =>
                      setPatientForm((prev) => ({ ...prev, gender: e.target.value }))
                    }
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
              <div className="split-field">
                <label htmlFor="desk-pat-phone">Mobile Number (10 digits)</label>
                <input
                  id="desk-pat-phone"
                  type="tel"
                  placeholder="9876543210"
                  value={patientForm.phone}
                  onChange={(e) =>
                    setPatientForm((prev) => ({ ...prev, phone: e.target.value }))
                  }
                />
              </div>
            </div>
            {patientMsg.text && (
              <div className={`login-feedback ${patientMsg.type === 'error' ? 'error' : 'info'}`}>
                {patientMsg.type === 'error' ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
                <span>{patientMsg.text}</span>
              </div>
            )}
            <button type="submit" className="split-submit-btn">
              <UserPlus size={16} />
              <span>Register Patient</span>
            </button>
          </form>

          <div className="hospital-panel-card">
            <h2>Patient Registry</h2>
            <p className="hospital-panel-sub">Use top search bar to filter by name or PAT ID.</p>
            <div className="hospital-record-list">
              {filteredPatients.length === 0 ? (
                <div className="hospital-empty-state">No matching patients found.</div>
              ) : (
                filteredPatients.map((pat) => (
                  <div key={pat.id} className="hospital-record-row">
                    <div>
                      <span className="hospital-id-badge">{pat.id}</span>
                      <strong>{pat.name}</strong>
                      <p>{pat.age} yrs · {pat.gender} · +91 {pat.phone}</p>
                    </div>
                    <button
                      type="button"
                      className="hospital-mini-btn"
                      onClick={() => {
                        setVisitForm((prev) => ({ ...prev, patientId: pat.id }));
                        setActiveView('appointments');
                      }}
                    >
                      Book Visit
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>
      )}

      {/* APPOINTMENTS */}
      {activeView === 'appointments' && (
        <section className="hospital-workspace-grid">
          <form onSubmit={handleScheduleVisit} className="hospital-panel-card">
            <h2>Schedule Visit</h2>
            <p className="hospital-panel-sub">Overlap guard enabled per doctor (IST).</p>
            <div className="hospital-form-grid">
              <div className="split-field">
                <label htmlFor="desk-vis-patient">Patient</label>
                <select
                  id="desk-vis-patient"
                  value={visitForm.patientId}
                  onChange={(e) =>
                    setVisitForm((prev) => ({ ...prev, patientId: e.target.value }))
                  }
                >
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>{p.id} — {p.name}</option>
                  ))}
                </select>
              </div>
              <div className="split-field">
                <label htmlFor="desk-vis-doctor">Doctor</label>
                <select
                  id="desk-vis-doctor"
                  value={visitForm.doctorId}
                  onChange={(e) =>
                    setVisitForm((prev) => ({ ...prev, doctorId: e.target.value }))
                  }
                >
                  {DOCTORS.map((d) => (
                    <option key={d.id} value={d.id}>{d.name} ({d.dept})</option>
                  ))}
                </select>
              </div>
              <div className="split-field">
                <label htmlFor="desk-vis-date">Visit Date</label>
                <input
                  id="desk-vis-date"
                  type="date"
                  value={visitForm.date}
                  onChange={(e) =>
                    setVisitForm((prev) => ({ ...prev, date: e.target.value }))
                  }
                />
              </div>
              <div className="hospital-two-col">
                <div className="split-field">
                  <label htmlFor="desk-vis-start">Start (IST)</label>
                  <input
                    id="desk-vis-start"
                    type="time"
                    value={visitForm.start}
                    onChange={(e) =>
                      setVisitForm((prev) => ({ ...prev, start: e.target.value }))
                    }
                  />
                </div>
                <div className="split-field">
                  <label htmlFor="desk-vis-end">End (IST)</label>
                  <input
                    id="desk-vis-end"
                    type="time"
                    value={visitForm.end}
                    onChange={(e) =>
                      setVisitForm((prev) => ({ ...prev, end: e.target.value }))
                    }
                  />
                </div>
              </div>
            </div>
            {visitMsg.text && (
              <div className={`login-feedback ${visitMsg.type === 'error' ? 'error' : 'info'}`}>
                {visitMsg.type === 'error' ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
                <span>{visitMsg.text}</span>
              </div>
            )}
            <button type="submit" className="split-submit-btn">
              <CalendarClock size={16} />
              <span>Confirm Visit</span>
            </button>
          </form>

          <div className="hospital-panel-card">
            <h2>Doctor Schedule</h2>
            <p className="hospital-panel-sub">Cancelling frees the slot immediately.</p>
            <div className="hospital-record-list">
              {visits.map((visit) => {
                const pat = getPatient(visit.patientId);
                const doc = getDoctor(visit.doctorId);
                return (
                  <div key={visit.id} className="hospital-record-row">
                    <div>
                      <div className="hospital-badge-row">
                        <span className="hospital-id-badge">{visit.id}</span>
                        <span className={`hospital-status-pill ${visit.status.toLowerCase()}`}>
                          {visit.status}
                        </span>
                      </div>
                      <strong>{pat?.name || visit.patientId}</strong>
                      <p>{doc?.name} · {visit.date} ({visit.start}–{visit.end})</p>
                    </div>
                    {visit.status === 'Scheduled' && (
                      <div className="hospital-row-actions">
                        <button
                          type="button"
                          className="hospital-mini-btn"
                          onClick={() => {
                            setBillVisitId(visit.id);
                            setActiveView('billing');
                          }}
                        >
                          Bill
                        </button>
                        <button
                          type="button"
                          className="hospital-cancel-btn"
                          onClick={() => handleCancelVisit(visit.id)}
                        >
                          <XCircle size={15} />
                          <span>Cancel</span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* BILLING */}
      {activeView === 'billing' && (
        <section className="hospital-workspace-grid">
          <form onSubmit={handleCreateInvoice} className="hospital-panel-card">
            <h2>Create INR (₹) Invoice</h2>
            <p className="hospital-panel-sub">One invoice per visit with positive whole quantities.</p>
            <div className="hospital-form-grid">
              <div className="split-field">
                <label htmlFor="desk-bill-visit">Select Visit</label>
                <select
                  id="desk-bill-visit"
                  value={billVisitId}
                  onChange={(e) => setBillVisitId(e.target.value)}
                >
                  {visits
                    .filter((v) => v.status !== 'Cancelled')
                    .map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.id} — {getPatient(v.patientId)?.name || v.patientId} ({v.start}–{v.end})
                      </option>
                    ))}
                </select>
              </div>
              <div className="hospital-line-items">
                <div className="hospital-line-header">
                  <span>Line Items</span>
                  <button type="button" className="hospital-mini-btn" onClick={handleAddLineItem}>
                    <Plus size={14} />
                    <span>Add Item</span>
                  </button>
                </div>
                {lineItems.map((item, idx) => (
                  <div key={idx} className="hospital-line-row">
                    <input
                      type="text"
                      placeholder="Service / Charge"
                      value={item.label}
                      onChange={(e) => handleUpdateLineItem(idx, 'label', e.target.value)}
                    />
                    <input
                      type="number"
                      min="1"
                      step="1"
                      placeholder="Qty"
                      value={item.qty}
                      onChange={(e) => handleUpdateLineItem(idx, 'qty', e.target.value)}
                    />
                    <input
                      type="number"
                      min="0"
                      placeholder="₹ Rate"
                      value={item.rate}
                      onChange={(e) => handleUpdateLineItem(idx, 'rate', e.target.value)}
                    />
                    <button
                      type="button"
                      className="hospital-icon-del"
                      onClick={() => handleRemoveLineItem(idx)}
                      aria-label="Remove item"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
            {billMsg.text && (
              <div className={`login-feedback ${billMsg.type === 'error' ? 'error' : 'info'}`}>
                {billMsg.type === 'error' ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
                <span>{billMsg.text}</span>
              </div>
            )}
            <button type="submit" className="split-submit-btn">
              <IndianRupee size={16} />
              <span>Issue INR Invoice</span>
            </button>
          </form>

          <div className="hospital-panel-card">
            <h2>Hospital Invoices</h2>
            <p className="hospital-panel-sub">Record full payment once or open A4 print receipt.</p>
            <div className="hospital-record-list">
              {invoices.map((inv) => {
                const total = calcInvoiceTotal(inv.items);
                const visit = visits.find((v) => v.id === inv.visitId);
                return (
                  <div key={inv.id} className="hospital-record-row">
                    <div>
                      <div className="hospital-badge-row">
                        <span className="hospital-id-badge">{inv.id}</span>
                        <span className={`hospital-status-pill ${inv.status.toLowerCase()}`}>
                          {inv.status}
                        </span>
                      </div>
                      <strong>
                        {visit ? getPatient(visit.patientId)?.name || visit.patientId : inv.visitId} · {formatINR(total)}
                      </strong>
                      <p>
                        {inv.items.map((i) => `${i.label} (${i.qty}×${formatINR(i.rate)})`).join(' + ')}
                      </p>
                    </div>
                    <div className="hospital-row-actions">
                      {inv.status !== 'Paid' && (
                        <button
                          type="button"
                          className="hospital-mini-btn"
                          onClick={() => handleRecordPayment(inv.id)}
                        >
                          Record Payment
                        </button>
                      )}
                      <Link to="/hospital/bill" className="hospital-outline-btn">
                        <Printer size={14} />
                        <span>A4 Bill</span>
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </ClinicDashboardShell>
  );
};

export default DeskDashboard;
