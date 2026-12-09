import { isSupabaseConfigured, supabase } from './supabaseClient';

export const registerClinicAccount = async ({
  email,
  password,
  hospitalName,
  phone,
  planId = 'trial',
}) => {
  if (!isSupabaseConfigured || !supabase) {
    return { user: null, session: null, error: new Error('Supabase is not configured.') };
  }

  const normalizedEmail = email.trim().toLowerCase();
  const cleanHospital = hospitalName.trim();
  const cleanPhone = phone?.trim() || '';
  const cleanPlan = planId || 'trial';

  const authRes = await supabase.auth.signUp({
    email: normalizedEmail,
    password,
    options: {
      emailRedirectTo: `${window.location.origin}/dashboard`,
      data: {
        hospital_name: cleanHospital,
        phone: cleanPhone,
        plan_id: cleanPlan,
      },
    },
  });

  if (authRes.error) {
    return {
      user: null,
      session: null,
      emailConfirmationRequired: false,
      error: authRes.error,
    };
  }

  // Record directory entry in clinic_accounts (non-blocking)
  supabase
    .rpc('register_clinic_account', {
      p_email: normalizedEmail,
      p_password: password,
      p_hospital_name: cleanHospital,
      p_phone: cleanPhone || null,
      p_plan_id: cleanPlan,
    })
    .catch(() => {});

  return {
    user: authRes.data?.user || null,
    session: authRes.data?.session || null,
    emailConfirmationRequired: Boolean(authRes.data?.user && !authRes.data?.session),
    error: null,
  };
};

export const verifyClinicLogin = async ({ email, password }) => {
  if (!isSupabaseConfigured || !supabase) {
    return { user: null, session: null, error: new Error('Supabase is not configured.') };
  }

  const normalizedEmail = email.trim().toLowerCase();
  const authRes = await supabase.auth.signInWithPassword({
    email: normalizedEmail,
    password,
  });

  if (authRes.error) {
    const msg = String(authRes.error.message || '').toLowerCase();
    return {
      user: null,
      session: null,
      emailNotConfirmed: msg.includes('email not confirmed'),
      error: authRes.error,
    };
  }

  // Update last_login_at in clinic_accounts (non-blocking)
  supabase
    .rpc('verify_clinic_login', {
      p_email: normalizedEmail,
      p_password: password,
    })
    .catch(() => {});

  return {
    user: authRes.data?.user || null,
    session: authRes.data?.session || null,
    emailNotConfirmed: false,
    error: null,
  };
};

export const resendVerificationEmail = async (email) => {
  if (!isSupabaseConfigured || !supabase || !email) {
    return { error: new Error('Supabase is not configured.') };
  }
  return supabase.auth.resend({
    type: 'signup',
    email: email.trim().toLowerCase(),
    options: {
      emailRedirectTo: `${window.location.origin}/dashboard`,
    },
  });
};

export const signOutUser = async () => {
  if (!isSupabaseConfigured || !supabase) return { error: null };
  return supabase.auth.signOut();
};
