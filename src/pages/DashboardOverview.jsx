import { Link } from 'react-router-dom';
import {
  Sparkles,
  Activity,
  ScanFace,
  FileText,
  Flame,
  ArrowRight,
  Clock,
  Database,
  CheckCircle2,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import Card from '../components/common/Card';
import StatCard from '../components/common/StatCard';
import StatusBadge from '../components/common/StatusBadge';
import EmptyState from '../components/common/EmptyState';
import { useAuth } from '../context/AuthContext';
import { useAnalysis } from '../context/AnalysisContext';

export default function DashboardOverview() {
  const { user, profile } = useAuth();
  const {
    savedSessions,
    activityLogs,
    sessionsLoading,
    sessionsError,
    realtimeActive,
  } = useAnalysis();

  const displayName =
    profile?.full_name || user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User';

  const completedCount = savedSessions.filter((s) => s.status === 'completed').length;
  const detectedCount = savedSessions.filter((s) => s.faceDetected).length;
  const latestSession = savedSessions[0] || null;

  return (
    <div className="space-y-6">
      {/* Welcome header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[#172033]">
            Welcome back, {displayName}
          </h2>
          <p className="mt-1 text-sm text-[#52607A]">
            {profile?.email || user?.email} · Real-time data loaded directly from Supabase.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/dashboard/heatmap"
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#172033] bg-white hover:bg-[#F8FAFC] border border-slate-200 rounded-xl shadow-2xs"
          >
            <Flame className="h-4 w-4 text-[#7C3AED]" />
            Pixel Heatmap
          </Link>
          <Link
            to="/dashboard/studio"
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl shadow-xs"
          >
            <Sparkles className="h-4 w-4" />
            New Full Analysis
          </Link>
        </div>
      </div>

      {sessionsError && (
        <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>Database error: {sessionsError}</span>
        </div>
      )}

      {/* KPI Row — 100% Real Supabase Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Completed Analyses"
          value={sessionsLoading ? '…' : completedCount}
          subtext="From public.analysis_sessions"
          icon={Database}
          accent="emerald"
          badge={{ label: 'Supabase', variant: 'green' }}
        />
        <StatCard
          label="Faces Detected"
          value={sessionsLoading ? '…' : detectedCount}
          subtext="Sessions with landmarks recorded"
          icon={ScanFace}
          accent="blue"
          badge={{ label: 'Verified', variant: 'blue' }}
        />
        <StatCard
          label="Latest Face Shape"
          value={latestSession?.reportPayload?.faceShape?.shape || '—'}
          subtext={
            latestSession?.reportPayload?.colourAnalysis?.undertone ||
            'Run a full photo analysis'
          }
          icon={Activity}
          accent="violet"
        />
        <StatCard
          label="Saved Reports"
          value={sessionsLoading ? '…' : savedSessions.length}
          subtext="Ready for PDF export"
          icon={FileText}
          accent="amber"
        />
      </div>

      {/* Latest Result Summary + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-[#172033]">Latest Analysis Result</h3>
            {latestSession && (
              <Link
                to={`/dashboard/reports/${latestSession.id}`}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline"
              >
                Open Full Report
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>

          {sessionsLoading ? (
            <div className="py-10 flex items-center justify-center gap-2 text-sm text-[#52607A]">
              <Loader2 className="h-4 w-4 animate-spin text-[#2563EB]" />
              Loading your latest result...
            </div>
          ) : latestSession ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div>
                  <p className="text-sm font-semibold text-[#172033]">{latestSession.title}</p>
                  <p className="text-xs text-[#52607A]">{latestSession.date}</p>
                </div>
                <StatusBadge variant="green" dot>
                  {latestSession.status}
                </StatusBadge>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-100">
                  <p className="text-[#52607A]">Landmarks</p>
                  <p className="mt-0.5 font-bold text-[#172033]">
                    {latestSession.landmarkCount || 0}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-100">
                  <p className="text-[#52607A]">Width / Height</p>
                  <p className="mt-0.5 font-bold text-[#172033]">
                    {latestSession.geometry?.widthToHeightRatio ?? '—'}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-100">
                  <p className="text-[#52607A]">Symmetry</p>
                  <p className="mt-0.5 font-bold text-[#172033]">
                    {latestSession.geometry?.symmetryPct != null
                      ? `${latestSession.geometry.symmetryPct}%`
                      : '—'}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <EmptyState
              icon={Sparkles}
              title="No analyses yet"
              description="Upload or capture one photo in Full Photo Analysis to generate your first personalised report."
              action={
                <Link
                  to="/dashboard/studio"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl"
                >
                  Start First Analysis
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              }
            />
          )}
        </Card>

        <Card className="lg:col-span-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-[#172033]">Recent Activity</h3>
            <StatusBadge variant={realtimeActive ? 'green' : 'slate'} dot>
              {realtimeActive ? 'Realtime Live' : 'Offline'}
            </StatusBadge>
          </div>

          {sessionsLoading ? (
            <div className="py-10 flex items-center justify-center gap-2 text-sm text-[#52607A]">
              <Loader2 className="h-4 w-4 animate-spin text-[#2563EB]" />
              Loading activity...
            </div>
          ) : activityLogs.length === 0 ? (
            <p className="text-xs text-[#52607A] py-6 text-center">
              No activity logged yet. Your saved sessions will appear here automatically.
            </p>
          ) : (
            <div className="space-y-2.5 flex-1">
              {activityLogs.slice(0, 5).map((item) => (
                <div
                  key={item.id}
                  className="flex items-start gap-3 p-3 rounded-xl bg-[#F8FAFC] border border-slate-100"
                >
                  <CheckCircle2 className="h-4 w-4 text-[#2563EB] shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#172033] leading-snug">
                      {item.action}
                    </p>
                    <p className="text-[11px] text-[#52607A] mt-1 inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {item.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Recent Sessions Table */}
      <Card padding="p-0" className="overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200/80 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-[#172033]">Recent Analysis Sessions</h3>
            <p className="text-xs text-[#52607A] mt-0.5">
              Only records belonging to your authenticated account are returned.
            </p>
          </div>
          <Link
            to="/dashboard/history"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline"
          >
            View all history
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {savedSessions.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#52607A]">
            No saved sessions in Supabase yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F8FAFC] border-b border-slate-200/80">
                <tr>
                  <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wider text-[#52607A]">
                    Session Name
                  </th>
                  <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wider text-[#52607A]">
                    Date
                  </th>
                  <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wider text-[#52607A]">
                    Duration
                  </th>
                  <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wider text-[#52607A]">
                    Status
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-semibold uppercase tracking-wider text-[#52607A]">
                    Report
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {savedSessions.slice(0, 5).map((session) => (
                  <tr key={session.id} className="hover:bg-[#F8FAFC]/80">
                    <td className="px-6 py-3.5 font-medium text-[#172033] whitespace-nowrap">
                      {session.title}
                    </td>
                    <td className="px-6 py-3.5 text-xs text-[#52607A] whitespace-nowrap">
                      {session.date}
                    </td>
                    <td className="px-6 py-3.5 text-xs text-[#52607A] whitespace-nowrap">
                      {session.duration}
                    </td>
                    <td className="px-6 py-3.5 whitespace-nowrap">
                      <StatusBadge variant="green" dot>
                        {session.status}
                      </StatusBadge>
                    </td>
                    <td className="px-6 py-3.5 text-right whitespace-nowrap">
                      <Link
                        to={`/dashboard/reports/${session.id}`}
                        className="text-xs font-semibold text-[#2563EB] hover:underline"
                      >
                        Open Report
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
