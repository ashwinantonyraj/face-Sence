/**
 * Clean white SaaS card container with subtle grey border and soft shadow.
 */
export default function Card({ children, className = '', hover = false, padding = 'p-6' }) {
  return (
    <div
      className={`fs-card ${hover ? 'fs-card-hover transition-all duration-200' : ''} ${padding} ${className}`}
    >
      {children}
    </div>
  );
}
