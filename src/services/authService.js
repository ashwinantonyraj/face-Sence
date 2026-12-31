import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';

/**
 * Centralised Supabase Authentication Service.
 * Uses only the public publishable key via supabaseClient.js.
 * Never fakes auth responses or exposes secrets.
 */

function notConfiguredError() {
  return {
    message:
      'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to .env.local and restart the dev server.',
  };
}

export async function getCurrentSession() {
  if (!isSupabaseConfigured || !supabase) {
    return { data: { session: null }, error: null };
  }
  return supabase.auth.getSession();
}

export async function signInWithEmail(email, password) {
  if (!isSupabaseConfigured || !supabase) {
    return { data: null, error: notConfiguredError() };
  }
  return supabase.auth.signInWithPassword({ email, password });
}

export async function signUpWithEmail(email, password, fullName) {
  if (!isSupabaseConfigured || !supabase) {
    return { data: null, error: notConfiguredError() };
  }
  const redirectTo =
    typeof window !== 'undefined' ? `${window.location.origin}/login` : undefined;

  return supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName },
      emailRedirectTo: redirectTo,
    },
  });
}

export async function signOutUser() {
  if (!isSupabaseConfigured || !supabase) {
    return { error: null };
  }
  return supabase.auth.signOut();
}

export async function requestPasswordReset(email) {
  if (!isSupabaseConfigured || !supabase) {
    return { data: null, error: notConfiguredError() };
  }
  const redirectTo =
    typeof window !== 'undefined' ? `${window.location.origin}/reset-password` : undefined;

  return supabase.auth.resetPasswordForEmail(email, { redirectTo });
}

export async function updateUserPassword(newPassword) {
  if (!isSupabaseConfigured || !supabase) {
    return { data: null, error: notConfiguredError() };
  }
  return supabase.auth.updateUser({ password: newPassword });
}
