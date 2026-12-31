import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import {
  getCurrentSession,
  signInWithEmail,
  signUpWithEmail,
  signOutUser,
  requestPasswordReset,
  updateUserPassword,
} from '../services/authService';
import { fetchUserProfile, updateUserProfileInSupabase } from '../services/sessionService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);

  const refreshProfile = useCallback(
    async (userId) => {
      const targetId = userId || user?.id;
      if (!isSupabaseConfigured || !targetId) {
        setProfile(null);
        return null;
      }
      const { data, error } = await fetchUserProfile(targetId);
      if (!error && data) {
        setProfile(data);
        return data;
      }
      return null;
    },
    [user?.id]
  );

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return;
    }

    let mounted = true;
    getCurrentSession().then(async ({ data }) => {
      if (!mounted) return;
      const currentUser = data?.session?.user ?? null;
      setUser(currentUser);
      if (currentUser) {
        const { data: prof } = await fetchUserProfile(currentUser.id);
        if (mounted) setProfile(prof || null);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(async (_event, session) => {
      const nextUser = session?.user ?? null;
      setUser(nextUser);
      if (nextUser) {
        const { data: prof } = await fetchUserProfile(nextUser.id);
        setProfile(prof || null);
      } else {
        setProfile(null);
      }
    });

    return () => {
      mounted = false;
      listener?.subscription?.unsubscribe();
    };
  }, []);

  const signIn = (email, password) => signInWithEmail(email, password);
  const signUp = (email, password, fullName) => signUpWithEmail(email, password, fullName);
  const resetPassword = (email) => requestPasswordReset(email);
  const updatePassword = (newPassword) => updateUserPassword(newPassword);

  const updateProfile = async (updates) => {
    if (!user?.id || !isSupabaseConfigured) {
      return { data: null, error: new Error('Not signed in to Supabase.') };
    }
    const { data, error } = await updateUserProfileInSupabase(user.id, updates);
    if (!error && data) {
      setProfile(data);
    }
    return { data, error };
  };

  const signOut = async () => {
    await signOutUser();
    setUser(null);
    setProfile(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        isSupabaseConfigured,
        signIn,
        signUp,
        signOut,
        resetPassword,
        updatePassword,
        refreshProfile,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
