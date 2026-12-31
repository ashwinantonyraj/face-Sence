import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';

/**
 * Supabase Database Service
 * Aligned 1:1 with supabase/migrations/001_initial_schema.sql
 *
 * Tables:
 * - public.profiles
 * - public.analysis_sessions
 * - public.analysis_results
 * - public.activity_logs
 *
 * Privacy guarantee: NO camera images or raw frames are stored.
 */

function formatDuration(seconds = 0) {
  const safe = Math.max(0, Math.round(seconds));
  const mins = String(Math.floor(safe / 60)).padStart(2, '0');
  const secs = String(safe % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

export function formatSessionRecord(session, result) {
  const durationSeconds = session.duration_seconds ?? 0;
  const faceDetected = Boolean(result && (result.landmark_count ?? 0) > 0);

  return {
    id: session.id,
    dbId: session.id,
    title: session.session_name,
    date: new Date(session.started_at || session.created_at).toLocaleString(),
    startedAt: session.started_at,
    completedAt: session.completed_at,
    createdAt: session.created_at,
    duration: formatDuration(durationSeconds),
    durationSeconds,
    source:
      result?.colour_statistics?.sourceType === 'image_upload'
        ? 'Image Upload (Supabase)'
        : 'Webcam (Supabase)',
    status: session.status || 'completed',
    isSample: false,
    storageMode: 'supabase',
    faceDetected,
    facesCount: faceDetected ? 1 : 0,
    landmarkCount: result?.landmark_count ?? 0,
    confidence: faceDetected ? 'MediaPipe Live' : 'No landmarks recorded',
    geometry: result
      ? {
          faceWidthPx: result.face_width,
          faceHeightPx: result.face_height,
          widthToHeightRatio: result.face_ratio,
          symmetryPct: result.symmetry_measurement,
          leftEyeWidthPx: result.left_eye_distance,
          rightEyeWidthPx: result.right_eye_distance,
          noseWidthPx: result.nose_width,
          mouthWidthPx: result.mouth_width,
        }
      : {},
    heatmap: result?.colour_statistics || {},
    expressions: result?.expression_coefficients || {},
    headRotation:
      result &&
      (result.head_rotation_x != null ||
        result.head_rotation_y != null ||
        result.head_rotation_z != null)
        ? {
            pitch: result.head_rotation_x,
            yaw: result.head_rotation_y,
            roll: result.head_rotation_z,
          }
        : null,
    reportPayload:
      result?.report_payload && Object.keys(result.report_payload).length > 0
        ? result.report_payload
        : null,
    imageQuality:
      result?.image_quality && Object.keys(result.image_quality).length > 0
        ? result.image_quality
        : null,
  };
}

/**
 * Fetches the authenticated user's profile row from public.profiles.
 */
export async function fetchUserProfile(userId) {
  if (!isSupabaseConfigured || !supabase || !userId) {
    return { data: null, error: null };
  }

  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, email, avatar_url, created_at, updated_at')
    .eq('id', userId)
    .maybeSingle();

  return { data, error };
}

/**
 * Updates only the authenticated user's own profile row.
 */
export async function updateUserProfileInSupabase(userId, updates) {
  if (!isSupabaseConfigured || !supabase || !userId) {
    return {
      data: null,
      error: new Error('Supabase not configured or user not signed in.'),
    };
  }

  const { data, error } = await supabase
    .from('profiles')
    .update({
      full_name: updates.fullName ?? '',
      avatar_url: updates.avatarUrl || null,
    })
    .eq('id', userId)
    .select('id, full_name, email, avatar_url, created_at, updated_at')
    .single();

  return { data, error };
}

/**
 * Creates a new analysis session row (status: in_progress or completed).
 */
export async function createAnalysisSession(userId, sessionName, startedAt) {
  if (!isSupabaseConfigured || !supabase || !userId) {
    return {
      data: null,
      error: new Error('Supabase not configured or user not signed in.'),
    };
  }

  const { data, error } = await supabase
    .from('analysis_sessions')
    .insert({
      user_id: userId,
      session_name: sessionName || 'Facial Analysis Session',
      started_at: startedAt || new Date().toISOString(),
      status: 'in_progress',
      duration_seconds: 0,
    })
    .select()
    .single();

  return { data, error };
}

/**
 * Saves a complete analysis session + real numerical measurements + activity log.
 * Never fabricates missing numbers: unmeasured fields are stored as null.
 */
export async function saveAnalysisSessionToSupabase(userId, payload) {
  if (!isSupabaseConfigured || !supabase || !userId) {
    return {
      data: null,
      error: new Error('Supabase not configured or user not signed in.'),
    };
  }

  const startedAt = payload.startedAt || new Date().toISOString();
  const completedAt = payload.completedAt || new Date().toISOString();
  const g = payload.geometry || {};
  const r = payload.headRotation || {};
  const colourStats = payload.heatmap
    ? { ...payload.heatmap, sourceType: payload.sourceType || 'webcam' }
    : { sourceType: payload.sourceType || 'webcam' };

  // 1. Insert session
  const { data: sessionRow, error: sessionErr } = await supabase
    .from('analysis_sessions')
    .insert({
      user_id: userId,
      session_name: payload.title || 'Facial Analysis Session',
      started_at: startedAt,
      completed_at: completedAt,
      duration_seconds: Math.max(0, Math.round(payload.durationSeconds ?? 0)),
      status: 'completed',
    })
    .select()
    .single();

  if (sessionErr) return { data: null, error: sessionErr };

  // 2. Insert real numerical measurements into analysis_results
  const baseResult = {
    session_id: sessionRow.id,
    user_id: userId,
    landmark_count: Math.max(0, Math.round(payload.landmarkCount ?? 0)),
    face_width: g.faceWidthPx ?? null,
    face_height: g.faceHeightPx ?? null,
    face_ratio: g.widthToHeightRatio ?? null,
    symmetry_measurement: g.symmetryPct ?? null,
    left_eye_distance: g.leftEyeWidthPx ?? null,
    right_eye_distance: g.rightEyeWidthPx ?? null,
    nose_width: g.noseWidthPx ?? null,
    mouth_width: g.mouthWidthPx ?? null,
    head_rotation_x: r.pitch ?? null,
    head_rotation_y: r.yaw ?? null,
    head_rotation_z: r.roll ?? null,
    expression_coefficients: payload.expressions || {},
    colour_statistics: colourStats,
  };

  let { data: resultRow, error: resultErr } = await supabase
    .from('analysis_results')
    .insert({
      ...baseResult,
      face_shape: payload.reportPayload?.faceShape?.shape || null,
      facial_landmarks: payload.landmarkCount
        ? { count: payload.landmarkCount, topology: 'mediapipe-478' }
        : {},
      facial_measurements: g,
      skin_observations: payload.reportPayload?.skinAnalysis || {},
      colour_analysis: payload.reportPayload?.colourAnalysis || {},
      hairstyle_recommendations: payload.reportPayload?.styleRecommendations?.hairstyles || [],
      fashion_recommendations: payload.reportPayload?.styleRecommendations?.fashion || [],
      glasses_recommendations: payload.reportPayload?.styleRecommendations?.eyewear || {},
      confidence_information: payload.imageQuality || {},
      report_payload: payload.reportPayload || {},
      image_quality: payload.imageQuality || {},
      preferences_snapshot: payload.preferencesSnapshot || {},
    })
    .select()
    .single();

  // Backwards-compatible fallback if migrations 002/003 haven't been executed yet
  if (
    resultErr &&
    /report_payload|image_quality|preferences_snapshot|face_shape|facial_landmarks|facial_measurements|skin_observations|colour_analysis|hairstyle_recommendations|fashion_recommendations|glasses_recommendations|confidence_information/i.test(
      resultErr.message || ''
    )
  ) {
    const retry = await supabase
      .from('analysis_results')
      .insert(baseResult)
      .select()
      .single();
    resultRow = retry.data;
    resultErr = retry.error;
  }

  if (resultErr) return { data: null, error: resultErr };

  // 3. Log activity for audit history
  await logUserActivity(
    userId,
    payload.sourceType === 'image_upload' ? 'heatmap_saved' : 'analysis_saved',
    `Saved numerical results for "${sessionRow.session_name}"`
  );

  return {
    data: formatSessionRecord(sessionRow, resultRow),
    error: null,
  };
}

/**
 * Retrieves all analysis sessions (with joined results) owned by userId.
 */
export async function fetchUserSessions(userId) {
  if (!isSupabaseConfigured || !supabase || !userId) {
    return { data: [], error: null };
  }

  const { data, error } = await supabase
    .from('analysis_sessions')
    .select(
      `
      id,
      user_id,
      session_name,
      started_at,
      completed_at,
      duration_seconds,
      status,
      created_at,
      analysis_results (
        id,
        landmark_count,
        face_width,
        face_height,
        face_ratio,
        symmetry_measurement,
        left_eye_distance,
        right_eye_distance,
        nose_width,
        mouth_width,
        head_rotation_x,
        head_rotation_y,
        head_rotation_z,
        expression_coefficients,
        colour_statistics,
        report_payload,
        image_quality,
        created_at
      )
    `
    )
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) return { data: [], error };

  const mapped = (data || []).map((row) =>
    formatSessionRecord(row, row.analysis_results?.[0] || null)
  );
  return { data: mapped, error: null };
}

/**
 * Deletes a session owned by userId (cascades to analysis_results).
 */
export async function deleteAnalysisSessionFromSupabase(userId, sessionId) {
  if (!isSupabaseConfigured || !supabase || !userId || !sessionId) {
    return {
      error: new Error('Unable to delete session without Supabase connection.'),
    };
  }

  const { error } = await supabase
    .from('analysis_sessions')
    .delete()
    .eq('id', sessionId)
    .eq('user_id', userId);

  return { error };
}

/**
 * Inserts a new activity_logs row for the authenticated user.
 */
export async function logUserActivity(userId, activityType, description) {
  if (!isSupabaseConfigured || !supabase || !userId) {
    return { data: null, error: null };
  }

  const { data, error } = await supabase
    .from('activity_logs')
    .insert({
      user_id: userId,
      activity_type: activityType,
      description,
    })
    .select()
    .single();

  return { data, error };
}

/**
 * Fetches recent activity logs for the authenticated user.
 */
export async function fetchUserActivityLogs(userId, limit = 10) {
  if (!isSupabaseConfigured || !supabase || !userId) {
    return { data: [], error: null };
  }

  const { data, error } = await supabase
    .from('activity_logs')
    .select('id, user_id, activity_type, description, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) return { data: [], error };

  return {
    data: (data || []).map((log) => ({
      id: log.id,
      action: log.description,
      time: new Date(log.created_at).toLocaleString(),
      type: log.activity_type,
    })),
    error: null,
  };
}

/**
 * Subscribes to Supabase Realtime changes ONLY for the authenticated user's rows.
 * RLS also enforces ownership on the server side.
 */
export function subscribeToUserRealtime(userId, { onSessionsChange, onResultsChange, onLogsChange }) {
  if (!isSupabaseConfigured || !supabase || !userId) {
    return null;
  }

  const channel = supabase
    .channel(`facesense-user-${userId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'analysis_sessions',
        filter: `user_id=eq.${userId}`,
      },
      (payload) => onSessionsChange?.(payload)
    )
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'analysis_results',
        filter: `user_id=eq.${userId}`,
      },
      (payload) => onResultsChange?.(payload)
    )
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'activity_logs',
        filter: `user_id=eq.${userId}`,
      },
      (payload) => onLogsChange?.(payload)
    )
    .subscribe();

  return channel;
}

export function unsubscribeFromRealtime(channel) {
  if (supabase && channel) {
    supabase.removeChannel(channel);
  }
}
