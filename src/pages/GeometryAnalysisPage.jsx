import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Camera } from 'lucide-react';
import Card from '../components/common/Card';
import StatusBadge from '../components/common/StatusBadge';
import FacialGeometryCanvas from '../components/visualization/FacialGeometryCanvas';
import FacialRegionMap from '../components/visualization/FacialRegionMap';
import { useAnalysis } from '../context/AnalysisContext';

export default function GeometryAnalysisPage() {
  const { latestLiveMetrics } = useAnalysis();
  const liveGeo = latestLiveMetrics?.geometry || null;

  const [selectedRegion, setSelectedRegion] = useState('forehead');
  const [layers, setLayers] = useState({
    midline: true,
    boundingBox: true,
    dimensions: true,
    landmarks: true,
  });

  const toggleLayer = (key) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const geometryRows = [
    {
      metric: 'Facial Width',
      landmarks: '234 ↔ 454',
      unit: 'px',
      value: liveGeo ? `${liveGeo.faceWidthPx} px` : 'Awaiting live session',
    },
    {
      metric: 'Facial Height',
      landmarks: '10 ↔ 152',
      unit: 'px',
      value: liveGeo ? `${liveGeo.faceHeightPx} px` : 'Awaiting live session',
    },
    {
      metric: 'Width-to-Height Ratio',
      landmarks: 'Width ÷ Height',
      unit: 'Ratio',
      value: liveGeo ? liveGeo.widthToHeightRatio : 'Awaiting live session',
    },
    {
      metric: 'Left-Right Comparison',
      landmarks: '1↔234 vs 1↔454',
      unit: '% Symmetry',
      value: liveGeo
        ? `${liveGeo.symmetryPct}% (L ${liveGeo.leftHalfWidthPx} / R ${liveGeo.rightHalfWidthPx})`
        : 'Awaiting live session',
    },
    {
      metric: 'Inter-Ocular Distance',
      landmarks: '133 ↔ 362',
      unit: 'px / ratio',
      value: liveGeo
        ? `${liveGeo.interOcularPx} px (${liveGeo.interOcularRatio})`
        : 'Awaiting live session',
    },
    {
      metric: 'Jawline Taper Ratio',
      landmarks: '172↔397 ÷ Width',
      unit: 'Ratio',
      value: liveGeo ? liveGeo.jawlineRatio : 'Awaiting live session',
    },
    {
      metric: 'Nose Width',
      landmarks: '129 ↔ 358',
      unit: 'px',
      value: liveGeo ? `${liveGeo.noseWidthPx} px` : 'Awaiting live session',
    },
    {
      metric: 'Mouth Corner Span',
      landmarks: '61 ↔ 291',
      unit: 'px',
      value: liveGeo ? `${liveGeo.mouthWidthPx} px` : 'Awaiting live session',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[#172033]">
            Facial Geometry Analysis
          </h2>
          <p className="mt-1 text-sm text-[#52607A]">
            Interactive landmark region mapping, width/height proportions, and left-right comparison.
          </p>
        </div>
        <Link
          to="/dashboard/live"
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl shadow-xs"
        >
          <Camera className="h-4 w-4" />
          Capture Live Session
        </Link>
      </div>

      {/* Interactive Blueprint + Live/Awaiting Measurements */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 space-y-4">
          <FacialGeometryCanvas
            showMidline={layers.midline}
            showBoundingBox={layers.boundingBox}
            showDimensions={layers.dimensions}
            showLandmarks={layers.landmarks}
          />
          <Card padding="p-4" className="flex flex-wrap items-center gap-4 text-xs font-medium text-[#52607A]">
            {[
              { key: 'midline', label: 'Midline Axis' },
              { key: 'boundingBox', label: 'Bounding Box' },
              { key: 'dimensions', label: 'Dimension Lines' },
              { key: 'landmarks', label: 'Key Nodes' },
            ].map((item) => (
              <label key={item.key} className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={layers[item.key]}
                  onChange={() => toggleLayer(item.key)}
                  className="rounded border-slate-300 text-[#2563EB]"
                />
                {item.label}
              </label>
            ))}
          </Card>
        </div>

        <Card className="lg:col-span-6 flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-semibold text-[#172033]">
                Geometry Measurements
              </h3>
              <StatusBadge variant={liveGeo ? 'green' : 'violet'} dot>
                {liveGeo ? `Live · ${latestLiveMetrics.capturedAt}` : 'Awaiting Session'}
              </StatusBadge>
            </div>
            <p className="text-xs text-[#52607A] leading-relaxed">
              {liveGeo
                ? 'Showing the latest real MediaPipe 478-landmark measurements computed in your browser.'
                : 'No fake measurements are displayed here. Run Start Camera + Load MediaPipe Model on the Live Analysis page to populate real geometry values.'}
            </p>

            <div className="divide-y divide-slate-100 border border-slate-200/80 rounded-xl overflow-hidden">
              {geometryRows.map((row) => (
                <div
                  key={row.metric}
                  className="px-4 py-3 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs"
                >
                  <div>
                    <p className="font-semibold text-[#172033]">{row.metric}</p>
                    <p className="text-[#52607A] font-mono text-[11px]">
                      Indices: {row.landmarks} · {row.unit}
                    </p>
                  </div>
                  <span
                    className={
                      liveGeo
                        ? 'font-bold text-[#2563EB]'
                        : 'text-[#52607A] italic'
                    }
                  >
                    {row.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* Interactive Facial Region Map */}
      <Card className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-base font-semibold text-[#172033]">
              Facial Region Mapping
            </h3>
            <p className="text-xs text-[#52607A] mt-0.5">
              Covers forehead, left cheek, right cheek, nose, eyes, lips, chin, and jawline.
            </p>
          </div>
          <StatusBadge variant="blue">Interactive Map</StatusBadge>
        </div>

        <FacialRegionMap
          selectedRegionId={selectedRegion}
          onSelectRegion={setSelectedRegion}
        />
      </Card>
    </div>
  );
}
