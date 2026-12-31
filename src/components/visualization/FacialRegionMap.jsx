import { FACIAL_REGIONS } from '../../services/geometryMath';

/**
 * Interactive Facial Region Mapping Component
 * Clearly labeled as a structural landmark reference guide (not live scan data).
 */
export default function FacialRegionMap({ selectedRegionId, onSelectRegion }) {
  const active =
    FACIAL_REGIONS.find((r) => r.id === selectedRegionId) || FACIAL_REGIONS[0];

  const regionStyle = (id) => {
    const isActive = active.id === id;
    const region = FACIAL_REGIONS.find((r) => r.id === id);
    return {
      fill: isActive ? `${region.color}28` : '#F8FAFC',
      stroke: isActive ? region.color : '#CBD5E1',
      strokeWidth: isActive ? 2.2 : 1.3,
      cursor: 'pointer',
      transition: 'all 180ms ease',
    };
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
      {/* Interactive SVG facial region schematic */}
      <div className="md:col-span-6 flex flex-col items-center">
        <div className="w-full max-w-[300px] aspect-[3/4] bg-[#F8FAFC] border border-slate-200 rounded-2xl p-4 flex items-center justify-center relative">
          <span className="absolute top-3 left-3 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white border border-slate-200 text-[#52607A]">
            Region Guide
          </span>

          <svg viewBox="0 0 240 310" className="w-full h-full">
            {/* Jawline outer contour */}
            <path
              d="M46 135 C42 205 70 262 120 284 C170 262 198 205 194 135"
              onClick={() => onSelectRegion('jawline')}
              style={{ ...regionStyle('jawline'), fill: active.id === 'jawline' ? '#47556918' : 'transparent', strokeWidth: active.id === 'jawline' ? 5 : 2 }}
            />
            {/* Forehead */}
            <path
              d="M54 106 C56 50 85 32 120 32 C155 32 184 50 186 106 Z"
              onClick={() => onSelectRegion('forehead')}
              style={regionStyle('forehead')}
            />
            {/* Eyes */}
            <ellipse
              cx="88"
              cy="128"
              rx="22"
              ry="12"
              onClick={() => onSelectRegion('eyes')}
              style={regionStyle('eyes')}
            />
            <ellipse
              cx="152"
              cy="128"
              rx="22"
              ry="12"
              onClick={() => onSelectRegion('eyes')}
              style={regionStyle('eyes')}
            />
            {/* Left Cheek (subject's left = viewer's right) */}
            <ellipse
              cx="166"
              cy="178"
              rx="26"
              ry="24"
              onClick={() => onSelectRegion('left_cheek')}
              style={regionStyle('left_cheek')}
            />
            {/* Right Cheek (subject's right = viewer's left) */}
            <ellipse
              cx="74"
              cy="178"
              rx="26"
              ry="24"
              onClick={() => onSelectRegion('right_cheek')}
              style={regionStyle('right_cheek')}
            />
            {/* Nose */}
            <path
              d="M111 118 L129 118 L135 182 Q120 194 105 182 Z"
              onClick={() => onSelectRegion('nose')}
              style={regionStyle('nose')}
            />
            {/* Lips */}
            <path
              d="M84 216 Q120 202 156 216 Q120 242 84 216 Z"
              onClick={() => onSelectRegion('lips')}
              style={regionStyle('lips')}
            />
            {/* Chin */}
            <ellipse
              cx="120"
              cy="260"
              rx="28"
              ry="18"
              onClick={() => onSelectRegion('chin')}
              style={regionStyle('chin')}
            />
            {/* Subtle midline symmetry axis */}
            <line
              x1="120"
              y1="22"
              x2="120"
              y2="294"
              stroke="#94A3B8"
              strokeWidth="1"
              strokeDasharray="4 4"
              pointerEvents="none"
            />
          </svg>
        </div>
        <p className="mt-2.5 text-xs text-[#52607A]">
          Click any facial region to inspect its MediaPipe landmark group.
        </p>
      </div>

      {/* Region buttons & details */}
      <div className="md:col-span-6 space-y-4">
        <div className="grid grid-cols-2 gap-2">
          {FACIAL_REGIONS.map((region) => {
            const isActive = region.id === active.id;
            return (
              <button
                key={region.id}
                type="button"
                onClick={() => onSelectRegion(region.id)}
                className={`text-left px-3 py-2.5 rounded-xl border text-xs font-medium flex items-center gap-2 ${
                  isActive
                    ? 'bg-blue-50/70 border-[#2563EB] text-[#172033] shadow-2xs'
                    : 'bg-white border-slate-200 text-[#52607A] hover:bg-[#F8FAFC]'
                }`}
              >
                <span
                  className="h-2.5 w-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: region.color }}
                />
                <span className="truncate">{region.name}</span>
              </button>
            );
          })}
        </div>

        <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-sm font-semibold text-[#172033]">{active.name}</h4>
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: active.color }}
            />
          </div>
          <p className="text-xs font-mono text-[#2563EB]">{active.landmarkRange}</p>
          <p className="text-xs text-[#52607A] leading-relaxed">{active.description}</p>
        </div>
      </div>
    </div>
  );
}
