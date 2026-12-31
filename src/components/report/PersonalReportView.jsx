import { useState } from 'react';
import {
  Download,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Copy,
  Sun,
  Moon,
  Glasses,
  Scissors,
  Shirt,
  Palette,
  Sparkles,
  Ruler,
  Flame,
  Droplets,
  Info,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import Card from '../common/Card';
import Logo from '../common/Logo';
import StatusBadge from '../common/StatusBadge';
import EyewearFrameIcon from '../visualization/EyewearFrameIcon';
import PhotoMeshCanvas from '../visualization/PhotoMeshCanvas';
import { generateFaceSensePDF } from '../../services/pdfReportService';

function SwatchGrid({ title, swatches, onCopy }) {
  if (!swatches?.length) return null;
  return (
    <div className="space-y-2.5">
      <h4 className="text-xs font-semibold uppercase tracking-wider text-[#52607A]">
        {title}
      </h4>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        {swatches.map((s) => (
          <button
            key={`${title}-${s.name}`}
            type="button"
            onClick={() => onCopy(s.hex)}
            className="flex items-center gap-2.5 p-2 rounded-xl bg-white border border-slate-200/90 hover:border-blue-300 text-left cursor-pointer group"
            title={`Click to copy ${s.hex}`}
          >
            <span
              className="h-9 w-9 rounded-lg border border-slate-200 shrink-0"
              style={{ backgroundColor: s.hex }}
            />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-[#172033] truncate">{s.name}</p>
              <p className="text-[11px] font-mono text-[#52607A] inline-flex items-center gap-1">
                {s.hex}
                <Copy className="h-2.5 w-2.5 opacity-0 group-hover:opacity-100" />
              </p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * Renders the full 12-section Personal Beauty, Fashion & Skin Appearance Report.
 */
export default function PersonalReportView({ report, transientVisuals = null }) {
  const payload = report?.reportPayload || {};
  const visuals = transientVisuals || payload.transientVisuals || null;

  const [heatmapTab, setHeatmapTab] = useState('luminance');
  const [showMesh, setShowMesh] = useState(true);
  const [showBox, setShowBox] = useState(true);
  const [copiedHex, setCopiedHex] = useState('');

  const handleCopyHex = async (hex) => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopiedHex(hex);
      setTimeout(() => setCopiedHex(''), 1800);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const activeHeatmapUrl =
    heatmapTab === 'redness'
      ? visuals?.rednessHeatmapUrl || visuals?.heatmapPreviewUrl
      : heatmapTab === 'texture'
      ? visuals?.textureHeatmapUrl || visuals?.heatmapPreviewUrl
      : visuals?.heatmapPreviewUrl;

  const g = payload.geometry || report.geometry || {};
  const shape = payload.faceShape;
  const skin = payload.skinAnalysis;
  const colour = payload.colourAnalysis;
  const style = payload.styleRecommendations;
  const skincare = payload.skincareGuidance;
  const quality = payload.imageQuality;

  return (
    <div className="space-y-6">
      {/* Header Action Bar */}
      <Card className="p-5 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <Logo to={null} showTagline />
            <p className="text-xs text-[#52607A]">
              Session <span className="font-mono font-semibold text-[#172033]">{report.id}</span> ·{' '}
              {report.date}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <StatusBadge
              variant={report.storageMode === 'supabase' ? 'green' : 'blue'}
              dot
            >
              {report.storageMode === 'supabase'
                ? 'Saved to Supabase'
                : 'Saved Locally (Metrics Only)'}
            </StatusBadge>
            <button
              type="button"
              onClick={() =>
                generateFaceSensePDF({
                  ...report,
                  reportPayload: { ...payload, transientVisuals: visuals },
                })
              }
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl shadow-xs cursor-pointer"
            >
              <Download className="h-4 w-4" />
              Download PDF Report
            </button>
          </div>
        </div>
      </Card>

      {copiedHex && (
        <div className="fixed bottom-5 right-5 z-50 px-3.5 py-2 rounded-xl bg-[#172033] text-white text-xs font-medium shadow-lg">
          Copied {copiedHex} to clipboard
        </div>
      )}

      {/* 1. Overall Analysis Summary */}
      <Card className="space-y-4">
        <div className="flex items-center gap-2 text-base font-semibold text-[#172033]">
          <Sparkles className="h-5 w-5 text-[#2563EB]" />
          1. Overall Analysis Summary
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            {
              label: 'Face Detection',
              value: payload.faceDetected ? `Detected (${payload.landmarkCount} pts)` : 'Not Detected',
            },
            {
              label: 'Estimated Face Shape',
              value: shape?.available ? shape.shape : 'Unavailable',
            },
            {
              label: 'Tentative Undertone',
              value: colour?.available ? colour.undertone : 'Unavailable',
            },
            {
              label: 'Image Quality',
              value: quality?.qualityLevel || 'Unknown',
            },
          ].map((stat) => (
            <div key={stat.label} className="p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200/80">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#52607A]">
                {stat.label}
              </p>
              <p className="mt-1 text-sm sm:text-base font-bold text-[#172033]">
                {stat.value}
              </p>
            </div>
          ))}
        </div>
        {shape?.available && (
          <p className="text-xs text-[#52607A] leading-relaxed">
            <strong className="text-[#172033]">Proportion Note:</strong> {shape.explanation}{' '}
            {shape.caveat}
          </p>
        )}
      </Card>

      {/* 2. Facial Geometry & Interactive Mesh */}
      <Card className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-base font-semibold text-[#172033]">
            <Ruler className="h-5 w-5 text-[#2563EB]" />
            2. Facial Geometry & Proportions
          </div>
          {visuals?.sourcePreviewUrl && payload.faceDetected && (
            <div className="flex items-center gap-4 text-xs font-medium text-[#52607A]">
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showMesh}
                  onChange={(e) => setShowMesh(e.target.checked)}
                  className="rounded border-slate-300 text-[#2563EB]"
                />
                478-Point Mesh
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showBox}
                  onChange={(e) => setShowBox(e.target.checked)}
                  className="rounded border-slate-300 text-[#2563EB]"
                />
                Bounding Box
              </label>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {visuals?.sourcePreviewUrl && (
            <div className="lg:col-span-6 space-y-1.5">
              <PhotoMeshCanvas
                imageSrc={visuals.sourcePreviewUrl}
                landmarks={visuals.landmarks}
                showMesh={showMesh}
                showBoundingBox={showBox}
              />
              <p className="text-[11px] text-[#52607A]">
                Photo stays strictly in browser memory and is never saved to the database.
              </p>
            </div>
          )}

          <div className={`${visuals?.sourcePreviewUrl ? 'lg:col-span-6' : 'lg:col-span-12'} grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs`}>
            {[
              { label: 'Face Width', value: g.faceWidthPx != null ? `${g.faceWidthPx} px` : '—' },
              { label: 'Face Height', value: g.faceHeightPx != null ? `${g.faceHeightPx} px` : '—' },
              { label: 'Width / Height Ratio', value: g.widthToHeightRatio ?? '—' },
              { label: 'Horizontal Symmetry', value: g.symmetryPct != null ? `${g.symmetryPct}%` : '—' },
              { label: 'Eye Spacing Ratio', value: g.interOcularRatio ?? '—' },
              { label: 'Jawline Ratio', value: g.jawlineRatio ?? '—' },
              { label: 'Nose Width', value: g.noseWidthPx != null ? `${g.noseWidthPx} px` : '—' },
              { label: 'Mouth Width', value: g.mouthWidthPx != null ? `${g.mouthWidthPx} px` : '—' },
              {
                label: 'Face Orientation',
                value: payload.headRotation
                  ? `${payload.headRotation.pitch}° / ${payload.headRotation.yaw}° / ${payload.headRotation.roll}°`
                  : '—',
              },
            ].map((m) => (
              <div key={m.label} className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200/80">
                <p className="text-[#52607A]">{m.label}</p>
                <p className="mt-1 text-sm font-bold text-[#172033]">{m.value}</p>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* 3. Skin Appearance Observations */}
      <Card className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-base font-semibold text-[#172033]">
            <Droplets className="h-5 w-5 text-[#7C3AED]" />
            3. Skin Appearance Observations (Non-Medical)
          </div>
          <StatusBadge variant="violet">Image-Based Only</StatusBadge>
        </div>

        {skin?.available ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {skin.observations.map((obs) => (
              <div key={obs.key} className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200/80 space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-sm font-semibold text-[#172033]">{obs.title}</h4>
                  <StatusBadge
                    variant={
                      obs.confidence === 'High'
                        ? 'green'
                        : obs.confidence === 'Unavailable'
                        ? 'slate'
                        : 'amber'
                    }
                  >
                    {obs.confidence}
                  </StatusBadge>
                </div>
                <p className="text-xs font-semibold text-[#2563EB]">
                  {obs.level} · <span className="text-[#52607A] font-normal">{obs.metric}</span>
                </p>
                <p className="text-xs text-[#52607A] leading-relaxed">{obs.detail}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-[#52607A]">{skin?.reason || 'No regional skin data recorded for this report.'}</p>
        )}
      </Card>

      {/* 4. Facial Region Heatmap */}
      <Card className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-base font-semibold text-[#172033]">
            <Flame className="h-5 w-5 text-[#2563EB]" />
            4. Facial Region Heatmap
          </div>
          {visuals?.heatmapPreviewUrl && (
            <div className="flex items-center gap-1.5">
              {[
                { id: 'luminance', label: 'Intensity' },
                { id: 'redness', label: 'a* Redness-Like' },
                { id: 'texture', label: 'Texture' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setHeatmapTab(t.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                    heatmapTab === t.id
                      ? 'bg-blue-50 text-[#2563EB] border-blue-200'
                      : 'bg-white text-[#52607A] border-slate-200'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {activeHeatmapUrl ? (
            <div className="lg:col-span-6 space-y-2.5">
              <div className="rounded-xl overflow-hidden border border-slate-200 bg-[#F8FAFC] flex items-center justify-center">
                <img
                  src={activeHeatmapUrl}
                  alt={`Facial region ${heatmapTab} heatmap`}
                  className="max-w-full max-h-[380px] w-auto h-auto block"
                />
              </div>
              <div className="space-y-1">
                <div
                  className="h-2 w-full rounded-full"
                  style={{
                    background:
                      'linear-gradient(to right, #2563EB 0%, #10B981 35%, #F59E0B 70%, #EF4444 100%)',
                  }}
                />
                <div className="flex justify-between text-[10px] text-[#52607A]">
                  <span>Lower measured</span>
                  <span>Medium</span>
                  <span>Higher measured</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="lg:col-span-6 p-6 rounded-xl bg-[#F8FAFC] border border-dashed border-slate-300 text-xs text-[#52607A] leading-relaxed">
              Raw heatmap image preview is not stored in the database for privacy. Only numerical
              per-region metrics (shown alongside) are saved with your report.
            </div>
          )}

          {skin?.available && (
            <div className="lg:col-span-6 overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F8FAFC] border-b border-slate-200">
                  <tr>
                    <th className="px-3.5 py-2.5 font-semibold text-[#52607A]">Region</th>
                    <th className="px-3.5 py-2.5 font-semibold text-[#52607A]">Tone Hex</th>
                    <th className="px-3.5 py-2.5 font-semibold text-[#52607A]">L* / a* / b*</th>
                    <th className="px-3.5 py-2.5 font-semibold text-[#52607A]">Texture</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {Object.values(skin.regions).map((r) => (
                    <tr key={r.id}>
                      <td className="px-3.5 py-2.5 font-medium text-[#172033]">{r.label}</td>
                      <td className="px-3.5 py-2.5">
                        <span className="inline-flex items-center gap-1.5 font-mono">
                          <span
                            className="h-3 w-3 rounded border border-slate-200"
                            style={{ backgroundColor: r.hex }}
                          />
                          {r.hex}
                        </span>
                      </td>
                      <td className="px-3.5 py-2.5 text-[#52607A]">
                        {r.lab.L} / {r.lab.a} / {r.lab.b}
                      </td>
                      <td className="px-3.5 py-2.5 text-[#52607A]">{r.textureGradient}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
        <p className="text-[11px] text-[#52607A]">
          Heatmap colours show measured image pixel intensity / colour variation — NOT body temperature, oil production, hydration, or medical findings.
        </p>
      </Card>

      {/* 5 & 6. Personal Colour Palette & Clothing Colours */}
      {colour?.available && (
        <Card className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-base font-semibold text-[#172033]">
              <Palette className="h-5 w-5 text-[#7C3AED]" />
              5. Personal Colour Palette & 6. Clothing Colours
            </div>
            <StatusBadge variant={colour.confidence === 'Moderate' ? 'blue' : 'amber'}>
              {colour.undertone} · {colour.confidence} confidence
            </StatusBadge>
          </div>

          <SwatchGrid title="Core Suggested Palette" swatches={colour.palette.core} onCopy={handleCopyHex} />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <SwatchGrid title="Shirts" swatches={colour.palette.shirts} onCopy={handleCopyHex} />
            <SwatchGrid title="T-Shirts" swatches={colour.palette.tshirts} onCopy={handleCopyHex} />
            <SwatchGrid title="Trousers" swatches={colour.palette.trousers} onCopy={handleCopyHex} />
            <SwatchGrid title="Accessories" swatches={colour.palette.accessories} onCopy={handleCopyHex} />
          </div>

          <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/80 text-xs text-amber-900 space-y-1">
            <p className="font-semibold">Colour Analysis Limitations</p>
            <ul className="list-disc list-inside space-y-0.5 text-amber-800">
              {colour.limitations.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
          </div>
        </Card>
      )}

      {/* 7. Fashion & Outfit Suggestions */}
      {style && (
        <Card className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-base font-semibold text-[#172033]">
              <Shirt className="h-5 w-5 text-[#2563EB]" />
              7. Fashion & Outfit Suggestions
            </div>
            <StatusBadge variant="blue">5 Occasions</StatusBadge>
          </div>
          <p className="text-xs text-[#52607A]">{style.budgetNote}</p>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {style.fashion.map((outfit) => (
              <div
                key={outfit.category}
                className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200/80 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-sm font-semibold text-[#172033]">{outfit.category}</h4>
                    <div className="flex -space-x-1">
                      {outfit.colors.map((c) => (
                        <span
                          key={c.hex}
                          className="h-4 w-4 rounded-full border border-white shadow-xs"
                          style={{ backgroundColor: c.hex }}
                          title={`${c.name} (${c.hex})`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-[11px] text-[#7C3AED] font-medium">{outfit.occasion}</p>
                  <p className="text-[#172033]"><strong>Top:</strong> {outfit.top}</p>
                  <p className="text-[#172033]"><strong>Bottom:</strong> {outfit.bottom}</p>
                  <p className="text-[#172033]"><strong>Layer:</strong> {outfit.layer}</p>
                  <p className="text-[#52607A]"><strong>Collar:</strong> {outfit.collar}</p>
                  <p className="text-[#52607A]"><strong>Pattern:</strong> {outfit.pattern}</p>
                  <p className="text-[#52607A]"><strong>Fabrics:</strong> {outfit.fabric}</p>
                </div>
              </div>
            ))}
          </div>
          <p className="text-[11px] text-[#52607A]">{style.fitDisclaimer}</p>
        </Card>
      )}

      {/* 8. Eyeglass & Sunglass Recommendations */}
      {style?.eyewear && (
        <Card className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-base font-semibold text-[#172033]">
              <Glasses className="h-5 w-5 text-[#2563EB]" />
              8. Eyeglass & Sunglass Recommendations
            </div>
            <StatusBadge variant="violet">For {style.estimatedShapeUsed} proportions</StatusBadge>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...style.eyewear.eyeglasses.map((e) => ({ ...e, kind: 'Eyeglasses' })), ...style.eyewear.sunglasses.map((e) => ({ ...e, kind: 'Sunglasses' }))].map((frame) => (
              <div key={`${frame.kind}-${frame.name}`} className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200/80 space-y-2">
                <div className="flex items-center justify-between">
                  <EyewearFrameIcon type={frame.id} className="w-20 h-9" />
                  <StatusBadge variant="slate">{frame.kind}</StatusBadge>
                </div>
                <h4 className="text-sm font-semibold text-[#172033]">{frame.name}</h4>
                <p className="text-xs text-[#52607A] leading-relaxed">{frame.reason}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-blue-50/60 border border-blue-200/80 text-[#172033]">
              <strong>Frame Width Guidance:</strong> {style.eyewear.widthGuidance}
            </div>
            <div className="p-3.5 rounded-xl bg-violet-50/60 border border-violet-200/80 text-[#172033]">
              <strong>Suggested Frame Colours:</strong> {style.eyewear.frameColors.join(' · ')}
            </div>
          </div>
        </Card>
      )}

      {/* 9. Hairstyle Recommendations */}
      {style?.hairstyles && (
        <Card className="space-y-4">
          <div className="flex items-center gap-2 text-base font-semibold text-[#172033]">
            <Scissors className="h-5 w-5 text-[#7C3AED]" />
            9. Hairstyle Recommendations
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {style.hairstyles.map((h) => (
              <div key={h.category} className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200/80 space-y-1.5">
                <StatusBadge variant="blue">{h.category}</StatusBadge>
                <h4 className="text-sm font-semibold text-[#172033]">{h.style}</h4>
                <p className="text-xs text-[#52607A] leading-relaxed">{h.reason}</p>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* 10. General Skincare Routine & 11. Product Categories */}
      {skincare && (
        <Card className="space-y-6">
          <div className="flex items-center gap-2 text-base font-semibold text-[#172033]">
            <Droplets className="h-5 w-5 text-[#2563EB]" />
            10. General Skincare Routine & 11. Product Categories
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200/80 space-y-3">
              <h4 className="text-sm font-semibold text-[#172033] inline-flex items-center gap-1.5">
                <Sun className="h-4 w-4 text-amber-500" />
                Morning Routine
              </h4>
              {skincare.morningRoutine.map((item) => (
                <div key={item.step} className="text-xs space-y-0.5 pb-2 border-b border-slate-200/70 last:border-0 last:pb-0">
                  <p className="font-semibold text-[#172033]">{item.step}</p>
                  <p className="text-[#52607A]">{item.purpose}</p>
                  <p className="text-[#2563EB]">{item.tip}</p>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200/80 space-y-3">
              <h4 className="text-sm font-semibold text-[#172033] inline-flex items-center gap-1.5">
                <Moon className="h-4 w-4 text-[#7C3AED]" />
                Night Routine
              </h4>
              {skincare.nightRoutine.map((item) => (
                <div key={item.step} className="text-xs space-y-0.5 pb-2 border-b border-slate-200/70 last:border-0 last:pb-0">
                  <p className="font-semibold text-[#172033]">{item.step}</p>
                  <p className="text-[#52607A]">{item.purpose}</p>
                  <p className="text-[#7C3AED]">{item.tip}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#52607A]">
              Key Ingredient Explanations
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              {skincare.ingredients.map((ing) => (
                <div key={ing.name} className="p-3 rounded-xl border border-slate-200/80 bg-white space-y-1">
                  <p className="font-semibold text-[#172033]">{ing.name}</p>
                  <p className="text-[#52607A]">{ing.role}</p>
                  <p className="text-[11px] text-amber-700">{ing.note}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#52607A]">
              Recommended Product Categories (No Fabricated Brands or Prices)
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              {skincare.productCategories.map((cat) => (
                <div key={cat.category} className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200/80 space-y-1.5">
                  <StatusBadge variant="blue">{cat.category}</StatusBadge>
                  <p className="text-sm font-semibold text-[#172033]">{cat.productType}</p>
                  <p className="text-[#52607A]"><strong>Key ingredients:</strong> {cat.ingredients}</p>
                  <p className="text-[#52607A]"><strong>Purpose:</strong> {cat.purpose}</p>
                  <p className="text-[#52607A]"><strong>Why relevant:</strong> {cat.relevance}</p>
                  <p className="text-[#172033]"><strong>Usage:</strong> {cat.usage}</p>
                  <p className="text-amber-700"><strong>Caution:</strong> {cat.warning}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-200/80 text-xs text-[#52607A] flex items-start gap-2.5">
            <Info className="h-4 w-4 text-[#2563EB] shrink-0 mt-0.5" />
            <span>{skincare.medicalDisclaimer}</span>
          </div>
        </Card>
      )}

      {/* 12. Image Quality & Confidence Indicators */}
      {quality && (
        <Card className="space-y-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-semibold text-[#172033]">
              12. Image Quality & Confidence Indicators
            </h3>
            <StatusBadge
              variant={
                quality.qualityLevel === 'High'
                  ? 'green'
                  : quality.qualityLevel === 'Moderate'
                  ? 'amber'
                  : 'red'
              }
            >
              Quality: {quality.qualityLevel}
            </StatusBadge>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            {quality.checks.map((c) => (
              <div key={c.label} className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200/80 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#172033]">{c.label}</span>
                  {c.status === 'pass' ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  ) : (
                    <AlertTriangle className="h-4 w-4 text-amber-500" />
                  )}
                </div>
                <p className="text-[#52607A]">{c.detail}</p>
              </div>
            ))}
          </div>

          {payload.pixelHistogram && (
            <div className="h-[200px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={payload.pixelHistogram} margin={{ top: 6, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="range" tick={{ fill: '#52607A', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#52607A', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', fontSize: '12px' }} />
                  <Area type="monotone" dataKey="pct" name="Pixels %" stroke="#2563EB" fill="#2563EB" fillOpacity={0.14} strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}

          {quality.issues?.length > 0 && (
            <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/80 text-xs text-amber-900 space-y-1">
              <p className="font-semibold">Detected Quality Limitations</p>
              <ul className="list-disc list-inside space-y-0.5 text-amber-800">
                {quality.issues.map((issue) => (
                  <li key={issue}>{issue}</li>
                ))}
              </ul>
            </div>
          )}
        </Card>
      )}

      {/* Privacy footer card */}
      <Card className="bg-[#F8FAFC] flex items-start gap-3">
        <ShieldCheck className="h-5 w-5 text-[#2563EB] shrink-0 mt-0.5" />
        <p className="text-xs text-[#52607A] leading-relaxed">
          <strong className="text-[#172033]">Privacy & Ethics Guarantee:</strong> FaceSense AI does
          not save uploaded face images by default. Only user-authorized numerical metrics and
          recommendation summaries are stored. This report contains cosmetic appearance insights
          only — never medical diagnoses or body-size predictions.
        </p>
      </Card>
    </div>
  );
}
