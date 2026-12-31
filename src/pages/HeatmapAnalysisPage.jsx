import { useState, useCallback, useEffect } from 'react';
import { Upload, Trash2, Sparkles, Info, Save, CheckCircle2 } from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import Card from '../components/common/Card';
import StatusBadge from '../components/common/StatusBadge';
import FacialHeatmapCanvas from '../components/visualization/FacialHeatmapCanvas';
import { useAnalysis } from '../context/AnalysisContext';

const MODES = [
  { id: 'luminance', label: 'Luminance Intensity' },
  { id: 'red', label: 'Red Channel' },
  { id: 'contrast', label: 'Edge / Texture Gradient' },
  { id: 'saturation', label: 'Colour Saturation' },
];

function createSyntheticTestImage() {
  const c = document.createElement('canvas');
  c.width = 420;
  c.height = 300;
  const ctx = c.getContext('2d');
  const grad = ctx.createRadialGradient(210, 140, 20, 210, 150, 210);
  grad.addColorStop(0, '#F8FAFC');
  grad.addColorStop(0.45, '#CBD5E1');
  grad.addColorStop(0.8, '#64748B');
  grad.addColorStop(1, '#1E293B');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 420, 300);

  ctx.fillStyle = '#EF4444';
  ctx.globalAlpha = 0.25;
  ctx.beginPath();
  ctx.arc(140, 130, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2563EB';
  ctx.beginPath();
  ctx.arc(280, 160, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#0F172A';
  ctx.font = '600 13px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SYNTHETIC TEST PATTERN (NOT A FACE)', 210, 276);
  return c.toDataURL('image/png');
}

export default function HeatmapAnalysisPage() {
  const { capturedHeatmapFrame, clearHeatmapFrame, saveSession } = useAnalysis();

  const [imageSrc, setImageSrc] = useState(capturedHeatmapFrame?.dataUrl || null);
  const [sourceLabel, setSourceLabel] = useState(
    capturedHeatmapFrame
      ? `${capturedHeatmapFrame.label} (${capturedHeatmapFrame.capturedAt})`
      : ''
  );
  const [sourceType, setSourceType] = useState('image_upload');
  const [mode, setMode] = useState('luminance');
  const [opacity, setOpacity] = useState(0.85);
  const [showOriginal, setShowOriginal] = useState(true);
  const [analysis, setAnalysis] = useState(null);
  const [savedNotice, setSavedNotice] = useState('');

  useEffect(() => {
    if (capturedHeatmapFrame?.dataUrl) {
      setImageSrc(capturedHeatmapFrame.dataUrl);
      setSourceLabel(`${capturedHeatmapFrame.label} (${capturedHeatmapFrame.capturedAt})`);
      setSourceType('webcam');
    }
  }, [capturedHeatmapFrame]);

  const handleStatsComputed = useCallback((result) => {
    setAnalysis(result);
  }, []);

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;

    const reader = new FileReader();
    reader.onload = () => {
      clearHeatmapFrame();
      setImageSrc(reader.result);
      setSourceLabel(`Uploaded: ${file.name}`);
      setSourceType('image_upload');
      setSavedNotice('');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleLoadTestPattern = () => {
    clearHeatmapFrame();
    setImageSrc(createSyntheticTestImage());
    setSourceLabel('Synthetic Test Gradient Pattern');
    setSourceType('image_upload');
    setSavedNotice('');
  };

  const handleClear = () => {
    clearHeatmapFrame();
    setImageSrc(null);
    setSourceLabel('');
    setAnalysis(null);
    setSavedNotice('');
  };

  const handleSaveHeatmapStats = async () => {
    if (!analysis?.stats) return;
    const { data, storageMode } = await saveSession({
      title: `Heatmap Analysis (${mode})`,
      sourceType,
      durationSeconds: 0,
      faceDetected: sourceType === 'webcam',
      facesCount: sourceType === 'webcam' ? 1 : 0,
      landmarkCount: 0,
      heatmap: {
        meanIntensity: analysis.stats.meanIntensity,
        stdDeviation: analysis.stats.stdDeviation,
        rgbBalance: `R ${analysis.stats.meanRed} / G ${analysis.stats.meanGreen} / B ${analysis.stats.meanBlue}`,
        textureGradient: analysis.stats.textureGradient,
      },
    });
    if (data) {
      setSavedNotice(
        storageMode === 'supabase'
          ? `Saved ${data.id} stats to Supabase (image NOT saved).`
          : `Saved ${data.id} stats locally in browser (image NOT saved).`
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[#172033]">
            Facial Heatmap Analysis
          </h2>
          <p className="mt-1 text-sm text-[#52607A]">
            Real HTML5 Canvas pixel-intensity, RGB channel, and texture gradient mapping.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <label className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl shadow-xs cursor-pointer">
            <Upload className="h-4 w-4" />
            Upload Photo
            <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
          </label>
          <button
            type="button"
            onClick={handleLoadTestPattern}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#172033] bg-white hover:bg-[#F8FAFC] border border-slate-200 rounded-xl cursor-pointer"
          >
            <Sparkles className="h-4 w-4 text-[#7C3AED]" />
            Load Test Pattern
          </button>
          {analysis && (
            <button
              type="button"
              onClick={handleSaveHeatmapStats}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#2563EB] bg-blue-50 hover:bg-blue-100 border border-blue-200/80 rounded-xl cursor-pointer"
            >
              <Save className="h-4 w-4" />
              Save Stats
            </button>
          )}
          {imageSrc && (
            <button
              type="button"
              onClick={handleClear}
              className="p-2.5 rounded-xl border border-slate-200 bg-white text-[#52607A] hover:text-red-600 hover:border-red-200 cursor-pointer"
              title="Clear image"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {savedNotice && (
        <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{savedNotice}</span>
        </div>
      )}

      {/* Required Non-Medical Disclaimer */}
      <div className="flex items-start gap-3 px-4 py-3 rounded-xl bg-blue-50/70 border border-blue-200/80 text-sm">
        <Info className="h-4 w-4 text-[#2563EB] shrink-0 mt-0.5" />
        <p className="text-[#52607A] leading-relaxed">
          <strong className="text-[#172033]">Image Measurements Only:</strong> Heatmap colours
          represent measured image pixel intensity (luminance, RGB channel, or edge gradient) —
          <strong className="text-[#172033]"> NOT</strong> actual temperature, skin condition, or
          medical findings. Images remain strictly in browser memory.
        </p>
      </div>

      {/* Colour Legend Bar */}
      <Card padding="p-4" className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-[#172033]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-[#2563EB]" />
            Blue: Lower intensity
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-[#10B981]" />
            Green: Medium intensity
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-[#F59E0B]" />
            Yellow: Medium-high
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-[#EF4444]" />
            Red: Higher intensity
          </span>
        </div>
        <div
          className="h-2.5 w-full md:w-52 rounded-full"
          style={{
            background:
              'linear-gradient(to right, #2563EB 0%, #10B981 35%, #F59E0B 70%, #EF4444 100%)',
          }}
          aria-label="Heatmap colour scale from lower blue to higher red intensity"
        />
      </Card>

      {/* Controls + Canvas */}
      <Card className="space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex flex-wrap items-center gap-2">
            {MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                  mode === m.id
                    ? 'bg-blue-50 text-[#2563EB] border-blue-200'
                    : 'bg-white text-[#52607A] border-slate-200 hover:bg-[#F8FAFC]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-[#52607A]">
            <label className="inline-flex items-center gap-2">
              Opacity
              <input
                type="range"
                min="0.2"
                max="1"
                step="0.05"
                value={opacity}
                onChange={(e) => setOpacity(Number(e.target.value))}
                className="accent-[#2563EB]"
              />
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={showOriginal}
                onChange={(e) => setShowOriginal(e.target.checked)}
                className="rounded border-slate-300 text-[#2563EB]"
              />
              Side-by-side
            </label>
          </div>
        </div>

        {sourceLabel && (
          <div className="flex items-center justify-between">
            <StatusBadge variant="blue" dot>
              {sourceLabel}
            </StatusBadge>
            {analysis && (
              <span className="text-xs text-[#52607A]">
                Analyzed {analysis.stats.width} × {analysis.stats.height} px (
                {analysis.stats.totalPixels.toLocaleString()} pixels)
              </span>
            )}
          </div>
        )}

        <FacialHeatmapCanvas
          imageSrc={imageSrc}
          mode={mode}
          opacity={opacity}
          showOriginal={showOriginal}
          onStatsComputed={handleStatsComputed}
        />
      </Card>

      {/* Real Computed Stats & Histogram */}
      {analysis && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Card className="lg:col-span-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-[#172033]">
                Computed Image Statistics
              </h3>
              <StatusBadge variant="green" dot>
                Real Canvas Math
              </StatusBadge>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              {[
                { label: 'Mean Intensity', value: `${analysis.stats.meanIntensity} / 255` },
                { label: 'Std. Deviation', value: analysis.stats.stdDeviation },
                { label: 'Min / Max Luma', value: `${analysis.stats.minIntensity} – ${analysis.stats.maxIntensity}` },
                { label: 'Texture Gradient', value: analysis.stats.textureGradient },
                { label: 'Mean Red (R)', value: analysis.stats.meanRed },
                { label: 'Mean Green (G)', value: analysis.stats.meanGreen },
                { label: 'Mean Blue (B)', value: analysis.stats.meanBlue },
                { label: 'Active Mode', value: mode },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-100"
                >
                  <p className="text-[#52607A]">{stat.label}</p>
                  <p className="text-sm font-bold text-[#172033] mt-0.5 capitalize">{stat.value}</p>
                </div>
              ))}
            </div>
          </Card>

          <Card className="lg:col-span-7">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-semibold text-[#172033]">
                  Pixel Intensity Distribution (%)
                </h3>
                <p className="text-xs text-[#52607A]">
                  Calculated directly from the image loaded above.
                </p>
              </div>
              <StatusBadge variant="green">Live Histogram</StatusBadge>
            </div>
            <div className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={analysis.histogram}
                  margin={{ top: 6, right: 8, left: -20, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="range" tick={{ fill: '#52607A', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#52607A', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #E2E8F0',
                      borderRadius: '12px',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="pct"
                    name="Pixels %"
                    stroke="#2563EB"
                    fill="#2563EB"
                    fillOpacity={0.14}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
