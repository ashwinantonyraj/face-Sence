import { Link } from 'react-router-dom';

/**
 * FaceSense brand logo mark (SVG + crisp typography).
 * Represents a facial landmark scanning reticle in professional blue & soft violet.
 */
export default function Logo({ to = '/', size = 'md', showTagline = false }) {
  const iconSize = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-11 w-11' : 'h-9 w-9';
  const textSize = size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-lg';

  const content = (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`${iconSize} rounded-xl bg-gradient-to-br from-[#2563EB] to-[#7C3AED] flex items-center justify-center shadow-sm shrink-0`}
      >
        <svg viewBox="0 0 24 24" className="w-5 h-5 text-white" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          {/* Corner scanner brackets */}
          <path d="M4 8V6a2 2 0 0 1 2-2h2" />
          <path d="M20 8V6a2 2 0 0 0-2-2h-2" />
          <path d="M4 16v2a2 2 0 0 0 2 2h2" />
          <path d="M20 16v2a2 2 0 0 1-2 2h-2" />
          {/* Minimal landmark face geometry */}
          <circle cx="9.5" cy="10.5" r="0.9" fill="currentColor" stroke="none" />
          <circle cx="14.5" cy="10.5" r="0.9" fill="currentColor" stroke="none" />
          <path d="M12 10.5v3" />
          <path d="M9.5 15.6c.75.7 1.6 1 2.5 1s1.75-.3 2.5-1" />
        </svg>
      </div>
      <div className="leading-tight">
        <span className={`${textSize} font-bold tracking-tight text-[#172033]`}>
          Face<span className="text-[#2563EB]">Sense</span>
        </span>
        {showTagline && (
          <p className="text-[11px] font-medium text-[#52607A] tracking-wide">
            Facial Analysis Platform
          </p>
        )}
      </div>
    </div>
  );

  if (!to) return content;
  return (
    <Link to={to} className="inline-flex items-center focus:outline-none">
      {content}
    </Link>
  );
}
