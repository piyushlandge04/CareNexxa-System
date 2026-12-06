import React, { useEffect, useMemo, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  CalendarClock,
  CreditCard,
  FileText,
  IndianRupee,
  LayoutDashboard,
  Printer,
  ShieldCheck,
  Users,
} from 'lucide-react';
import ClinicDashboardShell from '../components/ClinicDashboardShell';

const SESSION_KEY = 'carenexxa_hospital_session';

const ROSTER = [
  { id: 'DOC-01', name: 'Dr. Anita Desai', role: 'Doctor · Cardiology', status: 'Active' },
  { id: 'DOC-02', name: 'Dr. Vikram Mehta', role: 'Doctor · General Medicine', status: 'Active' },
  { id: 'DOC-03', name: 'Dr. Priya Nair', role: 'Doctor · Pediatrics', status: 'Active' },
  { id: 'STF-01', name: 'Front Desk Operator', role: 'Front Desk · Intake & Billing', status: 'Active' },
  { id: 'ADM-01', name: 'Hospital Administrator', role: 'Admin · Workspace & Audit', status: 'Active' },
];

const DEFAULT_DATA = {
  patients: [
    { id: 'PAT-1001', name: 'Rahul Sharma', age: 28, gender: 'Male', phone: '9876543210' },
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

const AdminDashboard = () => {
  const [session] = useState(() => getSession());
  const [activeTab, setActiveTab] = useState('overview');
  const [search, setSearch] = useState('');

  const deskData = useMemo(
    () => (session ? loadDeskData(session.email) : DEFAULT_DATA),
    [session]
  );

  useEffect(() => {
    document.title = 'CareNexxa — Admin Operations Dashboard';
    return () => {
      document.title = 'CareNexxa — Modern Hospital Management';
    };
  }, []);

  const kpis = useMemo(() => {
    let collected = 0;
    let outstanding = 0;
    deskData.invoices.forEach((inv) => {
      const total = calcInvoiceTotal(inv.items);
      if (inv.status === 'Paid') collected += total;
      else outstanding += total;
    });
    const totalBilled = collected + outstanding;
    const paidPct = totalBilled > 0 ? Math.round((collected / totalBilled) * 100) : 0;
    return {
      patients: deskData.patients.length,
      visits: deskData.visits.length,
      collected,
      outstanding,
      paidPct,
    };
  }, [deskData]);

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  const hospitalName = session.hospitalName || 'City Care Hospital';
  const planName = (session.planId || 'pro').replace(/^\w/, (c) => c.toUpperCase());

  const getPatientName = (visitId) => {
    const visit = deskData.visits.find((v) => v.id === visitId);
    if (!visit) return visitId;
    return deskData.patients.find((p) => p.id === visit.patientId)?.name || visit.patientId;
  };

  const filteredInvoices = deskData.invoices.filter((inv) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      inv.id.toLowerCase().includes(q) ||
      getPatientName(inv.visitId).toLowerCase().includes(q)
    );
  });

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'roster', label: 'Roster & Roles', icon: ShieldCheck, badge: ROSTER.length },
    { id: 'ledger', label: 'Invoice Ledger', icon: FileText, badge: deskData.invoices.length },
  ];

  const ringRadius = 38;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringOffset = ringCirc - (kpis.paidPct / 100) * ringCirc;

  return (
    <ClinicDashboardShell
      roleLabel="Admin Operations"
      hospitalName={hospitalName}
      email={session.email}
      planName={planName}
      navItems={navItems}
      activeNav={activeTab}
      onSelectNav={setActiveTab}
      greeting={`Admin Operations · ${hospitalName}`}
      subtitle="Monitor hospital revenue, staff roles, and INR invoice ledger."
      searchValue={search}
      onSearchChange={setSearch}
    >
      <section className="clinic-kpi-grid" aria-label="Admin executive KPIs">
        <div className="clinic-kpi-card">
          <div className="clinic-kpi-icon teal">
            <Users size={20} />
          </div>
          <div>
            <span>Registered Patients</span>
            <strong>{kpis.patients}</strong>
            <small>Hospital-scoped</small>
          </div>
        </div>
        <div className="clinic-kpi-card">
          <div className="clinic-kpi-icon blue">
            <CalendarClock size={20} />
          </div>
          <div>
            <span>Total Visits</span>
            <strong>{kpis.visits}</strong>
            <small>Asia/Kolkata (IST)</small>
          </div>
        </div>
        <div className="clinic-kpi-card">
          <div className="clinic-kpi-icon emerald">
            <IndianRupee size={20} />
          </div>
          <div>
            <span>Collected Revenue</span>
            <strong>{formatINR(kpis.collected)}</strong>
            <small>{kpis.paidPct}% collection rate</small>
          </div>
        </div>
        <div className="clinic-kpi-card">
          <div className="clinic-kpi-icon mint">
            <CreditCard size={20} />
          </div>
          <div>
            <span>Outstanding INR</span>
            <strong>{formatINR(kpis.outstanding)}</strong>
            <small>Pending payment</small>
          </div>
        </div>
      </section>

      {activeTab === 'overview' && (
        <div className="clinic-bento-grid">
          <div className="clinic-bento-left">
            <section className="clinic-card">
              <div className="clinic-card-head">
                <h2>Hospital Roster &amp; Role Access</h2>
                <button
                  type="button"
                  className="clinic-ghost-btn"
                  onClick={() => setActiveTab('roster')}
                >
                  View All
                </button>
              </div>
              <div className="hospital-record-list">
                {ROSTER.slice(0, 4).map((member) => (
                  <div key={member.id} className="hospital-record-row">
                    <div>
                      <span className="hospital-id-badge">{member.id}</span>
                      <strong>{member.name}</strong>
                      <p>{member.role}</p>
                    </div>
                    <span className="hospital-status-pill scheduled">{member.status}</span>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <div className="clinic-bento-right">
            <section className="clinic-card">
              <div className="clinic-card-head">
                <h2>Revenue Collection</h2>
                <button
                  type="button"
                  className="clinic-ghost-btn"
                  onClick={() => setActiveTab('ledger')}
                >
                  Ledger
                </button>
              </div>
              <div className="clinic-donut-row">
                <div>
                  <strong className="clinic-big-inr">{formatINR(kpis.collected)}</strong>
                  <span className="clinic-muted-sm">Paid Invoices</span>
                  <div className="clinic-legend">
                    <div>
                      <i className="dot paid" />
                      <span>Paid: {formatINR(kpis.collected)}</span>
                    </div>
                    <div>
                      <i className="dot unpaid" />
                      <span>Due: {formatINR(kpis.outstanding)}</span>
                    </div>
                  </div>
                </div>
                <div className="clinic-donut-wrap">
                  <svg width="96" height="96" viewBox="0 0 96 96">
                    <circle cx="48" cy="48" r={ringRadius} fill="none" stroke="#e2e8f0" strokeWidth="10" />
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
                  <span>{kpis.paidPct}%</span>
                </div>
              </div>
            </section>

            <section className="clinic-card">
              <div className="clinic-card-head">
                <h2>Quick Navigation</h2>
              </div>
              <div className="desk-quick-actions">
                <Link to="/hospital/desk" className="hospital-portal-btn">
                  <span>Open Front Desk Dashboard</span>
                  <Users size={16} />
                </Link>
                <Link to="/hospital/doctor" className="hospital-portal-btn">
                  <span>Open Doctor OPD Dashboard</span>
                  <CalendarClock size={16} />
                </Link>
                <Link to="/hospital/bill" className="hospital-portal-btn">
                  <span>Open Printable A4 Receipt</span>
                  <Printer size={16} />
                </Link>
              </div>
            </section>
          </div>
        </div>
      )}

      {activeTab === 'roster' && (
        <section className="clinic-card">
          <div className="clinic-card-head">
            <h2>Hospital Roster &amp; Role Access</h2>
          </div>
          <div className="hospital-record-list">
            {ROSTER.map((member) => (
              <div key={member.id} className="hospital-record-row">
                <div>
                  <span className="hospital-id-badge">{member.id}</span>
                  <strong>{member.name}</strong>
                  <p>{member.role}</p>
                </div>
                <span className="hospital-status-pill scheduled">{member.status}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {activeTab === 'ledger' && (
        <section className="clinic-card">
          <div className="clinic-card-head">
            <h2>INR Invoice Ledger</h2>
          </div>
          <div className="hospital-record-list">
            {filteredInvoices.map((inv) => (
              <div key={inv.id} className="hospital-record-row">
                <div>
                  <div className="hospital-badge-row">
                    <span className="hospital-id-badge">{inv.id}</span>
                    <span className={`hospital-status-pill ${inv.status.toLowerCase()}`}>
                      {inv.status}
                    </span>
                  </div>
                  <strong>
                    {getPatientName(inv.visitId)} · {formatINR(calcInvoiceTotal(inv.items))}
                  </strong>
                  <p>
                    {inv.items.map((i) => `${i.label} (${i.qty}×${formatINR(i.rate)})`).join(' + ')}
                  </p>
                </div>
                <Link to="/hospital/bill" className="hospital-outline-btn">
                  <Printer size={14} />
                  <span>A4 Bill</span>
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}
    </ClinicDashboardShell>
  );
};

export default AdminDashboard;
