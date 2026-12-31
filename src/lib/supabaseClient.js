import { createClient } from '@supabase/supabase-js';

/**
 * Supabase Client Configuration
 *
 * Security rules:
 * - Credentials are read ONLY from Vite environment variables (.env.local).
 * - Never hardcode project URLs or keys inside source files.
 * - Use ONLY your public publishable key (VITE_SUPABASE_PUBLISHABLE_KEY).
 * - NEVER put secret or service_role keys in frontend code.
 */
const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const supabasePublishableKey = (
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || ''
).trim();

const hasValidUrl =
  Boolean(supabaseUrl) &&
  !supabaseUrl.includes('your-project-id') &&
  /^https:\/\/.+\.supabase\.co\/?$/i.test(supabaseUrl);

const hasValidKey =
  Boolean(supabasePublishableKey) &&
  !supabasePublishableKey.toLowerCase().includes('your-publishable-key') &&
  !supabasePublishableKey.toLowerCase().includes('your_publishable_key') &&
  !supabasePublishableKey.startsWith('sb_secret_');

export const isSupabaseConfigured = hasValidUrl && hasValidKey;

export function getSupabaseConfigStatus() {
  const missing = [];
  if (!hasValidUrl) missing.push('VITE_SUPABASE_URL');
  if (!hasValidKey) missing.push('VITE_SUPABASE_PUBLISHABLE_KEY');

  return {
    configured: isSupabaseConfigured,
    hasValidUrl,
    hasValidKey,
    missing,
  };
}

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabasePublishableKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

/**
 * Real end-to-end Supabase connection test.
 * Never fabricates success — returns the real response or exact failure reason.
 */
export async function testSupabaseConnection() {
  const status = getSupabaseConfigStatus();

  if (!status.configured || !supabase) {
    return {
      ok: false,
      stage: 'config',
      message: `Missing or invalid environment variable(s): ${status.missing.join(
        ', '
      )}. Add them to .env.local and restart the Vite dev server.`,
      latencyMs: null,
      hasSession: false,
    };
  }

  const startedAt = performance.now();

  try {
    // 1. Verify Auth endpoint responds with the publishable key
    const { data: sessionData, error: authError } = await supabase.auth.getSession();
    if (authError) {
      return {
        ok: false,
        stage: 'auth',
        message: `Supabase Auth error: ${authError.message}`,
        latencyMs: Math.round(performance.now() - startedAt),
        hasSession: false,
      };
    }

    // 2. Verify PostgreSQL / PostgREST endpoint responds and check if schema.sql is applied
    const { error: dbError } = await supabase
      .from('profiles')
      .select('id')
      .limit(1);

    const latencyMs = Math.round(performance.now() - startedAt);
    const hasSession = Boolean(sessionData?.session);

    if (dbError) {
      // Table not created yet is still a real reachable connection, clearly reported
      if (
        dbError.code === '42P01' ||
        dbError.code === 'PGRST205' ||
        /relation .*profiles.* does not exist/i.test(dbError.message) ||
        /could not find the table/i.test(dbError.message)
      ) {
        return {
          ok: false,
          stage: 'schema_missing',
          message:
            'Connected to Supabase API, but the "profiles" table does not exist yet. Run supabase/schema.sql in your Supabase SQL Editor.',
          latencyMs,
          hasSession,
        };
      }

      return {
        ok: false,
        stage: 'database',
        message: `Database query error (${dbError.code || 'unknown'}): ${dbError.message}`,
        latencyMs,
        hasSession,
      };
    }

    return {
      ok: true,
      stage: 'connected',
      message: hasSession
        ? 'Connected to Supabase Auth and PostgreSQL (signed-in session active).'
        : 'Connected to Supabase Auth and PostgreSQL (no user signed in yet).',
      latencyMs,
      hasSession,
    };
  } catch (err) {
    return {
      ok: false,
      stage: 'network',
      message: `Network error reaching Supabase: ${err?.message || 'Unknown error'}`,
      latencyMs: Math.round(performance.now() - startedAt),
      hasSession: false,
    };
  }
}
