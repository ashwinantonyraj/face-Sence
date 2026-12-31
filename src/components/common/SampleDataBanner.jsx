import { Info } from 'lucide-react';

/**
 * Transparent banner that clearly separates sample preview data from actual
 * user analysis sessions. Keeps the platform honest during Phase 1.
 */
export default function SampleDataBanner({
  title = 'Phase 1 Frontend Preview — Sample Data',
  message = 'The numbers and sessions marked "Sample" below are realistic layout examples only. Live MediaPipe sessions and Supabase database persistence will be connected in Phase 2.',
  tone = 'violet',
}) {
  const styles =
    tone === 'blue'
      ? 'bg-blue-50/70 border-blue-200/80 text-[#172033]'
      : 'bg-violet-50/70 border-violet-200/80 text-[#172033]';
  const iconStyle = tone === 'blue' ? 'text-[#2563EB]' : 'text-[#7C3AED]';

  return (
    <div
      className={`flex items-start gap-3 px-4 py-3 rounded-xl border text-sm ${styles}`}
      role="status"
    >
      <Info className={`h-4 w-4 mt-0.5 shrink-0 ${iconStyle}`} />
      <div className="leading-relaxed">
        <span className="font-semibold">{title}: </span>
        <span className="text-[#52607A]">{message}</span>
      </div>
    </div>
  );
}
