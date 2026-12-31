import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Download, ShieldCheck } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import Card from '../components/common/Card';
import Logo from '../components/common/Logo';
import StatusBadge from '../components/common/StatusBadge';
import SampleDataBanner from '../components/common/SampleDataBanner';
import EmptyState from '../components/common/EmptyState';
import PersonalReportView from '../components/report/PersonalReportView';
import { useAnalysis } from '../context/AnalysisContext';
import { generateFaceSensePDF } from '../services/pdfReportService';

export default function ReportDetailPage() {
  const { id } = useParams();
  const { savedSessions } = useAnalysis();
  const report = savedSessions.find((s) => s.id === id) || null;

  if (!report) {
    return (
      <EmptyState
        title="Report Not Found"
        description={`No report matched session ID "${id}".`}
        action={
          <Link
            to="/dashboard/reports"
            className="px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] rounded-xl"
          >
            Back to Reports
          </Link>
        }
      />
    );
  }

  // Render full 12-section Personal Beauty, Fashion & Skin Appearance Report
  if (report.reportPayload) {
    return (
      <div className="space-y-4">
        <Link
          to="/dashboard/history"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#52607A] hover:text-[#172033]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Analysis History
        </Link>
        <PersonalReportView report={report} />
      </div>
    );
  }

  const g = report.geometry || {};
  const h = report.heatmap || {};

  const chartData = [
    { name: 'Mean Intensity', value: h.meanIntensity ?? 0 },
    { name: 'Std Deviation', value: h.stdDeviation ?? 0 },
    { name: 'Texture Gradient', value: h.textureGradient ?? 0 },
    { name: 'Symmetry %', value: g.symmetryPct ?? 0 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <Link
          to="/dashboard/history"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#52607A] hover:text-[#172033]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Analysis History
        </Link>

        <button
          type="button"
          onClick={() => generateFaceSensePDF(report)}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl shadow-xs cursor-pointer"
        >
          <Download className="h-4 w-4" />
          Export PDF Report
        </button>
      </div>

      {report.isSample && (
        <SampleDataBanner
          title="Sample Preview Report"
          message="This layout demonstrates a complete FaceSense report with sample values."
        />
      )}

      {/* Printable Report Sheet */}
      <Card className="p-6 sm:p-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
          <Logo to={null} showTagline />
          <div className="sm:text-right space-y-1">
            <StatusBadge
              variant={
                report.isSample
                  ? 'violet'
                  : report.storageMode === 'supabase'
                  ? 'green'
                  : 'blue'
              }
            >
              {report.isSample
                ? 'SAMPLE PREVIEW DATA'
                : report.storageMode === 'supabase'
                ? 'USER SESSION (SUPABASE)'
                : 'USER SESSION (LOCAL)'}
            </StatusBadge>
            <p className="font-mono text-xs text-[#52607A]">{report.id}</p>
            <p className="text-xs text-[#52607A]">{report.date}</p>
          </div>
        </div>

        {/* Summary grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200/80 space-y-2 text-xs">
            <h3 className="font-semibold text-[#172033] text-sm">Session Details</h3>
            <div className="flex justify-between gap-2"><span className="text-[#52607A]">Title</span><span className="font-medium text-[#172033] text-right">{report.title}</span></div>
            <div className="flex justify-between gap-2"><span className="text-[#52607A]">Duration</span><span className="font-medium text-[#172033]">{report.duration}</span></div>
            <div className="flex justify-between gap-2"><span className="text-[#52607A]">Source</span><span className="font-medium text-[#172033]">{report.source}</span></div>
            <div className="flex justify-between gap-2"><span className="text-[#52607A]">Face Detected</span><span className="font-medium text-[#172033]">{report.faceDetected ? 'Yes' : 'No'}</span></div>
            <div className="flex justify-between gap-2"><span className="text-[#52607A]">Landmarks</span><span className="font-medium text-[#172033]">{report.landmarkCount ?? 0}</span></div>
          </div>

          <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200/80 space-y-2 text-xs">
            <h3 className="font-semibold text-[#172033] text-sm">Facial Geometry</h3>
            <div className="flex justify-between gap-2"><span className="text-[#52607A]">Width / Height Ratio</span><span className="font-medium text-[#172033]">{g.widthToHeightRatio ?? '—'}</span></div>
            <div className="flex justify-between gap-2"><span className="text-[#52607A]">Horizontal Comparison</span><span className="font-medium text-[#172033]">{g.symmetryPct != null ? `${g.symmetryPct}%` : '—'}</span></div>
            <div className="flex justify-between gap-2"><span className="text-[#52607A]">Inter-Ocular Ratio</span><span className="font-medium text-[#172033]">{g.interOcularRatio ?? '—'}</span></div>
            <div className="flex justify-between gap-2"><span className="text-[#52607A]">Jawline Taper Ratio</span><span className="font-medium text-[#172033]">{g.jawlineRatio ?? '—'}</span></div>
          </div>

          <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200/80 space-y-2 text-xs">
            <h3 className="font-semibold text-[#172033] text-sm">Image Colour Statistics</h3>
            <div className="flex justify-between gap-2"><span className="text-[#52607A]">Mean Pixel Intensity</span><span className="font-medium text-[#172033]">{h.meanIntensity ?? '—'}</span></div>
            <div className="flex justify-between gap-2"><span className="text-[#52607A]">Std. Deviation</span><span className="font-medium text-[#172033]">{h.stdDeviation ?? '—'}</span></div>
            <div className="flex justify-between gap-2"><span className="text-[#52607A]">RGB Balance</span><span className="font-medium text-[#172033]">{h.rgbBalance ?? '—'}</span></div>
            <div className="flex justify-between gap-2"><span className="text-[#52607A]">Texture Gradient</span><span className="font-medium text-[#172033]">{h.textureGradient ?? '—'}</span></div>
          </div>
        </div>

        {/* Chart */}
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-[#172033]">Summary Metrics Visualization</h3>
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: '#52607A', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#52607A', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #E2E8F0',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="value" fill="#2563EB" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Privacy disclaimer */}
        <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 flex items-start gap-3">
          <ShieldCheck className="h-5 w-5 text-[#2563EB] shrink-0 mt-0.5" />
          <div className="text-xs text-[#52607A] leading-relaxed">
            <p className="font-semibold text-[#172033] mb-1">Privacy & Measurement Disclaimer</p>
            FaceSense does not save camera images by default; only user-authorized numerical data
            is persisted. Heatmap colours represent measured image pixel intensity rather than body
            temperature or medical findings. Expression metrics describe facial movement only and
            do not identify emotions, personality, or mental states.
          </div>
        </div>
      </Card>
    </div>
  );
}
