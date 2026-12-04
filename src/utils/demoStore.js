const STORAGE_KEY = 'carenexxa_demo_workspace_v1';
const SESSION_KEY = 'carenexxa_demo_session_v1';

export const DEFAULT_HOSPITAL = {
  name: 'CareNexxa Demo Hospital',
  address: '402 Medical Square, Pune, Maharashtra',
  phone: '+91 87 67 87 8004',
  email: 'billing@carenexxa.com',
  timezone: 'Asia/Kolkata',
};

export const DEMO_DOCTORS = [
  { id: 'DOC-101', name: 'Demo Doctor A', department: 'General Medicine' },
  { id: 'DOC-102', name: 'Dr. Anita Desai', department: 'Cardiology' },
  { id: 'DOC-103', name: 'Dr. Vikram Mehta', department: 'Orthopedics' },
];

export const createInitialState = (hospitalName = DEFAULT_HOSPITAL.name) => ({
  hospital: {
    ...DEFAULT_HOSPITAL,
    name: hospitalName.trim() || DEFAULT_HOSPITAL.name,
  },
  patients: [],
  appointments: [],
  invoices: [],
  admissions: [],
  notifications: [
    {
      id: 'notif-welcome',
      title: 'Demo workspace ready',
      detail: 'Register a patient, book a doctor visit, and issue an INR invoice.',
      time: 'Just now',
    },
  ],
  counters: {
    patient: 1000,
    appointment: 2000,
    invoice: 1,
  },
});

export const getDemoSession = () => {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const startDemoSession = ({ hospitalName, role = 'Front Desk Staff' } = {}) => {
  const existing = loadDemoState();
  const resolvedHospital = hospitalName?.trim() || existing.hospital.name || DEFAULT_HOSPITAL.name;
  const nextState = {
    ...existing,
    hospital: {
      ...existing.hospital,
      name: resolvedHospital,
    },
  };
  saveDemoState(nextState);

  const session = {
    active: true,
    mode: 'demo',
    role,
    hospitalName: resolvedHospital,
    signedInAt: new Date().toISOString(),
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
};

export const clearDemoSession = () => {
  localStorage.removeItem(SESSION_KEY);
};

export const loadDemoState = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw);
    return {
      ...createInitialState(),
      ...parsed,
      hospital: { ...DEFAULT_HOSPITAL, ...(parsed.hospital || {}) },
      counters: { patient: 1000, appointment: 2000, invoice: 1, ...(parsed.counters || {}) },
    };
  } catch {
    return createInitialState();
  }
};

export const saveDemoState = (state) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
};

export const resetDemoState = () => {
  const fresh = createInitialState();
  saveDemoState(fresh);
  return fresh;
};

export const formatINR = (amount) =>
  `₹${Number(amount || 0).toLocaleString('en-IN')}`;

export const formatISTDateTime = (isoString) => {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
};

export const formatISTDate = (isoString) => {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

/**
 * Checks half-open interval [start, end) overlap against active bookings for the same doctor.
 */
export const hasDoctorOverlap = (appointments, doctorId, startIso, endIso) => {
  const startMs = new Date(startIso).getTime();
  const endMs = new Date(endIso).getTime();
  return appointments.some((apt) => {
    if (apt.status === 'Cancelled' || apt.doctorId !== doctorId) return false;
    const existingStart = new Date(apt.startTime).getTime();
    const existingEnd = new Date(apt.endTime).getTime();
    return startMs < existingEnd && existingStart < endMs;
  });
};

export const findInvoiceById = (invoiceId) => {
  if (!invoiceId) return null;
  const state = loadDemoState();
  return state.invoices.find((inv) => inv.invoiceNo === invoiceId || inv.id === invoiceId) || null;
};
