import React, { useEffect, useMemo, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  Activity,
  CalendarClock,
  CheckCircle2,
  Clock,
  LayoutDashboard,
  Stethoscope,
  Users,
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
  invoices: [],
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

const getInitials = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0].toUpperCase())
    .join('') || 'PT';

const DoctorDashboard = () => {
  const [session] = useState(() => getSession());
  const [activeNav, setActiveNav] = useState('queue');
  const [selectedDoctor, setSelectedDoctor] = useState('all');
  const [search, setSearch] = useState('');

  const initialData = useMemo(
    () => (session ? loadDeskData(session.email) : DEFAULT_DATA),
    [session]
  );
  const [deskData, setDeskData] = useState(initialData);

  useEffect(() => {
    document.title = 'CareNexxa — Doctor OPD Dashboard';
    return () => {
      document.title = 'CareNexxa — Modern Hospital Management';
    };
  }, []);

  useEffect(() => {
    if (!session) return;
    sessionStorage.setItem(`carenexxa_desk_${session.email}`, JSON.stringify(deskData));
  }, [session, deskData]);

  const filteredVisits = useMemo(() => {
    const q = search.trim().toLowerCase();
    return deskData.visits.filter((v) => {
      if (selectedDoctor !== 'all' && v.doctorId !== selectedDoctor) return false;
      if (!q) return true;
      const pat = deskData.patients.find((p) => p.id === v.patientId);
      return (
        v.id.toLowerCase().includes(q) ||
        v.patientId.toLowerCase().includes(q) ||
        (pat?.name.toLowerCase().includes(q) ?? false)
      );
    });
  }, [deskData, selectedDoctor, search]);

  const stats = useMemo(() => {
    const scheduled = filteredVisits.filter((v) => v.status === 'Scheduled').length;
    const completed = filteredVisits.filter((v) => v.status === 'Completed').length;
    const cancelled = filteredVisits.filter((v) => v.status === 'Cancelled').length;
    return { total: filteredVisits.length, scheduled, completed, cancelled };
  }, [filteredVisits]);

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  const hospitalName = session.hospitalName || 'City Care Hospital';
  const planName = (session.planId || 'pro').replace(/^\w/, (c) => c.toUpperCase());

  const handleCompleteVisit = (visitId) => {
    setDeskData((prev) => ({
      ...prev,
      visits: prev.visits.map((v) =>
        v.id === visitId && v.status === 'Scheduled'
          ? { ...v, status: 'Completed' }
          : v
      ),
    }));
  };

  const getPatient = (id) => deskData.patients.find((p) => p.id === id);
  const getDoctor = (id) => DOCTORS.find((d) => d.id === id);

  const navItems = [
    { id: 'queue', label: 'OPD Queue', icon: LayoutDashboard, badge: stats.scheduled },
    { id: 'doctors', label: 'Doctors Roster', icon: Stethoscope, badge: DOCTORS.length },
  ];

  return (
    <ClinicDashboardShell
      roleLabel="Doctor OPD"
      hospitalName={hospitalName}
      email={session.email}
      planName={planName}
      navItems={navItems}
      activeNav={activeNav}
      onSelectNav={setActiveNav}
      greeting={`Doctor OPD · ${hospitalName}`}
      subtitle="Today's consultation queue synced live with Front Desk."
      searchValue={search}
      onSearchChange={setSearch}
    >
      <section className="clinic-kpi-grid" aria-label="Doctor OPD KPIs">
        <div className="clinic-kpi-card">
          <div className="clinic-kpi-icon teal">
            <CalendarClock size={20} />
          </div>
          <div>
            <span>Assigned Visits</span>
            <strong>{stats.total}</strong>
            <small>Selected schedule</small>
          </div>
        </div>
        <div className="clinic-kpi-card">
          <div className="clinic-kpi-icon blue">
            <Clock size={20} />
          </div>
          <div>
            <span>Waiting / Scheduled</span>
            <strong>{stats.scheduled}</strong>
            <small>Ready for OPD</small>
          </div>
        </div>
        <div className="clinic-kpi-card">
          <div className="clinic-kpi-icon emerald">
            <CheckCircle2 size={20} />
          </div>
          <div>
            <span>Completed</span>
            <strong>{stats.completed}</strong>
            <small>Synced to billing</small>
          </div>
        </div>
        <div className="clinic-kpi-card">
          <div className="clinic-kpi-icon mint">
            <Activity size={20} />
          </div>
          <div>
            <span>Active Doctors</span>
            <strong>{DOCTORS.length}</strong>
            <small>OPD departments</small>
          </div>
        </div>
      </section>

      {activeNav === 'queue' && (
        <div className="clinic-bento-grid">
          <div className="clinic-bento-left">
            <section className="clinic-card">
              <div className="clinic-card-head">
                <h2>Consultation Queue (IST)</h2>
                <div className="split-field" style={{ minWidth: '210px' }}>
                  <select
                    aria-label="Filter by doctor"
                    value={selectedDoctor}
                    onChange={(e) => setSelectedDoctor(e.target.value)}
                  >
                    <option value="all">All Doctors</option>
                    {DOCTORS.map((d) => (
                      <option key={d.id} value={d.id}>{d.name} ({d.dept})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="clinic-appt-list">
                {filteredVisits.length === 0 ? (
                  <div className="hospital-empty-state">No visits scheduled for this filter.</div>
                ) : (
                  filteredVisits.map((v) => {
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
                        <div className="hospital-row-actions">
                          <span className={`hospital-status-pill ${v.status.toLowerCase()}`}>
                            {v.status}
                          </span>
                          {v.status === 'Scheduled' && (
                            <button
                              type="button"
                              className="hospital-mini-btn"
                              onClick={() => handleCompleteVisit(v.id)}
                            >
                              Complete
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </section>
          </div>

          <div className="clinic-bento-right">
            <section className="clinic-card">
              <div className="clinic-card-head">
                <h2>Doctors Availability</h2>
                <Link to="/hospital/desk" className="clinic-ghost-btn">
                  <Users size={14} />
                  <span>Front Desk</span>
                </Link>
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
                        <span key={slot} className="clinic-slot-chip">{slot}</span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      )}

      {activeNav === 'doctors' && (
        <section className="clinic-card">
          <div className="clinic-card-head">
            <h2>Active OPD Doctors</h2>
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
                    <span key={slot} className="clinic-slot-chip">{slot}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </ClinicDashboardShell>
  );
};

export default DoctorDashboard;
