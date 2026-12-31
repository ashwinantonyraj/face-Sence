import { Link } from 'react-router-dom';
import { FileText, Download, ArrowRight, Loader2, Sparkles } from 'lucide-react';
import Card from '../components/common/Card';
import StatusBadge from '../components/common/StatusBadge';
import EmptyState from '../components/common/EmptyState';
import { useAnalysis } from '../context/AnalysisContext';
import { generateFaceSensePDF } from '../services/pdfReportService';

export default function ReportsPage() {
  const { savedSessions, sessionsLoading } = useAnalysis();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-[#172033]">
          Reports & PDF Exports
        </h2>
        <p className="mt-1 text-sm text-[#52607A]">
          Your saved personal analysis reports ready to view or export as PDF.
        </p>
      </div>

      {sessionsLoading ? (
        <Card className="py-12 flex items-center justify-center gap-2 text-sm text-[#52607A]">
          <Loader2 className="h-5 w-5 animate-spin text-[#2563EB]" />
          Loading your reports...
        </Card>
      ) : savedSessions.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title="No saved reports yet"
          description="Upload or capture one photograph in Full Photo Analysis to generate and save your first personalised report."
          action={
            <Link
              to="/dashboard/studio"
              className="px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl"
            >
              Start Full Analysis
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {savedSessions.map((session) => (
            <Card key={session.id} hover className="flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="h-10 w-10 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center">
                    <FileText className="h-5 w-5" />
                  </div>
                  <StatusBadge variant="green" dot>
                    Saved Report
                  </StatusBadge>
                </div>
                <div>
                  <p className="font-mono text-[11px] text-[#2563EB] font-medium truncate">
                    {session.id}
                  </p>
                  <h3 className="text-base font-semibold text-[#172033] mt-0.5">
                    {session.title}
                  </h3>
                  <p className="text-xs text-[#52607A] mt-1">
                    {session.date} · {session.duration}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                <Link
                  to={`/dashboard/reports/${session.id}`}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold text-[#172033] bg-[#F8FAFC] hover:bg-slate-100 border border-slate-200"
                >
                  Open
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => generateFaceSensePDF(session)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download PDF
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
