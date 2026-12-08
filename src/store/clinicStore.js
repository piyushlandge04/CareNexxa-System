/**
 * CareNexxa Multi-Tenant Clinic Store (Browser-Persisted)
 * - Enforces tenant isolation, RBAC permissions, subscription entitlements,
 *   integer-paise financial arithmetic, and cross-tab BroadcastChannel sync.
 */

import { queueSupabaseSync, signOutSupabase } from '../lib/supabaseSync';

export const SESSION_KEY = 'carenexxa_hospital_session';
export const ACCOUNTS_KEY = 'carenexxa_hospital_accounts';
export const TENANTS_INDEX_KEY = 'carenexxa_tenants_index';
const SYNC_CHANNEL = 'carenexxa_clinic_sync';

export const ROLES = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  OWNER_DOCTOR: 'OWNER_DOCTOR',
  DOCTOR: 'DOCTOR',
  FRONT_DESK: 'FRONT_DESK',
};

export const PLAN_CATALOG = {
  essential: {
    id: 'essential',
    name: 'Essential',
    pricePaise: 99900,
    priceLabel: '₹999',
    period: '/ month',
    limits: {
      maxDoctors: 1,
      maxFrontDesk: 0,
      maxUsers: 1,
      maxClinics: 1,
    },
    features: {
      frontDeskDashboard: false,
      ownerDashboard: false,
      doctorAssignment: false,
      multiDoctorQueues: false,
      inventory: false,
      advancedAnalytics: false,
      doctorWiseAnalytics: false,
    },
  },
  pro: {
    id: 'pro',
    name: 'Professional',
    pricePaise: 149900,
    priceLabel: '₹1,499',
    period: '/ month',
    limits: {
      maxDoctors: 2,
      maxFrontDesk: 1,
      maxUsers: 3,
      maxClinics: 1,
    },
    features: {
      frontDeskDashboard: true,
      ownerDashboard: true,
      doctorAssignment: true,
      multiDoctorQueues: true,
      inventory: true,
      advancedAnalytics: true,
      doctorWiseAnalytics: true,
    },
  },
  enterprise: {
    id: 'enterprise',
    name: 'Enterprise',
    pricePaise: 0,
    priceLabel: 'Custom',
    period: '',
    limits: {
      maxDoctors: 99,
      maxFrontDesk: 99,
      maxUsers: 99,
      maxClinics: 1,
    },
    features: {
      frontDeskDashboard: true,
      ownerDashboard: true,
      doctorAssignment: true,
      multiDoctorQueues: true,
      inventory: true,
      advancedAnalytics: true,
      doctorWiseAnalytics: true,
    },
  },
};

export const EXPENSE_CATEGORIES = [
  'Clinic rent',
  'Electricity',
  'Medical consumables',
  'Medicines',
  'Equipment',
  'Maintenance',
  'Staff salary',
  'Internet',
  'Software subscriptions',
  'Miscellaneous expenses',
];

export const VISIT_STATUSES = [
  'REGISTERED',
  'WAITING',
  'IN_CONSULTATION',
  'CONSULTED',
  'COMPLETED',
  'CANCELLED',
];

export const APPOINTMENT_STATUSES = [
  'Scheduled',
  'Confirmed',
  'Checked In',
  'In Consultation',
  'Completed',
  'Cancelled',
  'No Show',
];

export const formatINRFromPaise = (paise) => {
  const rupees = Number(paise || 0) / 100;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: rupees % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(rupees);
};

export const rupeesToPaise = (rupees) => {
  const num = Number(rupees);
  if (Number.isNaN(num) || num < 0) return 0;
  return Math.round(num * 100);
};

export const paiseToRupees = (paise) => Number(paise || 0) / 100;

export const getPermissions = (role, planId = 'pro') => {
  const plan = PLAN_CATALOG[planId] || PLAN_CATALOG.pro;
  const isOwner = role === ROLES.OWNER_DOCTOR;
  const isDoctor = role === ROLES.DOCTOR || isOwner;
  const isFrontDesk = role === ROLES.FRONT_DESK;
  const isSuperAdmin = role === ROLES.SUPER_ADMIN;

  return {
    canRegisterPatient: isDoctor || isFrontDesk,
    canManageAppointments: isDoctor || isFrontDesk,
    canManageQueue: isDoctor || isFrontDesk,
    canAssignDoctor: (isOwner || isFrontDesk) && plan.features.doctorAssignment,
    canPerformConsultation: isDoctor,
    canCreatePrescription: isDoctor,
    canViewMedicalHistory: isDoctor,
    canManageBilling: isOwner || isFrontDesk || (planId === 'essential' && isDoctor),
    canRecordPayment: isOwner || isFrontDesk || (planId === 'essential' && isDoctor),
    canApproveRefund: isOwner,
    canManageExpenses: isOwner || (planId === 'essential' && isDoctor),
    canManageInventory: (isOwner || isFrontDesk) && plan.features.inventory,
    canManageStaff: isOwner && planId !== 'essential',
    canManageSubscription: isOwner,
    canManageSettings: isOwner,
    canViewOwnerDashboard: isOwner && plan.features.ownerDashboard,
    canViewFrontDeskDashboard: (isOwner || isFrontDesk) && plan.features.frontDeskDashboard,
    canAccessSuperAdmin: isSuperAdmin,
  };
};

export const getSession = () => {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const saveSession = (sessionObj) => {
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(sessionObj));
  broadcastSync(sessionObj?.tenantId || sessionObj?.email);
};

export const clearSession = () => {
  sessionStorage.removeItem(SESSION_KEY);
  signOutSupabase();
};

const getTenantStorageKey = (tenantId) => `carenexxa_tenant_${tenantId || 'default'}`;

const buildInitialTenantData = (session) => {
  const hospitalName = session?.hospitalName || 'Your Hospital';
  const email = session?.email || '';
  const planId = session?.planId || 'essential';
  const doctors = (session?.doctors || []).map((d, i) => ({
    id: d.id || `DOC-0${i + 1}`,
    name: d.name,
    qualification: d.qualification || 'MBBS',
    dept: d.dept || 'General Medicine',
    regNo: d.regNo || '',
    feePaise: rupeesToPaise(d.fee ?? 0),
    followUpFeePaise: rupeesToPaise(d.followUpFee ?? 0),
    start: d.start || '09:00',
    end: d.end || '17:00',
    active: true,
  }));

  const frontDeskStaff = [];

  return {
    tenantId: session?.tenantId || email,
    settings: {
      clinicName: hospitalName,
      address: session?.address || '402 Medical Square, Pune, Maharashtra',
      phone: session?.phone || '+91 87 67 87 8004',
      email,
      upiId: 'carenexxa@okicici',
      invoicePrefix: 'HOSP-2026-',
      rxPrefix: 'RX-2026-',
      printPaperSize: 'A5',
      apptDurationMin: 20,
      allowOverlap: false,
      currency: 'INR',
      timezone: 'Asia/Kolkata',
    },
    subscription: {
      planId: 'essential',
      status: session?.subscriptionStatus || 'Unsubscribed', // 'Unsubscribed' | 'Payment Pending' | 'Active' | 'Expired'
      startDate: null,
      renewalDate: null,
      payments: [],
    },
    notifications: {
      renewalReminders: true,
      securityAlerts: true,
      supportUpdates: true,
    },
    setupComplete: Boolean(session?.onboarded),
    doctors,
    staff: frontDeskStaff,
    patients: [],
    appointments: [],
    visits: [],
    consultations: [],
    prescriptions: [],
    invoices: [],
    payments: [],
    expenses: [],
    inventory: [],
    inventoryTransactions: [],
    auditLogs: [
      {
        id: 'AUD-001',
        timestamp: new Date().toISOString(),
        actor: email,
        action: 'WORKSPACE_INITIALIZED',
        detail: `${hospitalName} activated on ${planId} plan`,
      },
    ],
  };
};

export const loadTenantData = (session) => {
  if (!session) return null;
  const tenantId = session.tenantId || session.email;
  const key = getTenantStorageKey(tenantId);
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore storage parse failure and recreate initial tenant
  }
  const initial = buildInitialTenantData(session);
  saveTenantData(tenantId, initial);
  registerTenantInIndex(initial);
  return initial;
};

export const saveTenantData = (tenantId, data, { skipCloud = false } = {}) => {
  const key = getTenantStorageKey(tenantId);
  localStorage.setItem(key, JSON.stringify(data));
  registerTenantInIndex(data);
  broadcastSync(tenantId);
  if (!skipCloud) {
    queueSupabaseSync(data);
  }
};

export const cacheTenantFromCloud = (tenantId, data) => {
  saveTenantData(tenantId, data, { skipCloud: true });
};

export const registerTenantInIndex = (data) => {
  try {
    const raw = localStorage.getItem(TENANTS_INDEX_KEY);
    const list = raw ? JSON.parse(raw) : [];
    const summary = {
      tenantId: data.tenantId,
      clinicName: data.settings.clinicName,
      email: data.settings.email,
      planId: data.subscription.planId,
      status: data.subscription.status,
      doctorsCount: data.doctors.filter((d) => d.active).length,
      staffCount: data.staff.filter((s) => s.active).length,
      patientsCount: data.patients.length,
      updatedAt: new Date().toISOString(),
    };
    const next = [summary, ...list.filter((t) => t.tenantId !== data.tenantId)];
    localStorage.setItem(TENANTS_INDEX_KEY, JSON.stringify(next));
  } catch {
    // ignore index write failure
  }
};

export const loadAllTenantsForSuperAdmin = () => {
  try {
    const raw = localStorage.getItem(TENANTS_INDEX_KEY);
    const list = raw ? JSON.parse(raw) : [];
    if (list.length > 0) return list;
  } catch {
    // ignore
  }
  return [];
};

export const broadcastSync = (tenantId) => {
  window.dispatchEvent(new CustomEvent('carenexxa:sync', { detail: { tenantId } }));
  if (typeof BroadcastChannel !== 'undefined') {
    try {
      const ch = new BroadcastChannel(SYNC_CHANNEL);
      ch.postMessage({ tenantId, ts: Date.now() });
      ch.close();
    } catch {
      // ignore if unsupported
    }
  }
};

export const subscribeToTenantSync = (tenantId, callback) => {
  const onCustom = (e) => {
    if (!e.detail?.tenantId || e.detail.tenantId === tenantId) callback();
  };
  const onStorage = (e) => {
    if (e.key === getTenantStorageKey(tenantId) || e.key === SESSION_KEY) callback();
  };
  window.addEventListener('carenexxa:sync', onCustom);
  window.addEventListener('storage', onStorage);

  let ch = null;
  if (typeof BroadcastChannel !== 'undefined') {
    try {
      ch = new BroadcastChannel(SYNC_CHANNEL);
      ch.onmessage = (e) => {
        if (!e.data?.tenantId || e.data.tenantId === tenantId) callback();
      };
    } catch {
      ch = null;
    }
  }

  return () => {
    window.removeEventListener('carenexxa:sync', onCustom);
    window.removeEventListener('storage', onStorage);
    if (ch) ch.close();
  };
};

export const computeInvoiceTotals = (invoice) => {
  const subtotalPaise = (invoice.items || []).reduce(
    (sum, item) => sum + Number(item.qty || 0) * Number(item.unitPricePaise || 0),
    0
  );
  const discountPaise = Number(invoice.discountPaise || 0);
  const taxPaise = Number(invoice.taxPaise || 0);
  const finalPaise = Math.max(0, subtotalPaise - discountPaise + taxPaise);
  const paidPaise = Number(invoice.paidPaise || 0);
  const duePaise = Math.max(0, finalPaise - paidPaise);
  return { subtotalPaise, discountPaise, taxPaise, finalPaise, paidPaise, duePaise };
};

export const appendAuditLog = (data, actor, action, detail) => ({
  ...data,
  auditLogs: [
    {
      id: `AUD-${Date.now()}`,
      timestamp: new Date().toISOString(),
      actor,
      action,
      detail,
    },
    ...(data.auditLogs || []).slice(0, 99),
  ],
});
