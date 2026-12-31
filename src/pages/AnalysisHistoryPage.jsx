import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  ChevronLeft,
  ChevronRight,
  FileText,
  Filter,
  Trash2,
  GitCompareArrows,
  X,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import Card from '../components/common/Card';
import StatusBadge from '../components/common/StatusBadge';
import EmptyState from '../components/common/EmptyState';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { useAnalysis } from '../context/AnalysisContext';

const PAGE_SIZE = 6;

export default function AnalysisHistoryPage() {
  const { savedSessions, sessionsLoading, sessionsError, deleteSession } = useAnalysis();

  const [query, setQuery] = useState('');
  const [detectionFilter, setDetectionFilter] = useState('all');
  const [sourceFilter, setSourceFilter] = useState('all');
  const [page, setPage] = useState(1);

  const [compareIds, setCompareIds] = useState([]);
  const [showCompare, setShowCompare] = useState(false);

  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [notice, setNotice] = useState(null);

  const toggleCompare = (id) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    const { error } = await deleteSession(pendingDelete);
    setDeleting(false);
    setPendingDelete(null);

    if (error) {
      setNotice({ type: 'error', text: error });
    } else {
      setCompareIds((prev) => prev.filter((id) => id !== pendingDelete.id));
      setNotice({ type: 'success', text: `Deleted session "${pendingDelete.title}".` });
    }
    setTimeout(() => setNotice(null), 3200);
  };

  const filtered = useMemo(() => {
    return savedSessions.filter((session) => {
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        session.id.toLowerCase().includes(q) ||
        session.title.toLowerCase().includes(q);
      const matchesDetection =
        detectionFilter === 'all' ||
        (detectionFilter === 'detected' && session.faceDetected) ||
        (detectionFilter === 'none' && !session.faceDetected);
      const matchesSource =
        sourceFilter === 'all' ||
        (sourceFilter === 'webcam' && session.source.toLowerCase().includes('webcam')) ||
        (sourceFilter === 'upload' && session.source.toLowerCase().includes('upload'));
      return matchesQuery && matchesDetection && matchesSource;
    });
  }, [savedSessions, query, detectionFilter, sourceFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[#172033]">
            Analysis History
          </h2>
          <p className="mt-1 text-sm text-[#52607A]">
            Your private analysis sessions stored in Supabase PostgreSQL (RLS enforced).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {compareIds.length === 2 && (
            <button
              type="button"
              onClick={() => setShowCompare(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#7C3AED] hover:bg-violet-700 text-xs font-semibold text-white cursor-pointer"
            >
              <GitCompareArrows className="h-3.5 w-3.5" />
              Compare Selected (2)
            </button>
          )}
          <Link
            to="/dashboard/studio"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-xs font-semibold text-white"
          >
            <Sparkles className="h-3.5 w-3.5" />
            New Analysis
          </Link>
        </div>
      </div>

      {notice && (
        <div
          className={`flex items-center gap-2 p-3 rounded-xl border text-xs font-medium ${
            notice.type === 'error'
              ? 'bg-red-50 border-red-200 text-red-700'
              : 'bg-emerald-50 border-emerald-200 text-emerald-800'
          }`}
        >
          {notice.type === 'error' ? (
            <AlertCircle className="h-4 w-4 shrink-0" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          )}
          <span>{notice.text}</span>
        </div>
      )}

      {sessionsError && (
        <div className="flex items-start gap-2.5 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>Database error: {sessionsError}</span>
        </div>
      )}

      {/* Search & Filter */}
      <Card padding="p-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-6 relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search by session name or ID..."
              className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl text-[#172033] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#2563EB]"
            />
          </div>

          <div className="md:col-span-3 relative">
            <Filter className="h-3.5 w-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={detectionFilter}
              onChange={(e) => {
                setDetectionFilter(e.target.value);
                setPage(1);
              }}
              className="w-full pl-9 pr-3 py-2.5 text-sm bg-white border border-slate-200 rounded-xl text-[#172033]"
              aria-label="Filter by detection result"
            >
              <option value="all">All Detection States</option>
              <option value="detected">Face Detected</option>
              <option value="none">No Face Detected</option>
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={sourceFilter}
              onChange={(e) => {
                setSourceFilter(e.target.value);
                setPage(1);
              }}
              className="w-full px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-xl text-[#172033]"
              aria-label="Filter by source"
            >
              <option value="all">All Sources</option>
              <option value="webcam">Webcam</option>
              <option value="upload">Image Upload</option>
            </select>
          </div>
        </div>
      </Card>

      {sessionsLoading ? (
        <Card className="py-12 flex items-center justify-center gap-2 text-sm text-[#52607A]">
          <Loader2 className="h-5 w-5 animate-spin text-[#2563EB]" />
          Loading analysis history from Supabase...
        </Card>
      ) : paginated.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title={savedSessions.length === 0 ? 'No analysis history yet' : 'No matching sessions'}
          description={
            savedSessions.length === 0
              ? 'Run your first single-photo analysis to store a personalised report in your private Supabase history.'
              : 'Try adjusting your search or filter selections.'
          }
          action={
            savedSessions.length === 0 ? (
              <Link
                to="/dashboard/studio"
                className="px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl"
              >
                Start Full Analysis
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setDetectionFilter('all');
                  setSourceFilter('all');
                  setPage(1);
                }}
                className="px-4 py-2 text-xs font-semibold text-[#2563EB] bg-blue-50 hover:bg-blue-100 rounded-xl cursor-pointer"
              >
                Reset Filters
              </button>
            )
          }
        />
      ) : (
        <Card padding="p-0" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F8FAFC] border-b border-slate-200/80">
                <tr>
                  <th className="px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#52607A] w-10">
                    Cmp
                  </th>
                  <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#52607A]">
                    Session
                  </th>
                  <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#52607A]">
                    Date
                  </th>
                  <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#52607A]">
                    Categories
                  </th>
                  <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#52607A]">
                    Geometry
                  </th>
                  <th className="px-5 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-[#52607A]">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginated.map((s) => (
                  <tr key={s.id} className="hover:bg-[#F8FAFC]/80">
                    <td className="px-4 py-4">
                      <input
                        type="checkbox"
                        checked={compareIds.includes(s.id)}
                        onChange={() => toggleCompare(s.id)}
                        aria-label={`Select ${s.title} to compare`}
                        className="rounded border-slate-300 text-[#2563EB] cursor-pointer"
                      />
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      <p className="text-sm font-medium text-[#172033]">{s.title}</p>
                      <p className="text-[11px] font-mono text-[#52607A]">{s.id}</p>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap text-xs text-[#52607A]">
                      <p className="font-medium text-[#172033]">{s.date}</p>
                      <p>Duration: {s.duration}</p>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      <div className="flex flex-wrap gap-1">
                        {s.faceDetected && <StatusBadge variant="blue">Geometry</StatusBadge>}
                        {s.reportPayload?.skinAnalysis?.available && (
                          <StatusBadge variant="violet">Skin</StatusBadge>
                        )}
                        {s.reportPayload?.colourAnalysis?.available && (
                          <StatusBadge variant="green">Colour</StatusBadge>
                        )}
                        {!s.faceDetected && !s.reportPayload && (
                          <StatusBadge variant="slate">Stats</StatusBadge>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap text-xs text-[#52607A]">
                      {s.geometry?.widthToHeightRatio ? (
                        <div>
                          <p className="font-medium text-[#172033]">
                            W/H: {s.geometry.widthToHeightRatio}
                          </p>
                          <p>Sym: {s.geometry.symmetryPct}%</p>
                        </div>
                      ) : (
                        <span className="italic">—</span>
                      )}
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          to={`/dashboard/reports/${s.id}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#2563EB] bg-blue-50 hover:bg-blue-100 border border-blue-200/70"
                        >
                          <FileText className="h-3.5 w-3.5" />
                          View Report
                        </Link>
                        <button
                          type="button"
                          onClick={() => setPendingDelete(s)}
                          className="p-1.5 rounded-lg text-[#52607A] hover:text-red-600 hover:bg-red-50 border border-transparent hover:border-red-200 cursor-pointer"
                          title="Delete session"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="px-5 py-3.5 bg-[#F8FAFC] border-t border-slate-200/80 flex items-center justify-between text-xs text-[#52607A]">
            <span>
              Showing {(safePage - 1) * PAGE_SIZE + 1}–
              {Math.min(safePage * PAGE_SIZE, filtered.length)} of {filtered.length} session(s)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-[#172033] disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Prev
              </button>
              <span className="font-medium text-[#172033]">
                {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-[#172033] disabled:opacity-40 cursor-pointer"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </Card>
      )}

      {/* Delete Confirmation Modal (No browser alert/confirm) */}
      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete analysis session?"
        message={`This permanently removes "${pendingDelete?.title || ''}" and its associated numerical results from Supabase. This action cannot be undone.`}
        confirmLabel="Delete Session"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDelete(null)}
      />

      {/* Side-by-side Session Comparison Modal */}
      {showCompare && compareIds.length === 2 && (() => {
        const left = savedSessions.find((s) => s.id === compareIds[0]);
        const right = savedSessions.find((s) => s.id === compareIds[1]);
        if (!left || !right) return null;
        const rows = [
          { label: 'Date', a: left.date, b: right.date },
          { label: 'Landmarks', a: left.landmarkCount ?? '—', b: right.landmarkCount ?? '—' },
          { label: 'Est. Face Shape', a: left.reportPayload?.faceShape?.shape || '—', b: right.reportPayload?.faceShape?.shape || '—' },
          { label: 'Tentative Undertone', a: left.reportPayload?.colourAnalysis?.undertone || '—', b: right.reportPayload?.colourAnalysis?.undertone || '—' },
          { label: 'Width / Height Ratio', a: left.geometry?.widthToHeightRatio ?? '—', b: right.geometry?.widthToHeightRatio ?? '—' },
          { label: 'Symmetry %', a: left.geometry?.symmetryPct != null ? `${left.geometry.symmetryPct}%` : '—', b: right.geometry?.symmetryPct != null ? `${right.geometry.symmetryPct}%` : '—' },
          { label: 'Mean Intensity', a: left.heatmap?.meanIntensity ?? '—', b: right.heatmap?.meanIntensity ?? '—' },
          { label: 'Texture Gradient', a: left.heatmap?.textureGradient ?? '—', b: right.heatmap?.textureGradient ?? '—' },
        ];
        return (
          <div className="fixed inset-0 z-50 bg-slate-900/30 backdrop-blur-[1px] flex items-center justify-center p-4">
            <Card className="w-full max-w-3xl max-h-[85vh] overflow-y-auto space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-base font-semibold text-[#172033]">
                  Side-by-Side Session Comparison
                </h3>
                <button
                  type="button"
                  onClick={() => setShowCompare(false)}
                  className="p-1.5 rounded-lg text-[#52607A] hover:bg-slate-100 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F8FAFC] border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-2.5 text-[#52607A]">Metric</th>
                      <th className="px-4 py-2.5 text-[#2563EB] font-semibold">{left.title}</th>
                      <th className="px-4 py-2.5 text-[#7C3AED] font-semibold">{right.title}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {rows.map((r) => (
                      <tr key={r.label}>
                        <td className="px-4 py-2.5 font-medium text-[#52607A]">{r.label}</td>
                        <td className="px-4 py-2.5 font-semibold text-[#172033]">{r.a}</td>
                        <td className="px-4 py-2.5 font-semibold text-[#172033]">{r.b}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        );
      })()}
    </div>
  );
}
