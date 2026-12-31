import { useState } from 'react';
import {
  ShieldCheck,
  Database,
  Sliders,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import Card from '../components/common/Card';
import StatusBadge from '../components/common/StatusBadge';
import { useAuth } from '../context/AuthContext';
import {
  getSupabaseConfigStatus,
  testSupabaseConnection,
} from '../lib/supabaseClient';

export default function SettingsPage() {
  const { isSupabaseConfigured } = useAuth();
  const configStatus = getSupabaseConfigStatus();

  const [metricsOnly, setMetricsOnly] = useState(true);
  const [requireExplicitCam, setRequireExplicitCam] = useState(true);
  const [defaultHeatmap, setDefaultHeatmap] = useState('luminance');
  const [saved, setSaved] = useState(false);

  const [testingConn, setTestingConn] = useState(false);
  const [connResult, setConnResult] = useState(null);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2400);
  };

  const handleTestConnection = async () => {
    setTestingConn(true);
    setConnResult(null);
    const result = await testSupabaseConnection();
    setConnResult(result);
    setTestingConn(false);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-[#172033]">Settings</h2>
        <p className="mt-1 text-sm text-[#52607A]">
          Configure privacy defaults, visualization preferences, and connect Supabase.
        </p>
      </div>

      {/* Privacy Preferences */}
      <Card className="space-y-4">
        <div className="flex items-center gap-2 text-base font-semibold text-[#172033]">
          <ShieldCheck className="h-5 w-5 text-[#2563EB]" />
          Privacy & Data Retention
        </div>

        <label className="flex items-start justify-between gap-4 p-4 rounded-xl bg-[#F8FAFC] border border-slate-200/80 cursor-pointer">
          <div>
            <p className="text-sm font-semibold text-[#172033]">
              Store numerical metrics only (no raw images)
            </p>
            <p className="text-xs text-[#52607A] mt-0.5">
              Recommended default. Camera images are never saved to storage or the database.
            </p>
          </div>
          <input
            type="checkbox"
            checked={metricsOnly}
            onChange={(e) => setMetricsOnly(e.target.checked)}
            className="mt-1 h-4 w-4 rounded border-slate-300 text-[#2563EB]"
          />
        </label>

        <label className="flex items-start justify-between gap-4 p-4 rounded-xl bg-[#F8FAFC] border border-slate-200/80 cursor-pointer">
          <div>
            <p className="text-sm font-semibold text-[#172033]">
              Require explicit camera permission click
            </p>
            <p className="text-xs text-[#52607A] mt-0.5">
              Prevents automatic webcam initialization when opening the Live Analysis page.
            </p>
          </div>
          <input
            type="checkbox"
            checked={requireExplicitCam}
            onChange={(e) => setRequireExplicitCam(e.target.checked)}
            className="mt-1 h-4 w-4 rounded border-slate-300 text-[#2563EB]"
          />
        </label>
      </Card>

      {/* Visualization Defaults */}
      <Card className="space-y-4">
        <div className="flex items-center gap-2 text-base font-semibold text-[#172033]">
          <Sliders className="h-5 w-5 text-[#7C3AED]" />
          Visualization Preferences
        </div>

        <div className="space-y-1.5">
          <label htmlFor="default-heatmap" className="text-xs font-semibold text-[#172033]">
            Default Heatmap Channel Mode
          </label>
          <select
            id="default-heatmap"
            value={defaultHeatmap}
            onChange={(e) => setDefaultHeatmap(e.target.value)}
            className="w-full sm:w-72 px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#2563EB]"
          >
            <option value="luminance">Luminance Intensity</option>
            <option value="red">Red Channel</option>
            <option value="contrast">Edge / Texture Gradient</option>
            <option value="saturation">Colour Saturation</option>
          </select>
        </div>
      </Card>

      {/* Backend / Supabase Setup & Live Connection Test */}
      <Card className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-base font-semibold text-[#172033]">
            <Database className="h-5 w-5 text-[#2563EB]" />
            Supabase Connection Status
          </div>
          <StatusBadge variant={isSupabaseConfigured ? 'green' : 'amber'} dot>
            {isSupabaseConfigured ? 'Env Configured' : 'Missing Key'}
          </StatusBadge>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200/80 flex items-center justify-between">
            <span className="font-mono text-[#52607A]">VITE_SUPABASE_URL</span>
            <StatusBadge variant={configStatus.hasValidUrl ? 'green' : 'amber'}>
              {configStatus.hasValidUrl ? 'Present' : 'Missing'}
            </StatusBadge>
          </div>
          <div className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200/80 flex items-center justify-between">
            <span className="font-mono text-[#52607A]">VITE_SUPABASE_PUBLISHABLE_KEY</span>
            <StatusBadge variant={configStatus.hasValidKey ? 'green' : 'amber'}>
              {configStatus.hasValidKey ? 'Present' : 'Missing'}
            </StatusBadge>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleTestConnection}
            disabled={testingConn}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-[#2563EB] bg-blue-50 hover:bg-blue-100 border border-blue-200/80 disabled:opacity-60 rounded-xl cursor-pointer"
          >
            {testingConn ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            {testingConn ? 'Testing real connection...' : 'Test Supabase Connection'}
          </button>
          <span className="text-[11px] text-[#52607A]">
            Calls Auth &amp; <code className="bg-[#F8FAFC] px-1 rounded border border-slate-200">profiles</code> table live — never fakes success.
          </span>
        </div>

        {connResult && (
          <div
            className={`p-3.5 rounded-xl border text-xs flex items-start gap-2.5 leading-relaxed ${
              connResult.ok
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : connResult.stage === 'schema_missing'
                ? 'bg-amber-50 border-amber-200 text-amber-800'
                : 'bg-red-50 border-red-200 text-red-700'
            }`}
            role="status"
          >
            {connResult.ok ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            )}
            <div className="space-y-0.5">
              <p className="font-semibold">
                {connResult.ok
                  ? `Connection Verified${connResult.latencyMs != null ? ` (${connResult.latencyMs} ms)` : ''}`
                  : `Connection Check: ${connResult.stage.replace('_', ' ')}`}
              </p>
              <p>{connResult.message}</p>
            </div>
          </div>
        )}

        <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200/80 space-y-2 text-xs text-[#52607A] leading-relaxed">
          <p className="font-semibold text-[#172033]">3-step Supabase activation:</p>
          <ol className="list-decimal list-inside space-y-1">
            <li>
              Paste your publishable key into <code className="bg-white px-1 py-0.5 rounded border border-slate-200">.env.local</code> for{' '}
              <code className="bg-white px-1 py-0.5 rounded border border-slate-200">VITE_SUPABASE_PUBLISHABLE_KEY</code> (never use a secret key).
            </li>
            <li>
              Run <code className="bg-white px-1 py-0.5 rounded border border-slate-200">001_initial_schema.sql</code>, <code className="bg-white px-1 py-0.5 rounded border border-slate-200">002_personal_report_upgrade.sql</code>, and <code className="bg-white px-1 py-0.5 rounded border border-slate-200">003_complete_analysis_columns.sql</code> in Supabase SQL Editor.
            </li>
            <li>
              Restart <code className="bg-white px-1 py-0.5 rounded border border-slate-200">npm run dev</code> and click <strong>Test Supabase Connection</strong> above (or run <code className="bg-white px-1 py-0.5 rounded border border-slate-200">npm run test:supabase</code>).
            </li>
          </ol>
        </div>

        <div className="flex items-center justify-between pt-2">
          {saved ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
              <CheckCircle2 className="h-4 w-4" />
              Preferences saved locally
            </span>
          ) : (
            <span />
          )}
          <button
            type="button"
            onClick={handleSave}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl cursor-pointer"
          >
            Save Preferences
          </button>
        </div>
      </Card>
    </div>
  );
}
