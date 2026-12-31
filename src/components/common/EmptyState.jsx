/**
 * Clean empty state component used when no real session/filter result exists yet.
 */
export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12 px-6 bg-[#F8FAFC] border border-dashed border-slate-300 rounded-2xl">
      {Icon && (
        <div className="h-12 w-12 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-center justify-center text-[#52607A] mb-4">
          <Icon className="h-6 w-6" strokeWidth={1.7} />
        </div>
      )}
      <h3 className="text-base font-semibold text-[#172033]">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-[#52607A] leading-relaxed">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
