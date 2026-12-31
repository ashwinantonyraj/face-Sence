import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import {
  fetchUserSessions,
  saveAnalysisSessionToSupabase,
  deleteAnalysisSessionFromSupabase,
  fetchUserActivityLogs,
  subscribeToUserRealtime,
  unsubscribeFromRealtime,
} from '../services/sessionService';

const AnalysisContext = createContext(null);

/**
 * Real Supabase-backed AnalysisContext.
 * - Never fabricates sessions or falls back to fake sample arrays.
 * - Subscribes to Supabase Realtime strictly for the authenticated user.
 */
export function AnalysisProvider({ children }) {
  const { user, isSupabaseConfigured } = useAuth();

  const [savedSessions, setSavedSessions] = useState([]);
  const [activityLogs, setActivityLogs] = useState([]);
  const [sessionsLoading, setSessionsLoading] = useState(false);
  const [sessionsError, setSessionsError] = useState('');
  const [realtimeActive, setRealtimeActive] = useState(false);

  // Latest real MediaPipe snapshot shared across Geometry & Expressions pages
  const [latestLiveMetrics, setLatestLiveMetrics] = useState(null);

  // Temporary in-memory frame passed from Live Analysis -> Heatmap Analysis (never persisted!)
  const [capturedHeatmapFrame, setCapturedHeatmapFrame] = useState(null);

  const loadSessions = useCallback(async () => {
    setSessionsError('');
    if (!isSupabaseConfigured || !user?.id) {
      setSavedSessions([]);
      setActivityLogs([]);
      setSessionsLoading(false);
      return;
    }

    setSessionsLoading(true);
    const [{ data, error }, { data: logs, error: logsErr }] = await Promise.all([
      fetchUserSessions(user.id),
      fetchUserActivityLogs(user.id, 10),
    ]);
    setSessionsLoading(false);

    if (error) {
      setSessionsError(error.message || 'Could not load sessions from Supabase.');
      return;
    }
    if (logsErr) {
      setSessionsError(logsErr.message || 'Could not load activity logs from Supabase.');
    }
    setSavedSessions(data || []);
    setActivityLogs(logs || []);
  }, [isSupabaseConfigured, user?.id]);

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  useEffect(() => {
    if (!isSupabaseConfigured || !user?.id) {
      setRealtimeActive(false);
      return undefined;
    }

    const channel = subscribeToUserRealtime(user.id, {
      onSessionsChange: () => {
        loadSessions();
      },
      onResultsChange: () => {
        loadSessions();
      },
      onLogsChange: (payload) => {
        const log = payload?.new;
        if (!log) return;
        setActivityLogs((prev) => {
          if (prev.some((item) => item.id === log.id)) return prev;
          return [
            {
              id: log.id,
              action: log.description,
              time: new Date(log.created_at).toLocaleString(),
              type: log.activity_type,
            },
            ...prev.slice(0, 9),
          ];
        });
      },
    });

    setRealtimeActive(Boolean(channel));

    return () => {
      unsubscribeFromRealtime(channel);
      setRealtimeActive(false);
    };
  }, [isSupabaseConfigured, user?.id, loadSessions]);

  /**
   * Persists ONLY user-authorized numerical metrics & descriptive results
   * to Supabase (never raw face photographs).
   */
  const saveSession = useCallback(
    async ({
      title,
      sourceType = 'webcam',
      startedAt,
      completedAt,
      durationSeconds = 0,
      faceDetected = false,
      facesCount = 0,
      landmarkCount = 0,
      geometry = {},
      heatmap = {},
      expressions = {},
      headRotation = null,
      reportPayload = null,
      imageQuality = null,
      preferencesSnapshot = null,
    }) => {
      if (!isSupabaseConfigured || !user?.id) {
        return {
          data: null,
          error: 'Sign in with a configured Supabase account to save analysis sessions.',
        };
      }

      // Strip transient raw photos / canvas data URLs before persisting
      const cleanReportPayload = reportPayload
        ? { ...reportPayload, transientVisuals: undefined }
        : null;

      const { data, error } = await saveAnalysisSessionToSupabase(user.id, {
        title: title || 'Facial Analysis Session',
        sourceType,
        startedAt: startedAt || new Date().toISOString(),
        completedAt: completedAt || new Date().toISOString(),
        durationSeconds,
        faceDetected,
        facesCount,
        landmarkCount,
        geometry,
        heatmap,
        expressions,
        headRotation,
        reportPayload: cleanReportPayload,
        imageQuality,
        preferencesSnapshot,
      });

      if (error) {
        return { data: null, error: error.message || 'Failed to save to Supabase.' };
      }

      setSavedSessions((prev) =>
        prev.some((s) => s.id === data.id) ? prev : [data, ...prev]
      );
      return { data, error: null, storageMode: 'supabase' };
    },
    [isSupabaseConfigured, user?.id]
  );

  const deleteSession = useCallback(
    async (session) => {
      if (!isSupabaseConfigured || !user?.id || !session?.dbId) {
        return { error: 'Sign in to Supabase to delete saved sessions.' };
      }

      const { error } = await deleteAnalysisSessionFromSupabase(user.id, session.dbId);
      if (error) return { error: error.message };

      setSavedSessions((prev) => prev.filter((s) => s.id !== session.id));
      return { error: null };
    },
    [isSupabaseConfigured, user?.id]
  );

  const sendFrameToHeatmap = useCallback((dataUrl, label = 'Captured Webcam Frame') => {
    setCapturedHeatmapFrame({ dataUrl, label, capturedAt: new Date().toLocaleTimeString() });
  }, []);

  const clearHeatmapFrame = useCallback(() => {
    setCapturedHeatmapFrame(null);
  }, []);

  return (
    <AnalysisContext.Provider
      value={{
        savedSessions,
        activityLogs,
        sessionsLoading,
        sessionsError,
        realtimeActive,
        latestLiveMetrics,
        setLatestLiveMetrics,
        capturedHeatmapFrame,
        sendFrameToHeatmap,
        clearHeatmapFrame,
        saveSession,
        deleteSession,
        reloadSessions: loadSessions,
      }}
    >
      {children}
    </AnalysisContext.Provider>
  );
}

export function useAnalysis() {
  const ctx = useContext(AnalysisContext);
  if (!ctx) throw new Error('useAnalysis must be used inside AnalysisProvider');
  return ctx;
}
