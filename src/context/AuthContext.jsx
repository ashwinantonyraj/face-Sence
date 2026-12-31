import { createContext, useContext } from 'react';
import { isSupabaseConfigured } from '../lib/supabaseClient';

const AuthContext = createContext(null);

/**
 * AuthProvider kept minimal so FaceSense opens directly into the camera and
 * analysis workspace with ZERO login or authentication screens.
 * Supabase client configuration (VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY)
 * remains intact in src/lib/supabaseClient.js.
 */
export function AuthProvider({ children }) {
  return (
    <AuthContext.Provider
      value={{
        user: null,
        profile: null,
        loading: false,
        isSupabaseConfigured,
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
