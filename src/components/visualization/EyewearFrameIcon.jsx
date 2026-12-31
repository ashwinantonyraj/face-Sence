/**
 * Crisp SVG visual frame diagrams for eyewear recommendations.
 */
export default function EyewearFrameIcon({ type = 'rectangular', className = 'w-20 h-10' }) {
  return (
    <svg
      viewBox="0 0 120 48"
      fill="none"
      stroke="#172033"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {type === 'round' && (
        <>
          <circle cx="34" cy="24" r="16" fill="#2563EB12" />
          <circle cx="86" cy="24" r="16" fill="#2563EB12" />
          <path d="M50 22 Q60 16 70 22" />
          <line x1="6" y1="22" x2="18" y2="22" />
          <line x1="102" y1="22" x2="114" y2="22" />
        </>
      )}
      {type === 'oval' && (
        <>
          <ellipse cx="34" cy="24" rx="19" ry="13" fill="#2563EB12" />
          <ellipse cx="86" cy="24" rx="19" ry="13" fill="#2563EB12" />
          <path d="M53 23 Q60 18 67 23" />
          <line x1="5" y1="22" x2="15" y2="22" />
          <line x1="105" y1="22" x2="115" y2="22" />
        </>
      )}
      {type === 'square' && (
        <>
          <rect x="14" y="9" width="38" height="30" rx="5" fill="#2563EB12" />
          <rect x="68" y="9" width="38" height="30" rx="5" fill="#2563EB12" />
          <path d="M52 20 Q60 16 68 20" />
          <line x1="4" y1="16" x2="14" y2="16" />
          <line x1="106" y1="16" x2="116" y2="16" />
        </>
      )}
      {type === 'aviator' && (
        <>
          <path d="M14 14 H52 C52 30 42 40 31 40 C20 40 14 31 14 14 Z" fill="#2563EB12" />
          <path d="M68 14 H106 C106 31 100 40 89 40 C78 40 68 30 68 14 Z" fill="#2563EB12" />
          <line x1="48" y1="14" x2="72" y2="14" />
          <path d="M52 21 Q60 17 68 21" />
          <line x1="5" y1="17" x2="14" y2="17" />
          <line x1="106" y1="17" x2="115" y2="17" />
        </>
      )}
      {type === 'clubmaster' && (
        <>
          <path d="M14 16 C14 10 52 10 52 16 L50 30 C48 37 20 37 16 30 Z" fill="#2563EB12" strokeWidth="1.6" />
          <path d="M68 16 C68 10 106 10 106 16 L104 30 C100 37 72 37 70 30 Z" fill="#2563EB12" strokeWidth="1.6" />
          <path d="M13 16 C13 10 52 10 52 16" strokeWidth="4.2" />
          <path d="M68 16 C68 10 107 10 107 16" strokeWidth="4.2" />
          <path d="M52 20 Q60 16 68 20" />
        </>
      )}
      {(type === 'rectangular' || type === 'wayfarer') && (
        <>
          <path
            d={
              type === 'wayfarer'
                ? 'M12 12 L52 13 L48 34 C46 37 18 37 16 34 Z'
                : 'M12 13 H52 V34 H12 Z'
            }
            fill="#2563EB12"
          />
          <path
            d={
              type === 'wayfarer'
                ? 'M68 13 L108 12 L104 34 C102 37 74 37 72 34 Z'
                : 'M68 13 H108 V34 H68 Z'
            }
            fill="#2563EB12"
          />
          <path d="M52 19 Q60 15 68 19" />
          <line x1="4" y1="16" x2="12" y2="16" />
          <line x1="108" y1="16" x2="116" y2="16" />
        </>
      )}
    </svg>
  );
}
