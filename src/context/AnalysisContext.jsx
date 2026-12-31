import { createContext, useContext, useState, useEffect, useCallback } from 'react';

const AnalysisContext = createContext(null);
const LOCAL_STORAGE_KEY = 'facesense_saved_sessions_v1';

function readStoredSessions() {
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeStoredSessions(list) {
  try {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Gracefully ignore storage quota limits
  }
}

function formatDuration(seconds = 0) {
  const safe = Math.max(0, Math.round(seconds));
  const mins = String(Math.floor(safe / 60)).padStart(2, '0');
  const secs = String(safe % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

/**
 * Instant-access AnalysisContext — NO login required.
 * Stores ONLY numerical measurements & descriptive recommendations locally
 * in the user's browser (raw face photos and data URLs are NEVER persisted).
 */
export function AnalysisProvider({ children }) {
  const [savedSessions, setSavedSessions] = useState([]);
  const [activityLogs, setActivityLogs] = useState([]);
  const [sessionsLoading] = useState(false);
  const [sessionsError] = useState('');
  const [realtimeActive] = useState(false);

  const [latestLiveMetrics, setLatestLiveMetrics] = useState(null);
  const [capturedHeatmapFrame, setCapturedHeatmapFrame] = useState(null);

  const loadSessions = useCallback(() => {
    const list = readStoredSessions();
    setSavedSessions(list);
    setActivityLogs(
      list.slice(0, 8).map((s) => ({
        id: `log-${s.id}`,
        action: `Saved "${s.title}"`,
        time: s.date,
        type: 'analysis',
      }))
    );
  }, []);

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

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
    }) => {
      // Never persist raw photos or heatmap canvas data URLs
      const cleanReportPayload = reportPayload
        ? { ...reportPayload, transientVisuals: undefined }
        : null;

      const id = `FS-${Date.now().toString(36).toUpperCase()}`;
      const record = {
        id,
        dbId: id,
        title: title || 'Facial Analysis Session',
        date: new Date().toLocaleString(),
        startedAt: startedAt || new Date().toISOString(),
        completedAt: completedAt || new Date().toISOString(),
        createdAt: completedAt || new Date().toISOString(),
        duration: formatDuration(durationSeconds),
        durationSeconds,
        source: sourceType === 'image_upload' ? 'Image Upload' : 'Webcam Camera',
        status: 'completed',
        isSample: false,
        storageMode: 'local',
        faceDetected: Boolean(faceDetected),
        facesCount: facesCount ?? (faceDetected ? 1 : 0),
        landmarkCount: landmarkCount ?? 0,
        geometry,
        heatmap,
        expressions,
        headRotation,
        reportPayload: cleanReportPayload,
        imageQuality,
      };

      const next = [record, ...readStoredSessions()];
      writeStoredSessions(next);
      setSavedSessions(next);
      setActivityLogs((prev) => [
        {
          id: `log-${id}`,
          action: `Saved "${record.title}"`,
          time: 'Just now',
          type: 'analysis',
        },
        ...prev.slice(0, 7),
      ]);

      return { data: record, error: null, storageMode: 'local' };
    },
    []
  );

  const deleteSession = useCallback(async (session) => {
    const next = readStoredSessions().filter((s) => s.id !== session.id);
    writeStoredSessions(next);
    setSavedSessions(next);
    return { error: null };
  }, []);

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
