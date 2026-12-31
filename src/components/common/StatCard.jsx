import Card from './Card';
import StatusBadge from './StatusBadge';

/**
 * Reusable KPI stat card for the dashboard overview and analytics panels.
 */
export default function StatCard({
  label,
  value,
  subtext,
  icon: Icon,
  accent = 'blue',
  badge,
}) {
  const accentStyles = {
    blue: 'bg-blue-50 text-[#2563EB]',
    violet: 'bg-violet-50 text-[#7C3AED]',
    emerald: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
  };

  return (
    <Card hover className="flex flex-col justify-between gap-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#52607A]">
            {label}
          </p>
          <p className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[#172033]">
            {value}
          </p>
        </div>
        {Icon && (
          <div
            className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${
              accentStyles[accent] || accentStyles.blue
            }`}
          >
            <Icon className="h-5 w-5" strokeWidth={1.9} />
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100">
        <span className="text-xs text-[#52607A]">{subtext}</span>
        {badge && <StatusBadge variant={badge.variant || 'violet'}>{badge.label}</StatusBadge>}
      </div>
    </Card>
  );
}
