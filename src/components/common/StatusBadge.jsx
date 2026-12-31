const VARIANTS = {
  blue: 'bg-blue-50 text-[#2563EB] border-blue-200/80',
  violet: 'bg-violet-50 text-[#7C3AED] border-violet-200/80',
  green: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
  amber: 'bg-amber-50 text-amber-700 border-amber-200/80',
  red: 'bg-red-50 text-red-700 border-red-200/80',
  slate: 'bg-slate-100 text-[#52607A] border-slate-200',
};

const DOT_COLORS = {
  blue: 'bg-[#2563EB]',
  violet: 'bg-[#7C3AED]',
  green: 'bg-emerald-500',
  amber: 'bg-amber-500',
  red: 'bg-red-500',
  slate: 'bg-slate-400',
};

export default function StatusBadge({ children, variant = 'slate', dot = false, className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border whitespace-nowrap ${
        VARIANTS[variant] || VARIANTS.slate
      } ${className}`}
    >
      {dot && (
        <span className={`h-1.5 w-1.5 rounded-full ${DOT_COLORS[variant] || DOT_COLORS.slate}`} />
      )}
      {children}
    </span>
  );
}
