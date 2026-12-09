import React, { useCallback, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';
import { signOutUser } from '../lib/supabaseAuth';
import { AuthContext } from './useAuth';

export const AuthProvider = ({ children }) => {
  const [claims, setClaims] = useState(null);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(Boolean(isSupabaseConfigured && supabase));

  const fetchProfile = useCallback(async (userId) => {
    if (!supabase || !userId) {
      setProfile(null);
      return null;
    }
    const { data, error } = await supabase
      .from('clinic_profiles')
      .select('id, email, hospital_name, phone, plan_id, subscription_status, updated_at')
      .eq('id', userId)
      .maybeSingle();
    if (!error && data) {
      setProfile(data);
      return data;
    }
    return null;
  }, []);

  const syncAuthState = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) {
      setClaims(null);
      setUser(null);
      setProfile(null);
      setLoading(false);
      return;
    }

    try {
      const { data: claimsData } = await supabase.auth.getClaims();
      const nextClaims = claimsData?.claims || null;
      setClaims(nextClaims);

      if (!nextClaims?.sub) {
        setUser(null);
        setProfile(null);
        return;
      }

      const [{ data: userData }] = await Promise.all([
        supabase.auth.getUser(),
        fetchProfile(nextClaims.sub),
      ]);
      setUser(userData?.user || null);
    } finally {
      setLoading(false);
    }
  }, [fetchProfile]);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      return undefined;
    }

    syncAuthState();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      syncAuthState();
    });

    return () => subscription.unsubscribe();
  }, [syncAuthState]);

  const refreshProfile = useCallback(async () => {
    if (claims?.sub) {
      return fetchProfile(claims.sub);
    }
    return null;
  }, [claims?.sub, fetchProfile]);

  const signOut = useCallback(async () => {
    await signOutUser();
    setClaims(null);
    setUser(null);
    setProfile(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        claims,
        user,
        profile,
        loading,
        isAuthenticated: Boolean(claims?.sub),
        refreshProfile,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
