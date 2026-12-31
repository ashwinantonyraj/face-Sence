/**
 * Real End-to-End Supabase Integration & RLS Test Script
 *
 * Tests all 7 steps directly against your real Supabase project using ONLY
 * VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY from .env.local.
 * NEVER uses fake database responses or secret keys.
 *
 * Run with: npm run test:supabase:e2e
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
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

function makeClient() {
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function report(step, status, detail) {
  console.log(`[${status}] Step ${step}: ${detail}`);
}

console.log('=== FaceSense Real Supabase End-to-End Test ===');

// Step 1: Configuration & Connection check
if (!url || !key) {
  const missing = [];
  if (!url) missing.push('VITE_SUPABASE_URL');
  if (!key) missing.push('VITE_SUPABASE_PUBLISHABLE_KEY');
  report(1, 'FAIL', `Missing ${missing.join(', ')} in .env.local. Cannot connect to Supabase.`);
  report(2, 'SKIP', 'Blocked by Step 1 (missing credentials).');
  report(3, 'SKIP', 'Blocked by Step 1 (missing credentials).');
  report(4, 'SKIP', 'Blocked by Step 1 (missing credentials).');
  report(5, 'SKIP', 'Blocked by Step 1 (missing credentials).');
  report(6, 'SKIP', 'Blocked by Step 1 (missing credentials).');
  report(7, 'INFO', 'Add your publishable key to .env.local, run 001_initial_schema.sql, then re-run: npm run test:supabase:e2e');
  process.exit(1);
}

if (key.startsWith('sb_secret_')) {
  report(1, 'FAIL', 'Security error: sb_secret_ key detected. Use your publishable key (sb_publishable_...) only.');
  process.exit(1);
}

if (
  key.toLowerCase().includes('your_publishable_key') ||
  key.toLowerCase().includes('your-publishable-key')
) {
  report(1, 'FAIL', 'VITE_SUPABASE_PUBLISHABLE_KEY is still a placeholder string. Replace YOUR_PUBLISHABLE_KEY_HERE in .env.local with your real Supabase publishable key.');
  process.exit(1);
}

const anonClient = makeClient();
const userAClient = makeClient();
const userBClient = makeClient();

try {
  const { error: authPingErr } = await anonClient.auth.getSession();
  if (authPingErr) {
    report(1, 'FAIL', `Auth endpoint error: ${authPingErr.message}`);
    process.exit(1);
  }

  for (const table of ['profiles', 'analysis_sessions', 'analysis_results', 'activity_logs']) {
    const { data, error } = await anonClient.from(table).select('id').limit(1);
    if (error) {
      report(1, 'FAIL', `Table public.${table} check failed (${error.code || 'err'}): ${error.message}`);
      process.exit(1);
    }
    if ((data || []).length > 0) {
      report(1, 'FAIL', `RLS leak detected: anonymous user could read public.${table}!`);
      process.exit(1);
    }
  }
  report(1, 'PASS', `Connected to ${new URL(url).host}; all 4 tables exist and block anonymous reads.`);
} catch (err) {
  report(1, 'FAIL', `Network error reaching Supabase: ${err?.message || err}`);
  process.exit(1);
}

// Generate unique test accounts
const suffix = crypto.randomBytes(4).toString('hex');
const emailA = `facesense.test.a.${suffix}@example.com`;
const emailB = `facesense.test.b.${suffix}@example.com`;
const password = `FsTest!${crypto.randomBytes(8).toString('hex')}`;

// Step 2: Register Test Account A
const { data: signUpA, error: signUpAErr } = await userAClient.auth.signUp({
  email: emailA,
  password,
  options: { data: { full_name: 'FaceSense Test User A' } },
});

if (signUpAErr) {
  report(2, 'FAIL', `Registration failed for ${emailA}: ${signUpAErr.message}`);
  process.exit(1);
}
const userAId = signUpA?.user?.id;
report(2, 'PASS', `Registered test account A (${emailA}, id=${userAId}).`);

// Step 3: Log in with Test Account A
const { data: signInA, error: signInAErr } = await userAClient.auth.signInWithPassword({
  email: emailA,
  password,
});

if (signInAErr || !signInA?.session) {
  report(
    3,
    'FAIL',
    `Login failed for ${emailA}: ${signInAErr?.message || 'No session returned'}. ` +
      'If email confirmation is enabled in Supabase Auth, confirm the user or temporarily disable "Confirm email" in Authentication -> Providers -> Email for local testing.'
  );
  process.exit(1);
}
report(3, 'PASS', `Logged in as test account A (session active).`);

// Check automatic profile creation trigger
const { data: profileA, error: profileAErr } = await userAClient
  .from('profiles')
  .select('id, full_name, email')
  .eq('id', userAId)
  .maybeSingle();

if (profileAErr || !profileA) {
  report(
    3,
    'FAIL',
    `Automatic profile row missing for User A: ${profileAErr?.message || '0 rows returned'}. Verify on_auth_user_created trigger in 001_initial_schema.sql.`
  );
  process.exit(1);
}
report(3, 'PASS', `Auto-created profile verified (full_name="${profileA.full_name}", email="${profileA.email}").`);

// Step 4: Save one test analysis session (+ result + activity log)
const startedAt = new Date().toISOString();
const { data: insertedSession, error: insertSessionErr } = await userAClient
  .from('analysis_sessions')
  .insert({
    user_id: userAId,
    session_name: `Integration Test Session ${suffix}`,
    started_at: startedAt,
    completed_at: startedAt,
    duration_seconds: 12,
    status: 'completed',
  })
  .select()
  .single();

if (insertSessionErr || !insertedSession) {
  report(4, 'FAIL', `Could not insert analysis_sessions row: ${insertSessionErr?.message}`);
  process.exit(1);
}

const { data: insertedResult, error: insertResultErr } = await userAClient
  .from('analysis_results')
  .insert({
    session_id: insertedSession.id,
    user_id: userAId,
    landmark_count: 0,
    expression_coefficients: {},
    colour_statistics: { test_only: true },
  })
  .select()
  .single();

if (insertResultErr || !insertedResult) {
  report(4, 'FAIL', `Could not insert analysis_results row: ${insertResultErr?.message}`);
  process.exit(1);
}

const { error: insertLogErr } = await userAClient.from('activity_logs').insert({
  user_id: userAId,
  activity_type: 'integration_test',
  description: `Automated test session ${insertedSession.id}`,
});

if (insertLogErr) {
  report(4, 'FAIL', `Could not insert activity_logs row: ${insertLogErr.message}`);
  process.exit(1);
}
report(4, 'PASS', `Saved session (${insertedSession.id}), result (${insertedResult.id}), and activity log.`);

// Step 5: Retrieve that session from the database
const { data: fetchedSession, error: fetchErr } = await userAClient
  .from('analysis_sessions')
  .select('id, session_name, status, analysis_results(id, landmark_count, colour_statistics)')
  .eq('id', insertedSession.id)
  .single();

if (fetchErr || !fetchedSession || fetchedSession.id !== insertedSession.id) {
  report(5, 'FAIL', `Failed to retrieve session ${insertedSession.id}: ${fetchErr?.message || 'Not found'}`);
  process.exit(1);
}
report(
  5,
  'PASS',
  `Retrieved session "${fetchedSession.session_name}" with ${fetchedSession.analysis_results?.length || 0} linked result row(s).`
);

// Step 6: Verify another user (User B) CANNOT access User A's records
const { data: signUpB, error: signUpBErr } = await userBClient.auth.signUp({
  email: emailB,
  password,
  options: { data: { full_name: 'FaceSense Test User B' } },
});

if (signUpBErr) {
  report(6, 'FAIL', `Could not register User B (${emailB}): ${signUpBErr.message}`);
  process.exit(1);
}

const { data: signInB, error: signInBErr } = await userBClient.auth.signInWithPassword({
  email: emailB,
  password,
});

if (signInBErr || !signInB?.session) {
  report(6, 'FAIL', `Could not log in User B: ${signInBErr?.message || 'No session'}`);
  process.exit(1);
}

const userBId = signInB.user.id;
const { data: bReadSession } = await userBClient
  .from('analysis_sessions')
  .select('id')
  .eq('id', insertedSession.id);
const { data: bReadResult } = await userBClient
  .from('analysis_results')
  .select('id')
  .eq('id', insertedResult.id);
const { data: bReadProfile } = await userBClient
  .from('profiles')
  .select('id')
  .eq('id', userAId);
const { data: bReadLog } = await userBClient
  .from('activity_logs')
  .select('id')
  .eq('user_id', userAId);

// Also verify User B cannot insert a result referencing User A's session
const { error: bCrossInsertErr } = await userBClient.from('analysis_results').insert({
  session_id: insertedSession.id,
  user_id: userBId,
  landmark_count: 0,
  expression_coefficients: {},
  colour_statistics: {},
});

const leakFound =
  (bReadSession?.length || 0) > 0 ||
  (bReadResult?.length || 0) > 0 ||
  (bReadProfile?.length || 0) > 0 ||
  (bReadLog?.length || 0) > 0 ||
  !bCrossInsertErr;

if (leakFound) {
  report(
    6,
    'FAIL',
    `RLS violation! sessions=${bReadSession?.length}, results=${bReadResult?.length}, profile=${bReadProfile?.length}, logs=${bReadLog?.length}, crossInsertAllowed=${!bCrossInsertErr}`
  );
  process.exit(1);
}

report(
  6,
  'PASS',
  'RLS isolation verified: User B read 0 of User A’s rows across all 4 tables and cross-user result insert was blocked.'
);

// Clean up test session owned by User A (cascade removes analysis_results row)
const { error: delErr } = await userAClient
  .from('analysis_sessions')
  .delete()
  .eq('id', insertedSession.id);

if (delErr) {
  report(7, 'INFO', `All tests passed, but could not auto-delete test session ${insertedSession.id}: ${delErr.message}`);
} else {
  report(
    7,
    'PASS',
    `All 6 checks passed! Cleaned up test session ${insertedSession.id}. You can delete test auth users (${emailA}, ${emailB}) from Supabase Dashboard -> Authentication -> Users.`
  );
}
