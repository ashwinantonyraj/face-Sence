import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Camera, Info, Compass, Rotate3d } from 'lucide-react';
import Card from '../components/common/Card';
import StatusBadge from '../components/common/StatusBadge';
import { TRACKED_BLENDSHAPES } from '../services/mediaPipeService';
import { useAnalysis } from '../context/AnalysisContext';

const GROUPS = ['All', 'Eyes', 'Eyebrows', 'Mouth'];

export default function ExpressionAnalysisPage() {
  const { latestLiveMetrics } = useAnalysis();
  const liveBlendshapes = latestLiveMetrics?.blendshapes || null;
  const liveRotation = latestLiveMetrics?.headRotation || null;

  const [activeGroup, setActiveGroup] = useState('All');

  const filtered =
    activeGroup === 'All'
      ? TRACKED_BLENDSHAPES
      : TRACKED_BLENDSHAPES.filter((b) => b.group === activeGroup);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[#172033]">
            Expression & Movement Analysis
          </h2>
          <p className="mt-1 text-sm text-[#52607A]">
            Tracks real MediaPipe blendshape coefficients for eyes, brows, mouth movement, and head rotation.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <StatusBadge variant={liveBlendshapes ? 'green' : 'slate'} dot>
            {liveBlendshapes
              ? `Live Snapshot · ${latestLiveMetrics.capturedAt}`
              : 'Awaiting Live Session'}
          </StatusBadge>
          <Link
            to="/dashboard/live"
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl shadow-xs"
          >
            <Camera className="h-4 w-4" />
            Open Live Camera
          </Link>
        </div>
      </div>

      {/* Explicit Ethical / Technical Disclaimer */}
      <div className="flex items-start gap-3 px-4 py-3 rounded-xl bg-blue-50/70 border border-blue-200/80 text-sm">
        <Info className="h-4 w-4 text-[#2563EB] shrink-0 mt-0.5" />
        <p className="text-[#52607A] leading-relaxed">
          <strong className="text-[#172033]">Movement Only — Not Emotion Reading:</strong> These
          coefficients measure physical facial landmark movement (0.00 to 1.00) from MediaPipe
          Face Landmarker. FaceSense does <strong className="text-[#172033]">NOT</strong> claim to
          identify emotions, personality traits, intent, or mental states.
        </p>
      </div>

      {/* Head Rotation Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          {
            axis: 'Pitch (Up / Down)',
            icon: Rotate3d,
            value: liveRotation ? `${liveRotation.pitch}°` : '— °',
            desc: 'Head tilt forward or backward',
          },
          {
            axis: 'Yaw (Left / Right)',
            icon: Compass,
            value: liveRotation ? `${liveRotation.yaw}°` : '— °',
            desc: 'Horizontal head turn angle',
          },
          {
            axis: 'Roll (Tilt Sideways)',
            icon: Rotate3d,
            value: liveRotation ? `${liveRotation.roll}°` : '— °',
            desc: 'Ear-to-shoulder tilt angle',
          },
        ].map((rot) => (
          <Card key={rot.axis} className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#52607A]">
                {rot.axis}
              </span>
              <rot.icon className="h-4 w-4 text-[#7C3AED]" />
            </div>
            <p className="text-2xl font-bold text-[#172033]">{rot.value}</p>
            <p className="text-xs text-[#52607A]">
              {rot.desc} {liveRotation ? '· computed from 4×4 matrix' : '· awaiting live matrix'}
            </p>
          </Card>
        ))}
      </div>

      {/* Blendshape Channels */}
      <Card className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <h3 className="text-base font-semibold text-[#172033]">
              MediaPipe Blendshape Coefficients
            </h3>
            <p className="text-xs text-[#52607A] mt-0.5">
              {liveBlendshapes
                ? 'Values reflect the latest real facial movement snapshot captured on Live Analysis.'
                : 'Values remain empty (—) until a live MediaPipe Face Landmarker session runs.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {GROUPS.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setActiveGroup(g)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                  activeGroup === g
                    ? 'bg-blue-50 text-[#2563EB] border-blue-200'
                    : 'bg-white text-[#52607A] border-slate-200 hover:bg-[#F8FAFC]'
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((item) => {
            const val = liveBlendshapes ? liveBlendshapes[item.key] ?? 0 : null;
            const pct = val != null ? Math.round(val * 100) : 0;

            return (
              <div
                key={item.key}
                className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200/80 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-[#172033]">{item.label}</p>
                    <p className="text-[11px] font-mono text-[#52607A]">{item.key}</p>
                  </div>
                  <StatusBadge variant={val != null ? 'blue' : 'slate'}>
                    {val != null ? val.toFixed(2) : item.group}
                  </StatusBadge>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-200/80 overflow-hidden">
                  <div
                    className="h-full bg-[#2563EB] rounded-full transition-all duration-200"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-[#52607A]">
                  <span>0.00</span>
                  <span className={val != null ? 'font-medium text-[#172033]' : 'italic'}>
                    {val != null ? `${pct}% movement intensity` : 'No active stream'}
                  </span>
                  <span>1.00</span>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
