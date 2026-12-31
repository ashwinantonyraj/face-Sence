import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Camera,
  CameraOff,
  AlertTriangle,
  ScanFace,
  ShieldCheck,
  Loader2,
  Cpu,
  CheckCircle2,
  Save,
  Flame,
  Info,
} from 'lucide-react';
import Card from '../components/common/Card';
import StatusBadge from '../components/common/StatusBadge';
import { useCamera } from '../hooks/useCamera';
import { useAnalysis } from '../context/AnalysisContext';
import { useAuth } from '../context/AuthContext';
import {
  initializeFaceLandmarker,
  getFaceLandmarkerInstance,
  extractTrackedBlendshapes,
  drawFaceOverlay,
} from '../services/mediaPipeService';
import {
  computeGeometryMetrics,
  extractHeadRotation,
} from '../services/geometryMath';

export default function LiveAnalysisPage() {
  const navigate = useNavigate();
  const { isSupabaseConfigured, user } = useAuth();
  const { setLatestLiveMetrics, sendFrameToHeatmap, saveSession } = useAnalysis();
  const { videoRef, status, error, resolution, isActive, startCamera, stopCamera } =
    useCamera();

  const overlayCanvasRef = useRef(null);
  const rafRef = useRef(null);
  const lastVideoTimeRef = useRef(-1);
  const lastUiUpdateRef = useRef(0);
  const fpsCounterRef = useRef({ frames: 0, start: performance.now() });
  const sessionStartRef = useRef(null);
  const latestRef = useRef(null);

  const [showMeshOverlay, setShowMeshOverlay] = useState(true);
  const [showBoundingBox, setShowBoundingBox] = useState(true);
  const showMeshRef = useRef(true);
  const showBoxRef = useRef(true);

  useEffect(() => {
    showMeshRef.current = showMeshOverlay;
    showBoxRef.current = showBoundingBox;
  }, [showMeshOverlay, showBoundingBox]);

  // MediaPipe model state (never faked — explicitly initialized by user)
  const [modelStatus, setModelStatus] = useState(
    getFaceLandmarkerInstance() ? 'ready' : 'idle'
  );
  const [modelError, setModelError] = useState('');

  // Live telemetry state
  const [telemetry, setTelemetry] = useState({
    faceDetected: false,
    facesCount: 0,
    landmarkCount: 0,
    fps: 0,
    geometry: null,
    headRotation: null,
    blendshapes: null,
  });

  const [saving, setSaving] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState(null);

  const handleLoadModel = async () => {
    setModelError('');
    setModelStatus('loading');
    try {
      await initializeFaceLandmarker();
      setModelStatus('ready');
    } catch (err) {
      setModelStatus('error');
      setModelError(
        err?.message ||
          'Could not load the MediaPipe Face Landmarker model. Check network access and try again.'
      );
    }
  };

  // Start/stop timer when camera starts or stops
  useEffect(() => {
    if (isActive && !sessionStartRef.current) {
      sessionStartRef.current = Date.now();
    } else if (!isActive) {
      sessionStartRef.current = null;
      latestRef.current = null;
      if (overlayCanvasRef.current) {
        const ctx = overlayCanvasRef.current.getContext('2d');
        ctx?.clearRect(0, 0, overlayCanvasRef.current.width, overlayCanvasRef.current.height);
      }
      setTelemetry({
        faceDetected: false,
        facesCount: 0,
        landmarkCount: 0,
        fps: 0,
        geometry: null,
        headRotation: null,
        blendshapes: null,
      });
    }
  }, [isActive]);

  // Real-time MediaPipe detection loop (only runs when camera AND model are active)
  useEffect(() => {
    if (!isActive || modelStatus !== 'ready') return;

    const landmarker = getFaceLandmarkerInstance();
    if (!landmarker) return;

    let cancelled = false;
    fpsCounterRef.current = { frames: 0, start: performance.now() };

    const loop = () => {
      if (cancelled) return;

      const video = videoRef.current;
      const canvas = overlayCanvasRef.current;

      if (video && canvas && video.readyState >= 2) {
        const w = video.videoWidth || 640;
        const h = video.videoHeight || 480;
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
        }

        if (video.currentTime !== lastVideoTimeRef.current) {
          lastVideoTimeRef.current = video.currentTime;
          const results = landmarker.detectForVideo(video, performance.now());
          const ctx = canvas.getContext('2d');
          const landmarks = results?.faceLandmarks?.[0] || null;

          if (ctx) {
            drawFaceOverlay(ctx, landmarks, w, h, {
              showMesh: showMeshRef.current,
              showBoundingBox: showBoxRef.current,
              mirrored: true,
            });
          }

          fpsCounterRef.current.frames += 1;
          const now = performance.now();

          // Throttle React state updates to ~5 FPS so UI stays super smooth
          if (now - lastUiUpdateRef.current >= 200) {
            const elapsedSec = (now - fpsCounterRef.current.start) / 1000;
            const currentFps =
              elapsedSec > 0 ? Math.round(fpsCounterRef.current.frames / elapsedSec) : 0;
            fpsCounterRef.current = { frames: 0, start: now };
            lastUiUpdateRef.current = now;

            const geometry = landmarks ? computeGeometryMetrics(landmarks, w, h) : null;
            const blendshapes = results?.faceBlendshapes
              ? extractTrackedBlendshapes(results.faceBlendshapes)
              : null;
            const headRotation = results?.facialTransformationMatrixes?.[0]?.data
              ? extractHeadRotation(results.facialTransformationMatrixes[0].data)
              : null;

            const snapshot = {
              faceDetected: Boolean(landmarks),
              facesCount: results?.faceLandmarks?.length || 0,
              landmarkCount: landmarks?.length || 0,
              fps: currentFps,
              geometry,
              headRotation,
              blendshapes,
              capturedAt: new Date().toLocaleTimeString(),
            };

            latestRef.current = snapshot;
            setTelemetry(snapshot);
            if (landmarks) {
              setLatestLiveMetrics(snapshot);
            }
          }
        }
      }

      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);

    return () => {
      cancelled = true;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isActive, modelStatus, videoRef, setLatestLiveMetrics]);

  const handleSaveMetrics = async () => {
    setSaveFeedback(null);
    const snap = latestRef.current;
    if (!snap) {
      setSaveFeedback({
        type: 'error',
        text: 'Start the camera and load MediaPipe first to capture real metrics.',
      });
      return;
    }

    setSaving(true);
    const startedMs = sessionStartRef.current || Date.now();
    const completedMs = Date.now();
    const durationSeconds = Math.max(1, Math.round((completedMs - startedMs) / 1000));

    const { data, error: saveErr, storageMode } = await saveSession({
      title: snap.faceDetected ? 'Live Facial Analysis Session' : 'Live Check (No Face)',
      sourceType: 'webcam',
      startedAt: new Date(startedMs).toISOString(),
      completedAt: new Date(completedMs).toISOString(),
      durationSeconds,
      faceDetected: snap.faceDetected,
      facesCount: snap.facesCount,
      landmarkCount: snap.landmarkCount,
      geometry: snap.geometry || {},
      heatmap: {},
      expressions: snap.blendshapes || {},
      headRotation: snap.headRotation || null,
    });
    setSaving(false);

    if (saveErr) {
      setSaveFeedback({ type: 'error', text: saveErr });
      return;
    }

    setSaveFeedback({
      type: 'success',
      text:
        storageMode === 'supabase'
          ? `Saved ${data.id} to Supabase PostgreSQL (metrics only, no image).`
          : `Saved ${data.id} locally in your browser (metrics only, no image).`,
    });
  };

  const handleSendToHeatmap = () => {
    const video = videoRef.current;
    if (!video || !isActive || video.readyState < 2) return;

    const snapCanvas = document.createElement('canvas');
    snapCanvas.width = video.videoWidth || 640;
    snapCanvas.height = video.videoHeight || 480;
    const ctx = snapCanvas.getContext('2d');
    if (!ctx) return;

    // Mirror to match what user sees on screen
    ctx.translate(snapCanvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0, snapCanvas.width, snapCanvas.height);

    sendFrameToHeatmap(
      snapCanvas.toDataURL('image/png'),
      'In-Memory Webcam Snapshot (Not Saved)'
    );
    navigate('/dashboard/heatmap');
  };

  const cameraBadgeMap = {
    idle: { label: 'Camera Disconnected', variant: 'slate' },
    requesting: { label: 'Requesting Permission...', variant: 'amber' },
    active: { label: 'Camera Connected', variant: 'green' },
    stopped: { label: 'Camera Stopped', variant: 'slate' },
    error: { label: 'Camera Error', variant: 'red' },
  };
  const camBadge = cameraBadgeMap[status] || cameraBadgeMap.idle;

  const detectionBadge = !isActive
    ? { label: 'Idle', variant: 'slate' }
    : modelStatus !== 'ready'
    ? { label: 'Model Not Loaded', variant: 'amber' }
    : telemetry.faceDetected
    ? { label: `Face Detected (${telemetry.facesCount})`, variant: 'green' }
    : { label: 'No Face Detected', variant: 'amber' };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[#172033]">
            Live Facial Analysis
          </h2>
          <p className="mt-1 text-sm text-[#52607A]">
            Explicit webcam control with real-time MediaPipe 478-landmark mesh and geometry telemetry.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge variant={camBadge.variant} dot>
            {camBadge.label}
          </StatusBadge>
          <StatusBadge variant={detectionBadge.variant} dot>
            {detectionBadge.label}
          </StatusBadge>
        </div>
      </div>

      {/* Transparency notice */}
      <div className="flex items-start gap-3 px-4 py-3 rounded-xl bg-blue-50/70 border border-blue-200/80 text-sm">
        <Info className="h-4 w-4 text-[#2563EB] shrink-0 mt-0.5" />
        <p className="text-[#52607A] leading-relaxed">
          <strong className="text-[#172033]">Real-Time Browser Pipeline:</strong> Click{' '}
          <strong>Start Camera</strong>, then <strong>Load MediaPipe Model</strong> to activate live
          landmark tracking. All processing happens in your browser tab —{' '}
          {isSupabaseConfigured && user
            ? 'saving stores only numerical metrics in Supabase.'
            : 'saving stores only numerical metrics locally until Supabase is connected.'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main Video + Canvas Overlay Viewport */}
        <Card className="lg:col-span-8 p-4 sm:p-5 space-y-4">
          <div className="relative rounded-2xl overflow-hidden bg-[#F8FAFC] border border-slate-200 aspect-video flex items-center justify-center">
            <video
              ref={videoRef}
              playsInline
              muted
              autoPlay
              className={`w-full h-full object-cover scale-x-[-1] ${
                isActive ? 'block' : 'hidden'
              }`}
            />

            {/* Real MediaPipe Canvas overlay aligned directly above video */}
            <canvas
              ref={overlayCanvasRef}
              className={`pointer-events-none absolute inset-0 w-full h-full object-cover ${
                isActive && modelStatus === 'ready' ? 'block' : 'hidden'
              }`}
            />

            {/* Helpful alignment guide when camera is active before model loads */}
            {isActive && modelStatus !== 'ready' && showBoundingBox && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="w-52 h-68 sm:w-64 sm:h-80 rounded-2xl border-2 border-dashed border-[#2563EB]/75 bg-blue-500/5 relative">
                  <span className="absolute -top-6 left-0 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-white/95 text-[#2563EB] border border-blue-200">
                    Load MediaPipe to Track
                  </span>
                </div>
              </div>
            )}

            {/* Empty / idle / error placeholder */}
            {!isActive && (
              <div className="p-6 text-center max-w-md space-y-3">
                {status === 'requesting' ? (
                  <>
                    <Loader2 className="h-10 w-10 text-[#2563EB] animate-spin mx-auto" />
                    <h3 className="text-base font-semibold text-[#172033]">
                      Waiting for Camera Permission
                    </h3>
                    <p className="text-sm text-[#52607A]">
                      Please click &ldquo;Allow&rdquo; in your browser permission prompt.
                    </p>
                  </>
                ) : status === 'error' && error ? (
                  <>
                    <div className="h-12 w-12 rounded-2xl bg-red-50 border border-red-200 text-red-600 flex items-center justify-center mx-auto">
                      <AlertTriangle className="h-6 w-6" />
                    </div>
                    <h3 className="text-base font-semibold text-[#172033]">{error.title}</h3>
                    <p className="text-sm text-[#52607A] leading-relaxed">{error.message}</p>
                  </>
                ) : (
                  <>
                    <div className="h-14 w-14 rounded-2xl bg-white border border-slate-200 shadow-xs text-[#2563EB] flex items-center justify-center mx-auto">
                      <ScanFace className="h-7 w-7" strokeWidth={1.6} />
                    </div>
                    <h3 className="text-base font-semibold text-[#172033]">
                      Camera is Currently Off
                    </h3>
                    <p className="text-sm text-[#52607A] leading-relaxed">
                      FaceSense never accesses your camera automatically. Click{' '}
                      <strong>Start Camera</strong> below to grant explicit permission.
                    </p>
                  </>
                )}
              </div>
            )}

            {/* Active overlay badge */}
            {isActive && (
              <div className="absolute top-3 left-3 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-sm border border-slate-200 text-xs font-medium text-[#172033]">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  Live Feed {resolution ? `· ${resolution}` : ''}
                </span>
                {modelStatus === 'ready' && telemetry.fps > 0 && (
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-white/95 border border-slate-200 text-xs font-semibold text-[#2563EB]">
                    {telemetry.fps} FPS
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Primary Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-2.5">
              {!isActive ? (
                <button
                  type="button"
                  onClick={startCamera}
                  disabled={status === 'requesting'}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 rounded-xl shadow-xs cursor-pointer"
                >
                  <Camera className="h-4 w-4" />
                  {status === 'requesting' ? 'Requesting...' : 'Start Camera'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={stopCamera}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-xl shadow-xs cursor-pointer"
                >
                  <CameraOff className="h-4 w-4" />
                  Stop Camera
                </button>
              )}

              <button
                type="button"
                onClick={handleLoadModel}
                disabled={modelStatus === 'loading' || modelStatus === 'ready'}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#172033] bg-white hover:bg-[#F8FAFC] border border-slate-200 disabled:opacity-60 rounded-xl cursor-pointer"
              >
                {modelStatus === 'loading' ? (
                  <Loader2 className="h-4 w-4 animate-spin text-[#7C3AED]" />
                ) : modelStatus === 'ready' ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                ) : (
                  <Cpu className="h-4 w-4 text-[#7C3AED]" />
                )}
                {modelStatus === 'ready'
                  ? 'MediaPipe Active'
                  : modelStatus === 'loading'
                  ? 'Loading Model...'
                  : 'Load MediaPipe Model'}
              </button>

              <button
                type="button"
                onClick={handleSaveMetrics}
                disabled={saving || !isActive || modelStatus !== 'ready'}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#2563EB] bg-blue-50 hover:bg-blue-100 border border-blue-200/80 disabled:opacity-50 rounded-xl cursor-pointer"
              >
                <Save className="h-4 w-4" />
                {saving ? 'Saving...' : 'Save Metrics'}
              </button>

              <button
                type="button"
                onClick={handleSendToHeatmap}
                disabled={!isActive}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#7C3AED] bg-violet-50 hover:bg-violet-100 border border-violet-200/80 disabled:opacity-50 rounded-xl cursor-pointer"
              >
                <Flame className="h-4 w-4" />
                Analyze Heatmap
              </button>
            </div>

            <div className="flex items-center gap-4 text-xs font-medium text-[#52607A]">
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showBoundingBox}
                  onChange={(e) => setShowBoundingBox(e.target.checked)}
                  className="rounded border-slate-300 text-[#2563EB]"
                />
                Bounding Box
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showMeshOverlay}
                  onChange={(e) => setShowMeshOverlay(e.target.checked)}
                  className="rounded border-slate-300 text-[#2563EB]"
                />
                Face Mesh
              </label>
            </div>
          </div>

          {saveFeedback && (
            <div
              className={`flex items-start gap-2.5 p-3 rounded-xl border text-xs ${
                saveFeedback.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-red-50 border-red-200 text-red-700'
              }`}
            >
              {saveFeedback.type === 'success' ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              )}
              <span>{saveFeedback.text}</span>
            </div>
          )}

          {modelError && (
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{modelError}</span>
            </div>
          )}
        </Card>

        {/* Right Telemetry Panel */}
        <div className="lg:col-span-4 space-y-4">
          <Card className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#172033]">
                Live Detection Telemetry
              </h3>
              <StatusBadge variant={telemetry.faceDetected ? 'green' : 'slate'} dot>
                {telemetry.faceDetected ? 'Live' : 'Waiting'}
              </StatusBadge>
            </div>

            <div className="space-y-2 text-xs">
              {[
                { label: 'Camera Status', value: camBadge.label },
                { label: 'Resolution', value: resolution || '—' },
                {
                  label: 'MediaPipe Model',
                  value:
                    modelStatus === 'ready'
                      ? 'Ready (478 pts)'
                      : modelStatus === 'loading'
                      ? 'Downloading...'
                      : modelStatus === 'error'
                      ? 'Load Failed'
                      : 'Not Loaded',
                },
                {
                  label: 'Landmarks Tracked',
                  value: telemetry.landmarkCount || '—',
                },
                {
                  label: 'Width / Height Ratio',
                  value: telemetry.geometry?.widthToHeightRatio ?? '—',
                },
                {
                  label: 'Horizontal Symmetry',
                  value:
                    telemetry.geometry?.symmetryPct != null
                      ? `${telemetry.geometry.symmetryPct}%`
                      : '—',
                },
                {
                  label: 'Head Pitch / Yaw / Roll',
                  value: telemetry.headRotation
                    ? `${telemetry.headRotation.pitch}° / ${telemetry.headRotation.yaw}° / ${telemetry.headRotation.roll}°`
                    : '—',
                },
                {
                  label: 'Eye Blink (L / R)',
                  value: telemetry.blendshapes
                    ? `${telemetry.blendshapes.eyeBlinkLeft.toFixed(2)} / ${telemetry.blendshapes.eyeBlinkRight.toFixed(2)}`
                    : '—',
                },
              ].map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0 gap-2"
                >
                  <span className="text-[#52607A]">{row.label}</span>
                  <span className="font-semibold text-[#172033] text-right">{row.value}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card className="bg-[#F8FAFC] space-y-2.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#172033]">
              <ShieldCheck className="h-4 w-4 text-[#2563EB]" />
              Privacy Guarantee
            </div>
            <p className="text-xs text-[#52607A] leading-relaxed">
              Video frames stay exclusively in browser memory. Clicking{' '}
              <strong>Save Metrics</strong> persists only numerical measurements (never images).
              <strong> Analyze Heatmap</strong> sends a temporary frame to the Heatmap tab and
              discards it when cleared.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}
