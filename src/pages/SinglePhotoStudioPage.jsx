import { useState, useRef } from 'react';
import {
  Upload,
  Camera,
  CameraOff,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import Card from '../components/common/Card';
import StatusBadge from '../components/common/StatusBadge';
import PersonalReportView from '../components/report/PersonalReportView';
import { useCamera } from '../hooks/useCamera';
import { useAnalysis } from '../context/AnalysisContext';
import { PIPELINE_STAGES, runFullPhotoAnalysis } from '../services/analysisPipeline';

const STYLE_OPTIONS = ['Casual', 'Smart casual', 'Business casual', 'Formal', 'Streetwear'];

export default function SinglePhotoStudioPage() {
  const { saveSession, setLatestLiveMetrics } = useAnalysis();
  const { videoRef, isActive, status: camStatus, error: camError, startCamera, stopCamera } =
    useCamera();

  const fileInputRef = useRef(null);

  const [photoDataUrl, setPhotoDataUrl] = useState(null);
  const [photoLabel, setPhotoLabel] = useState('');
  const [inputMode, setInputMode] = useState('upload'); // upload | webcam

  // Optional user preferences (explicitly NOT inferred from the face!)
  const [budget, setBudget] = useState('mid');
  const [preferredStyles, setPreferredStyles] = useState([]);

  // Pipeline state
  const [running, setRunning] = useState(false);
  const [stageStates, setStageStates] = useState({});
  const [errorMsg, setErrorMsg] = useState('');
  const [completedReport, setCompletedReport] = useState(null);
  const [transientVisuals, setTransientVisuals] = useState(null);

  const toggleStyle = (styleName) => {
    setPreferredStyles((prev) =>
      prev.includes(styleName) ? prev.filter((s) => s !== styleName) : [...prev, styleName]
    );
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) {
      setErrorMsg('Please select a valid JPG, PNG, or WebP image file.');
      return;
    }
    setErrorMsg('');
    const reader = new FileReader();
    reader.onload = () => {
      setPhotoDataUrl(reader.result);
      setPhotoLabel(file.name);
      setCompletedReport(null);
      setStageStates({});
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleCaptureSnapshot = () => {
    const video = videoRef.current;
    if (!video || !isActive || video.readyState < 2) return;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    setPhotoDataUrl(canvas.toDataURL('image/png'));
    setPhotoLabel('Captured Webcam Photograph');
    stopCamera();
    setCompletedReport(null);
    setStageStates({});
  };

  const handleReset = () => {
    setPhotoDataUrl(null);
    setPhotoLabel('');
    setCompletedReport(null);
    setTransientVisuals(null);
    setStageStates({});
    setErrorMsg('');
  };

  const handleStartAnalysis = async () => {
    if (!photoDataUrl) return;
    setErrorMsg('');
    setRunning(true);
    setCompletedReport(null);

    const initial = {};
    PIPELINE_STAGES.forEach((s) => {
      initial[s.id] = { status: 'pending', detail: 'Waiting...' };
    });
    setStageStates(initial);

    try {
      const result = await runFullPhotoAnalysis(
        photoDataUrl,
        { budget, preferredStyles },
        ({ stageId, status, detail }) => {
          setStageStates((prev) => ({
            ...prev,
            [stageId]: { status, detail },
          }));
        }
      );

      const { transientVisuals: visuals, ...persistablePayload } = result.reportPayload;
      setTransientVisuals(visuals);

      // Update shared live telemetry pages (Geometry / Expressions) if landmarks were found
      if (result.reportPayload.faceDetected && result.reportPayload.geometry) {
        setLatestLiveMetrics({
          faceDetected: true,
          facesCount: 1,
          landmarkCount: result.reportPayload.landmarkCount,
          geometry: result.reportPayload.geometry,
          headRotation: result.reportPayload.headRotation,
          blendshapes: null,
          capturedAt: new Date().toLocaleTimeString(),
        });
      }

      // Persist numerical metrics & observations ONLY (NO raw photo or heatmap URL!)
      const { data: savedRow, error: saveErr, storageMode } = await saveSession({
        title: persistablePayload.faceShape?.available
          ? `Personal Analysis (${persistablePayload.faceShape.shape})`
          : 'Single-Photo Analysis Session',
        sourceType: inputMode === 'webcam' ? 'webcam' : 'image_upload',
        startedAt: result.startedAt,
        completedAt: result.completedAt,
        durationSeconds: result.durationSeconds,
        faceDetected: persistablePayload.faceDetected,
        facesCount: persistablePayload.faceDetected ? 1 : 0,
        landmarkCount: persistablePayload.landmarkCount,
        geometry: persistablePayload.geometry || {},
        heatmap: persistablePayload.overallPixelStats || {},
        headRotation: persistablePayload.headRotation || null,
        reportPayload: persistablePayload,
        imageQuality: persistablePayload.imageQuality,
        preferencesSnapshot: persistablePayload.preferencesSnapshot,
      });

      if (saveErr) {
        setErrorMsg(`Analysis completed, but saving failed: ${saveErr}`);
      }

      setCompletedReport(
        savedRow || {
          id: `FS-SESSION-${Date.now().toString(36).toUpperCase()}`,
          title: 'Personal Analysis Session',
          date: new Date().toLocaleString(),
          duration: `${result.durationSeconds}s`,
          faceDetected: persistablePayload.faceDetected,
          landmarkCount: persistablePayload.landmarkCount,
          storageMode: storageMode || 'local',
          reportPayload: persistablePayload,
          geometry: persistablePayload.geometry || {},
        }
      );
    } catch (err) {
      setErrorMsg(err?.message || 'Unexpected error during analysis.');
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[#172033]">
            Unified Single-Photo Analysis
          </h2>
          <p className="mt-1 text-sm text-[#52607A]">
            Upload or capture <strong>one photograph</strong> to automatically run geometry, skin
            appearance, colour palette, eyewear, fashion, hairstyle, and skincare analysis.
          </p>
        </div>
        {completedReport && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#172033] bg-white hover:bg-[#F8FAFC] border border-slate-200 rounded-xl cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            Analyze Another Photo
          </button>
        )}
      </div>

      {/* Show Full 12-Section Personal Report right after analysis completes */}
      {completedReport ? (
        <PersonalReportView report={completedReport} transientVisuals={transientVisuals} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Single Photo Input & Preview */}
          <Card className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex p-1 rounded-xl bg-[#F8FAFC] border border-slate-200/80">
                <button
                  type="button"
                  onClick={() => {
                    setInputMode('upload');
                    stopCamera();
                  }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                    inputMode === 'upload'
                      ? 'bg-white text-[#2563EB] shadow-2xs border border-slate-200/80'
                      : 'text-[#52607A]'
                  }`}
                >
                  <Upload className="h-3.5 w-3.5" />
                  Upload Photo
                </button>
                <button
                  type="button"
                  onClick={() => setInputMode('webcam')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                    inputMode === 'webcam'
                      ? 'bg-white text-[#2563EB] shadow-2xs border border-slate-200/80'
                      : 'text-[#52607A]'
                  }`}
                >
                  <Camera className="h-3.5 w-3.5" />
                  Capture Photo
                </button>
              </div>
              <StatusBadge variant="blue" dot>
                1 Photo Runs All 8 Modules
              </StatusBadge>
            </div>

            {/* Preview / Upload / Webcam Surface */}
            {photoDataUrl ? (
              <div className="space-y-3">
                <div className="rounded-2xl overflow-hidden border border-slate-200 bg-[#F8FAFC] flex items-center justify-center min-h-[280px] p-2">
                  <img
                    src={photoDataUrl}
                    alt="Selected photograph preview"
                    className="max-w-full max-h-[380px] rounded-xl object-contain"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#52607A]">
                  <span className="font-medium text-[#172033]">{photoLabel}</span>
                  <button
                    type="button"
                    onClick={handleReset}
                    disabled={running}
                    className="inline-flex items-center gap-1 text-[#2563EB] font-semibold hover:underline cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Retake / Choose Different Photo
                  </button>
                </div>
              </div>
            ) : inputMode === 'upload' ? (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[300px] rounded-2xl border-2 border-dashed border-slate-300 bg-[#F8FAFC] hover:border-blue-400 hover:bg-blue-50/20 flex flex-col items-center justify-center text-center p-8 cursor-pointer transition-colors"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <div className="h-14 w-14 rounded-2xl bg-white border border-slate-200 shadow-xs text-[#2563EB] flex items-center justify-center mb-4">
                  <Upload className="h-6 w-6" />
                </div>
                <h3 className="text-base font-semibold text-[#172033]">
                  Drop or click to upload ONE front-facing photo
                </h3>
                <p className="mt-1.5 max-w-sm text-xs text-[#52607A] leading-relaxed">
                  Best results: even daylight, neutral camera angle, hair off forehead, JPG/PNG/WebP.
                  Processed in your browser — never uploaded to storage.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="relative rounded-2xl overflow-hidden bg-[#F8FAFC] border border-slate-200 aspect-video flex items-center justify-center">
                  <video
                    ref={videoRef}
                    playsInline
                    muted
                    autoPlay
                    className={`w-full h-full object-cover scale-x-[-1] ${isActive ? 'block' : 'hidden'}`}
                  />
                  {!isActive && (
                    <div className="text-center p-6 space-y-2">
                      {camStatus === 'error' && camError ? (
                        <>
                          <AlertTriangle className="h-8 w-8 text-red-500 mx-auto" />
                          <p className="text-sm font-semibold text-[#172033]">{camError.title}</p>
                          <p className="text-xs text-[#52607A] max-w-sm">{camError.message}</p>
                        </>
                      ) : (
                        <>
                          <Camera className="h-9 w-9 text-[#2563EB] mx-auto" />
                          <p className="text-sm font-semibold text-[#172033]">
                            Camera is off until you start it
                          </p>
                          <p className="text-xs text-[#52607A]">
                            Click Start Camera below, then capture a single photo.
                          </p>
                        </>
                      )}
                    </div>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  {!isActive ? (
                    <button
                      type="button"
                      onClick={startCamera}
                      className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl cursor-pointer"
                    >
                      <Camera className="h-4 w-4" />
                      Start Camera
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={handleCaptureSnapshot}
                        className="inline-flex items-center gap-2 px-5 py-2 text-xs sm:text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl cursor-pointer"
                      >
                        <Sparkles className="h-4 w-4" />
                        Capture Photo
                      </button>
                      <button
                        type="button"
                        onClick={stopCamera}
                        className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium text-[#172033] bg-white border border-slate-200 rounded-xl cursor-pointer"
                      >
                        <CameraOff className="h-4 w-4" />
                        Stop
                      </button>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* Optional Style & Budget Preferences */}
            <div className="pt-4 border-t border-slate-100 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#52607A]">
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#7C3AED]" />
                Optional Style Preferences (Not Inferred from Photo)
              </div>
              <div className="flex flex-wrap gap-2">
                {STYLE_OPTIONS.map((style) => {
                  const selected = preferredStyles.includes(style);
                  return (
                    <button
                      key={style}
                      type="button"
                      onClick={() => toggleStyle(style)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                        selected
                          ? 'bg-violet-50 text-[#7C3AED] border-violet-200'
                          : 'bg-white text-[#52607A] border-slate-200 hover:bg-[#F8FAFC]'
                      }`}
                    >
                      {style}
                    </button>
                  );
                })}
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <span className="font-medium text-[#52607A]">Wardrobe budget focus:</span>
                {[
                  { id: 'budget', label: 'Budget-friendly' },
                  { id: 'mid', label: 'Mid-range' },
                  { id: 'premium', label: 'Premium fabrics' },
                ].map((b) => (
                  <label key={b.id} className="inline-flex items-center gap-1.5 cursor-pointer text-[#172033]">
                    <input
                      type="radio"
                      name="budget"
                      value={b.id}
                      checked={budget === b.id}
                      onChange={() => setBudget(b.id)}
                      className="text-[#2563EB]"
                    />
                    {b.label}
                  </label>
                ))}
              </div>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="button"
              disabled={!photoDataUrl || running}
              onClick={handleStartAnalysis}
              className="w-full py-3.5 px-5 inline-flex items-center justify-center gap-2 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-50 rounded-xl shadow-xs cursor-pointer"
            >
              {running ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Running All 8 Analysis Modules...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Confirm &amp; Start Full Analysis
                </>
              )}
            </button>
          </Card>

          {/* Right: 8-Stage Pipeline Progress */}
          <div className="lg:col-span-5 space-y-4">
            <Card className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#172033]">
                  Analysis Pipeline Progress
                </h3>
                <StatusBadge variant={running ? 'blue' : 'slate'} dot>
                  {running ? 'Processing' : '8 Stages Ready'}
                </StatusBadge>
              </div>
              <div className="space-y-2.5">
                {PIPELINE_STAGES.map((stage, idx) => {
                  const st = stageStates[stage.id]?.status || 'idle';
                  const detail = stageStates[stage.id]?.detail || 'Runs automatically after confirmation';
                  return (
                    <div
                      key={stage.id}
                      className={`p-3 rounded-xl border text-xs flex items-start gap-3 ${
                        st === 'done'
                          ? 'bg-emerald-50/50 border-emerald-200/80'
                          : st === 'warn'
                          ? 'bg-amber-50/50 border-amber-200/80'
                          : st === 'running'
                          ? 'bg-blue-50/70 border-blue-200'
                          : 'bg-[#F8FAFC] border-slate-200/70'
                      }`}
                    >
                      <div className="mt-0.5 shrink-0">
                        {st === 'done' ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        ) : st === 'warn' ? (
                          <AlertTriangle className="h-4 w-4 text-amber-500" />
                        ) : st === 'running' ? (
                          <Loader2 className="h-4 w-4 text-[#2563EB] animate-spin" />
                        ) : (
                          <span className="h-4 w-4 rounded-full border border-slate-300 text-[10px] font-semibold text-[#52607A] inline-flex items-center justify-center">
                            {idx + 1}
                          </span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-[#172033]">{stage.label}</p>
                        <p className="text-[#52607A] mt-0.5 leading-snug">{detail}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>

            <Card className="bg-[#F8FAFC] flex items-start gap-3">
              <ShieldCheck className="h-5 w-5 text-[#2563EB] shrink-0 mt-0.5" />
              <p className="text-xs text-[#52607A] leading-relaxed">
                Your photograph stays exclusively in browser memory and is discarded when you clear
                or close the tab. Only numerical observations and recommendations are saved.
              </p>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
