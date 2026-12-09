import { isSupabaseConfigured, supabase } from './supabaseClient';

let syncState = {
  status: isSupabaseConfigured ? 'idle' : 'local_only',
  message: '',
  lastSyncedAt: null,
};

let syncTimer = null;
const statusListeners = new Set();

const setSyncState = (next) => {
  syncState = { ...syncState, ...next };
  statusListeners.forEach((cb) => {
    try {
      cb(syncState);
    } catch {
      // ignore listener error
    }
  });
};

export const getCloudSyncStatus = () => syncState;

export const subscribeCloudSyncStatus = (cb) => {
  statusListeners.add(cb);
  cb(syncState);
  return () => statusListeners.delete(cb);
};

const isMissingSchemaError = (err) => {
  const code = err?.code || '';
  const msg = String(err?.message || '').toLowerCase();
  return (
    code === '42P01' ||
    code === 'PGRST205' ||
    msg.includes('does not exist') ||
    msg.includes('could not find the table')
  );
};

const computeTotalPaise = (inv) => {
  const subtotal = (inv.items || []).reduce(
    (sum, item) => sum + Number(item.qty || 0) * Number(item.unitPricePaise || 0),
    0
  );
  return Math.max(0, subtotal - Number(inv.discountPaise || 0) + Number(inv.taxPaise || 0));
};

export const signUpWithSupabase = async ({ email, password, hospitalName, phone }) => {
  if (!isSupabaseConfigured || !supabase) {
    return { skipped: true };
  }
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        hospital_name: hospitalName,
        phone,
      },
    },
  });
  return {
    user: data?.user || null,
    session: data?.session || null,
    emailConfirmationRequired: Boolean(data?.user && !data?.session),
    error,
  };
};

export const signInWithSupabase = async ({ email, password }) => {
  if (!isSupabaseConfigured || !supabase) {
    return { skipped: true };
  }
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  return {
    user: data?.user || null,
    session: data?.session || null,
    error,
  };
};

export const verifySupabaseOtp = async ({ email, token }) => {
  if (!isSupabaseConfigured || !supabase) {
    return { skipped: true };
  }
  const { data, error } = await supabase.auth.verifyOtp({
    email,
    token,
    type: 'signup',
  });
  return {
    user: data?.user || null,
    session: data?.session || null,
    error,
  };
};

export const signOutSupabase = async () => {
  if (!isSupabaseConfigured || !supabase) return;
  try {
    await supabase.auth.signOut();
  } catch {
    // ignore signout network error
  }
};

export const registerAccountInTable = async ({ email, password, hospitalName, phone }) => {
  if (!isSupabaseConfigured || !supabase) return { skipped: true };
  try {
    const { data, error } = await supabase.rpc('register_clinic_account', {
      p_email: email,
      p_password: password,
      p_hospital_name: hospitalName,
      p_phone: phone || null,
    });
    if (error) {
      return {
        account: null,
        missingTable: isMissingSchemaError(error),
        error,
      };
    }
    const row = Array.isArray(data) ? data[0] : data;
    return { account: row || null, error: null };
  } catch (err) {
    return { account: null, error: err };
  }
};

export const verifyLoginInTable = async ({ email, password }) => {
  if (!isSupabaseConfigured || !supabase) return { skipped: true };
  try {
    const { data, error } = await supabase.rpc('verify_clinic_login', {
      p_email: email,
      p_password: password,
    });
    if (error) {
      return {
        account: null,
        missingTable: isMissingSchemaError(error),
        error,
      };
    }
    const row = Array.isArray(data) ? data[0] : data;
    return { account: row || null, error: null };
  } catch (err) {
    return { account: null, error: err };
  }
};

export const markAccountVerifiedInTable = async (email) => {
  if (!isSupabaseConfigured || !supabase || !email) return { skipped: true };
  try {
    const { data, error } = await supabase.rpc('mark_clinic_account_verified', {
      p_email: email,
    });
    return { ok: Boolean(data), error };
  } catch (err) {
    return { ok: false, error: err };
  }
};

export const updateAccountPasswordInTable = async ({
  email,
  currentPassword,
  newPassword,
}) => {
  if (!isSupabaseConfigured || !supabase || !email) return { skipped: true };
  try {
    const { data, error } = await supabase.rpc('update_clinic_account_password', {
      p_email: email,
      p_current_password: currentPassword,
      p_new_password: newPassword,
    });
    return { updated: Boolean(data), error };
  } catch (err) {
    return { updated: false, error: err };
  }
};

export const syncClinicToSupabase = async (tenantData) => {
  if (!isSupabaseConfigured || !supabase || !tenantData?.tenantId) {
    setSyncState({ status: 'local_only', message: 'Supabase env not configured' });
    return { ok: false, reason: 'not_configured' };
  }

  try {
    const { data: authData, error: authErr } = await supabase.auth.getSession();
    if (authErr || !authData?.session?.user) {
      setSyncState({
        status: 'local_only',
        message: 'Local session active (sign in with Supabase Auth to sync)',
      });
      return { ok: false, reason: 'no_auth_session' };
    }

    setSyncState({ status: 'syncing', message: 'Syncing to Supabase...' });
    const userId = authData.session.user.id;
    const clinicId = tenantData.tenantId;
    const settings = tenantData.settings || {};
    const sub = tenantData.subscription || {};

    const clinicRow = {
      id: clinicId,
      owner_user_id: userId,
      clinic_name: settings.clinicName || 'CareNexxa Clinic',
      owner_name: tenantData.ownerName || settings.ownerName || settings.clinicName || 'Owner',
      email: settings.email || authData.session.user.email || clinicId,
      phone: settings.phone || null,
      address: settings.address || null,
      reg_no: settings.regNo || null,
      logo_url: settings.logoUrl || null,
      plan_id: sub.planId || 'essential',
      subscription_status: sub.status || 'Unsubscribed',
      subscription_start_date: sub.startDate || null,
      subscription_renewal_date: sub.renewalDate || null,
      verified: true,
      setup_complete: Boolean(tenantData.setupComplete),
      state_json: tenantData,
    };

    const { error: clinicErr } = await supabase
      .from('clinics')
      .upsert(clinicRow, { onConflict: 'id' });

    if (clinicErr) {
      if (isMissingSchemaError(clinicErr)) {
        setSyncState({
          status: 'needs_schema',
          message: 'Run CareNexxa/supabase/schema.sql in Supabase SQL Editor',
        });
      } else {
        setSyncState({ status: 'error', message: clinicErr.message });
      }
      return { ok: false, error: clinicErr };
    }

    const patientsRows = (tenantData.patients || []).map((p) => ({
      clinic_id: clinicId,
      id: p.id,
      name: p.name,
      age: Number(p.age) || null,
      gender: p.gender || null,
      mobile: p.mobile || null,
      allergies: p.allergies || null,
      registered_at: p.registeredAt || null,
      archived: Boolean(p.archived),
    }));
    if (patientsRows.length > 0) {
      await supabase.from('patients').upsert(patientsRows, { onConflict: 'clinic_id,id' });
    }

    const visitsRows = (tenantData.visits || []).map((v) => ({
      clinic_id: clinicId,
      id: v.id,
      token_no: v.tokenNo || null,
      patient_id: v.patientId,
      doctor_id: v.doctorId || 'DOC-01',
      visit_date: v.date || null,
      start_time: v.start || null,
      end_time: v.end || null,
      status: v.status || 'WAITING',
    }));
    if (visitsRows.length > 0) {
      await supabase.from('visits').upsert(visitsRows, { onConflict: 'clinic_id,id' });
    }

    const invoiceRows = (tenantData.invoices || []).map((inv) => ({
      clinic_id: clinicId,
      id: inv.id,
      visit_id: inv.visitId || null,
      patient_id: inv.patientId,
      doctor_id: inv.doctorId || null,
      invoice_date: inv.date || null,
      items: inv.items || [],
      discount_paise: Number(inv.discountPaise || 0),
      tax_paise: Number(inv.taxPaise || 0),
      total_paise: computeTotalPaise(inv),
      paid_paise: Number(inv.paidPaise || 0),
      payment_status: inv.paymentStatus || 'Unpaid',
      lifecycle: inv.lifecycle || 'Confirmed',
      issued_by: settings.email || authData.session.user.email || null,
    }));
    if (invoiceRows.length > 0) {
      await supabase.from('invoices').upsert(invoiceRows, { onConflict: 'clinic_id,id' });
    }

    const paymentRows = (tenantData.payments || []).map((pay) => ({
      clinic_id: clinicId,
      id: pay.id,
      invoice_id: pay.invoiceId || pay.id,
      amount_paise: Number(pay.amountPaise || 0),
      method: pay.method || 'UPI',
      payment_date: pay.date || null,
      recorded_by: settings.email || authData.session.user.email || null,
    }));
    if (paymentRows.length > 0) {
      await supabase.from('payments').upsert(paymentRows, { onConflict: 'clinic_id,id' });
    }

    const auditRows = (tenantData.auditLogs || []).slice(0, 50).map((log) => ({
      clinic_id: clinicId,
      id: log.id,
      actor: log.actor || 'system',
      action: log.action || 'EVENT',
      detail: log.detail || '',
      logged_at: log.timestamp || new Date().toISOString(),
    }));
    if (auditRows.length > 0) {
      await supabase.from('audit_logs').upsert(auditRows, { onConflict: 'clinic_id,id' });
    }

    setSyncState({
      status: 'synced',
      message: 'Synced with Supabase',
      lastSyncedAt: new Date().toISOString(),
    });
    return { ok: true };
  } catch (err) {
    setSyncState({ status: 'error', message: err?.message || 'Supabase sync error' });
    return { ok: false, error: err };
  }
};

export const queueSupabaseSync = (tenantData) => {
  if (!isSupabaseConfigured || !tenantData?.tenantId) return;
  if (syncTimer) clearTimeout(syncTimer);
  syncTimer = setTimeout(() => {
    syncClinicToSupabase(tenantData);
  }, 300);
};

export const hydrateClinicFromSupabase = async (tenantId, localData) => {
  if (!isSupabaseConfigured || !supabase || !tenantId) return null;

  try {
    const { data: authData, error: authErr } = await supabase.auth.getSession();
    if (authErr || !authData?.session?.user) {
      setSyncState({
        status: 'local_only',
        message: 'Local session active (sign in with Supabase Auth to sync)',
      });
      return null;
    }

    const { data: clinicRow, error: fetchErr } = await supabase
      .from('clinics')
      .select('*')
      .eq('id', tenantId)
      .maybeSingle();

    if (fetchErr) {
      if (isMissingSchemaError(fetchErr)) {
        setSyncState({
          status: 'needs_schema',
          message: 'Run CareNexxa/supabase/schema.sql in Supabase SQL Editor',
        });
      } else {
        setSyncState({ status: 'error', message: fetchErr.message });
      }
      return null;
    }

    if (!clinicRow) {
      if (localData) {
        await syncClinicToSupabase(localData);
      }
      return null;
    }

    const remoteState =
      clinicRow.state_json && typeof clinicRow.state_json === 'object'
        ? clinicRow.state_json
        : {};

    const merged = {
      ...(localData || {}),
      ...remoteState,
      tenantId: clinicRow.id,
      setupComplete: clinicRow.setup_complete ?? localData?.setupComplete ?? false,
      settings: {
        ...(localData?.settings || {}),
        ...(remoteState.settings || {}),
        clinicName: clinicRow.clinic_name || remoteState.settings?.clinicName || localData?.settings?.clinicName,
        email: clinicRow.email || remoteState.settings?.email || localData?.settings?.email,
        phone: clinicRow.phone || remoteState.settings?.phone || localData?.settings?.phone,
        address: clinicRow.address || remoteState.settings?.address || localData?.settings?.address,
        regNo: clinicRow.reg_no || remoteState.settings?.regNo || localData?.settings?.regNo || '',
      },
      subscription: {
        ...(localData?.subscription || {}),
        ...(remoteState.subscription || {}),
        planId: clinicRow.plan_id || remoteState.subscription?.planId || 'essential',
        status: clinicRow.subscription_status || remoteState.subscription?.status || 'Unsubscribed',
        startDate: clinicRow.subscription_start_date || remoteState.subscription?.startDate || null,
        renewalDate: clinicRow.subscription_renewal_date || remoteState.subscription?.renewalDate || null,
      },
    };

    setSyncState({
      status: 'synced',
      message: 'Synced with Supabase',
      lastSyncedAt: new Date().toISOString(),
    });
    return merged;
  } catch (err) {
    setSyncState({ status: 'error', message: err?.message || 'Supabase fetch error' });
    return null;
  }
};
