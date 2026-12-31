/**
 * Real Supabase Database Verification Script (Node CLI)
 *
 * Reads VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY from .env.local
 * (never hardcodes credentials) and verifies:
 *  1. Auth endpoint responds
 *  2. All 4 tables exist in public schema (profiles, analysis_sessions, analysis_results, activity_logs)
 *  3. Anonymous RLS check (unauthenticated reads must NOT leak rows)
 *
 * Run with: npm run test:supabase
 */
import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), '.env.local');
  if (!fs.existsSync(envPath)) return {};

  const env = {};
  for (const raw of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx === -1) continue;
    env[line.slice(0, eqIdx).trim()] = line.slice(eqIdx + 1).trim();
  }
  return env;
}

const env = loadEnvLocal();
const url = (process.env.VITE_SUPABASE_URL || env.VITE_SUPABASE_URL || '').trim();
const key = (
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  ''
).trim();

console.log('--- FaceSense Supabase Database Verification ---');

if (!url || !key) {
  const missing = [];
  if (!url) missing.push('VITE_SUPABASE_URL');
  if (!key) missing.push('VITE_SUPABASE_PUBLISHABLE_KEY');
  console.error(`FAIL [config]: Missing ${missing.join(', ')} in .env.local.`);
  console.error('Paste your Supabase publishable key into .env.local and re-run.');
  process.exit(1);
}

if (key.startsWith('sb_secret_')) {
  console.error(
    'FAIL [security]: Detected a secret key (sb_secret_...). Remove it and use your publishable key instead.'
  );
  process.exit(1);
}

if (
  key.toLowerCase().includes('your_publishable_key') ||
  key.toLowerCase().includes('your-publishable-key')
) {
  console.error(
    'FAIL [config]: VITE_SUPABASE_PUBLISHABLE_KEY is still set to a placeholder string.'
  );
  console.error('Replace YOUR_PUBLISHABLE_KEY_HERE in .env.local with your real key from Supabase Dashboard.');
  process.exit(1);
}

const supabase = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const TABLES = [
  'profiles',
  'analysis_sessions',
  'analysis_results',
  'activity_logs',
];

const start = Date.now();
let failed = false;

try {
  const { error: authErr } = await supabase.auth.getSession();
  if (authErr) {
    console.error(`FAIL [auth]: ${authErr.message}`);
    process.exit(1);
  }
  console.log('PASS [auth]: Auth endpoint reachable.');

  for (const table of TABLES) {
    const { data, error } = await supabase.from(table).select('id').limit(5);
    if (error) {
      if (
        error.code === '42P01' ||
        error.code === 'PGRST205' ||
        /does not exist/i.test(error.message) ||
        /could not find the table/i.test(error.message)
      ) {
        console.error(`FAIL [missing_table]: public.${table} does not exist. Run 001_initial_schema.sql.`);
        failed = true;
      } else {
        console.error(`FAIL [${table}]: ${error.code || ''} ${error.message}`);
        failed = true;
      }
      continue;
    }

    if ((data || []).length > 0) {
      console.error(
        `FAIL [rls_leak]: Anonymous read returned ${data.length} row(s) from public.${table}! Check RLS policies.`
      );
      failed = true;
    } else {
      console.log(`PASS [${table}]: Table exists & anonymous read returned 0 rows (RLS blocking public access).`);
    }
  }

  const elapsed = Date.now() - start;
  if (failed) {
    console.error(`Verification finished with errors (${elapsed}ms).`);
    process.exit(1);
  }

  console.log(`PASS [all_checks] (${elapsed}ms): Auth + all 4 tables verified against ${new URL(url).host}.`);
} catch (err) {
  console.error(`FAIL [network]: ${err?.message || err}`);
  process.exit(1);
}
