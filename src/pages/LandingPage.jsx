import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Camera,
  Flame,
  Ruler,
  Smile,
  FileText,
  ShieldCheck,
  Lock,
  EyeOff,
  CheckCircle2,
  Cpu,
  BarChart3,
  ScanFace,
} from 'lucide-react';
import PublicNavbar from '../components/layout/PublicNavbar';
import Footer from '../components/layout/Footer';
import StatusBadge from '../components/common/StatusBadge';

const FEATURES = [
  {
    icon: Camera,
    title: 'Real-Time Camera Pipeline',
    description:
      'Explicit webcam permission controls with live status indicators, error handling, and Canvas overlay architecture.',
    accent: 'blue',
  },
  {
    icon: Flame,
    title: 'Pixel-Intensity Heatmaps',
    description:
      'True browser-side Canvas RGB and luminance mapping with blue-to-red scales — never misrepresented as temperature.',
    accent: 'violet',
  },
  {
    icon: Ruler,
    title: 'Facial Geometry Mapping',
    description:
      'Structured landmark blueprints covering forehead, cheeks, nose, eyes, lips, chin, jawline, and midline comparison.',
    accent: 'blue',
  },
  {
    icon: Smile,
    title: 'Movement & Blendshapes',
    description:
      'Dedicated view for eye blinking, brow motion, mouth opening, and head rotation using MediaPipe coefficients.',
    accent: 'violet',
  },
  {
    icon: BarChart3,
    title: 'Analytics & History',
    description:
      'Searchable, filterable session logs with pagination and interactive Recharts visualizations.',
    accent: 'blue',
  },
  {
    icon: FileText,
    title: 'Professional PDF Reports',
    description:
      'One-click jsPDF exports containing session metadata, geometry tables, colour stats, and privacy disclaimers.',
    accent: 'violet',
  },
];

const STEPS = [
  {
    num: '01',
    title: 'Grant Explicit Permission',
    description:
      'Your webcam never turns on automatically. Start or stop video access anytime, or upload a local image for heatmap inspection.',
  },
  {
    num: '02',
    title: 'Analyze Locally in Browser',
    description:
      'Facial landmarks, pixel intensity heatmaps, and geometric comparisons are designed to compute client-side on HTML5 Canvas.',
  },
  {
    num: '03',
    title: 'Review Metrics & Export PDF',
    description:
      'Inspect numerical summaries, track session history, and generate clean PDF reports with built-in transparency disclaimers.',
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white text-[#172033] flex flex-col">
      <PublicNavbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative bg-white overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(37,99,235,0.06),_transparent_60%)] pointer-events-none" />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-20 lg:pt-24 lg:pb-24 relative">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-6 space-y-6">
                <StatusBadge variant="blue" dot>
                  Privacy-First Facial Analysis Platform
                </StatusBadge>

                <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-[#172033] leading-[1.12]">
                  Precise, transparent{' '}
                  <span className="text-[#2563EB]">facial analysis</span> in the browser.
                </h1>

                <p className="text-base sm:text-lg text-[#52607A] leading-relaxed max-w-xl">
                  FaceSense pairs MediaPipe landmark geometry, real HTML5 Canvas pixel heatmaps,
                  and structured PDF reporting inside a clean, privacy-focused SaaS workspace.
                </p>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
                  <Link
                    to="/dashboard/studio"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl shadow-sm"
                  >
                    Start Analysis
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to="/dashboard"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-[#172033] bg-white hover:bg-[#F8FAFC] border border-slate-200 rounded-xl"
                  >
                    Explore Dashboard
                  </Link>
                </div>

                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 text-xs font-medium text-[#52607A]">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    No camera images stored by default
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    Explicit permission required
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    Non-medical visual metrics only
                  </span>
                </div>
              </div>

              {/* Clean Product Preview Card */}
              <div className="lg:col-span-6">
                <div className="fs-card p-3 sm:p-4 bg-white shadow-xl shadow-slate-200/60 border border-slate-200">
                  <div className="flex items-center justify-between px-2 pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-slate-200" />
                      <span className="h-2.5 w-2.5 rounded-full bg-slate-200" />
                      <span className="h-2.5 w-2.5 rounded-full bg-slate-200" />
                    </div>
                    <span className="text-[11px] font-medium text-[#52607A]">
                      FaceSense Workspace Preview
                    </span>
                    <StatusBadge variant="violet">UI Preview</StatusBadge>
                  </div>

                  <div className="grid grid-cols-12 gap-3 pt-4">
                    {/* Simulated mini sidebar */}
                    <div className="col-span-4 hidden sm:flex flex-col gap-2 bg-[#F8FAFC] rounded-xl p-3 border border-slate-100">
                      <div className="px-2.5 py-2 rounded-lg bg-blue-50 text-[#2563EB] text-xs font-semibold">
                        Live Analysis
                      </div>
                      {['Heatmap', 'Geometry', 'Expressions', 'History', 'Reports'].map(
                        (item) => (
                          <div
                            key={item}
                            className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#52607A]"
                          >
                            {item}
                          </div>
                        )
                      )}
                    </div>

                    {/* Simulated analysis viewport */}
                    <div className="col-span-12 sm:col-span-8 space-y-3">
                      <div className="rounded-xl bg-[#F8FAFC] border border-slate-200/80 p-4 flex items-center justify-center relative h-48">
                        <div className="relative flex flex-col items-center">
                          <div className="h-28 w-24 rounded-[44%] border-2 border-dashed border-[#2563EB]/70 flex items-center justify-center bg-white relative">
                            <ScanFace className="h-14 w-14 text-[#2563EB]/80" strokeWidth={1.3} />
                            <div className="absolute inset-y-1 left-1/2 w-px border-l border-dashed border-[#7C3AED]" />
                          </div>
                          <span className="mt-2 text-[11px] font-medium text-[#52607A]">
                            478-Landmark Mesh Topology Ready
                          </span>
                        </div>
                        <span className="absolute top-3 right-3 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white border border-slate-200 text-[#52607A]">
                          Canvas Layer
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { label: 'Topology', value: '478 pts' },
                          { label: 'Scale', value: 'RGB / Luma' },
                          { label: 'Export', value: 'PDF Ready' },
                        ].map((metric) => (
                          <div
                            key={metric.label}
                            className="p-2.5 rounded-xl bg-white border border-slate-200/80"
                          >
                            <p className="text-[10px] text-[#52607A] font-medium">{metric.label}</p>
                            <p className="text-xs font-bold text-[#172033] mt-0.5">{metric.value}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section id="features" className="bg-[#F8FAFC] border-y border-slate-200/80 py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-12">
              <StatusBadge variant="violet">Platform Capabilities</StatusBadge>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#172033]">
                Built like a modern computer-vision SaaS
              </h2>
              <p className="mt-3 text-[#52607A] leading-relaxed">
                Every module separates visual rendering from measurement logic, keeps sample data
                clearly labeled, and gives beginners a clean codebase to grow.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {FEATURES.map((feat) => (
                <div
                  key={feat.title}
                  className="fs-card fs-card-hover p-6 space-y-4 bg-white"
                >
                  <div
                    className={`h-11 w-11 rounded-xl flex items-center justify-center ${
                      feat.accent === 'violet'
                        ? 'bg-violet-50 text-[#7C3AED]'
                        : 'bg-blue-50 text-[#2563EB]'
                    }`}
                  >
                    <feat.icon className="h-5 w-5" strokeWidth={1.9} />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-[#172033]">{feat.title}</h3>
                    <p className="mt-2 text-sm text-[#52607A] leading-relaxed">
                      {feat.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="bg-white py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mx-auto text-center mb-14">
              <StatusBadge variant="blue">Workflow</StatusBadge>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#172033]">
                How FaceSense works
              </h2>
              <p className="mt-3 text-[#52607A]">
                Three transparent steps from camera permission to structured PDF output.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {STEPS.map((step) => (
                <div key={step.num} className="fs-card p-6 bg-white relative">
                  <span className="inline-flex items-center justify-center h-9 w-9 rounded-xl bg-blue-50 text-[#2563EB] text-sm font-bold mb-4">
                    {step.num}
                  </span>
                  <h3 className="text-base font-semibold text-[#172033]">{step.title}</h3>
                  <p className="mt-2 text-sm text-[#52607A] leading-relaxed">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Privacy & Security Section */}
        <section id="privacy" className="bg-[#F8FAFC] border-y border-slate-200/80 py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="fs-card p-8 lg:p-10 bg-white">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-6 space-y-4">
                  <StatusBadge variant="green" dot>
                    Privacy & Ethics by Design
                  </StatusBadge>
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#172033]">
                    Transparent metrics. No hidden tracking.
                  </h2>
                  <p className="text-sm sm:text-base text-[#52607A] leading-relaxed">
                    FaceSense is engineered around clear boundaries: we process pixel data locally,
                    never silently capture images, and never claim to read emotions, personality,
                    mental state, or body temperature.
                  </p>
                </div>

                <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    {
                      icon: EyeOff,
                      title: 'No Stored Images',
                      text: 'Camera frames stay in browser memory only. Only numerical values are saved when authorized.',
                    },
                    {
                      icon: Lock,
                      title: 'Row Level Security',
                      text: 'Prepared Supabase schema enforces strict per-user RLS policies on all database tables.',
                    },
                    {
                      icon: ShieldCheck,
                      title: 'No Secret Keys Exposed',
                      text: 'Frontend config strictly uses public VITE_ keys with service secrets excluded.',
                    },
                    {
                      icon: Cpu,
                      title: 'Honest AI Metrics',
                      text: 'Heatmaps measure pixel intensity; blendshapes measure movement — never medical diagnoses.',
                    },
                  ].map((item) => (
                    <div
                      key={item.title}
                      className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200/80 space-y-1.5"
                    >
                      <item.icon className="h-4.5 w-4.5 text-[#2563EB]" />
                      <h4 className="text-sm font-semibold text-[#172033]">{item.title}</h4>
                      <p className="text-xs text-[#52607A] leading-relaxed">{item.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="bg-white py-20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-6">
            <h2 className="text-3xl font-bold tracking-tight text-[#172033]">
              Ready to explore the FaceSense workspace?
            </h2>
            <p className="text-[#52607A] max-w-xl mx-auto">
              Jump straight into the interactive dashboard, test the real browser pixel-intensity
              heatmap, or configure your webcam in Live Analysis.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                to="/dashboard/live"
                className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl shadow-sm"
              >
                Start Analysis
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-[#172033] bg-white hover:bg-[#F8FAFC] border border-slate-200 rounded-xl"
              >
                Create Account
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
