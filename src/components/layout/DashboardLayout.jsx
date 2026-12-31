import { useState } from 'react';
import { NavLink, Link, Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Sparkles,
  Camera,
  Flame,
  Ruler,
  Smile,
  History,
  FileText,
  User,
  Settings,
  Menu,
  X,
  ShieldCheck,
} from 'lucide-react';
import Logo from '../common/Logo';
import StatusBadge from '../common/StatusBadge';

const SIDEBAR_ITEMS = [
  { label: 'Camera & Photo', to: '/', icon: Camera, end: true },
  { label: 'Overview', to: '/overview', icon: LayoutDashboard },
  { label: 'Live Mesh', to: '/live', icon: Sparkles },
  { label: 'Facial Heatmap', to: '/heatmap', icon: Flame },
  { label: 'Geometry Analysis', to: '/geometry', icon: Ruler },
  { label: 'Expression Analysis', to: '/expressions', icon: Smile },
  { label: 'History', to: '/history', icon: History },
  { label: 'Reports', to: '/reports', icon: FileText },
  { label: 'Profile', to: '/profile', icon: User },
  { label: 'Settings', to: '/settings', icon: Settings },
];

const PAGE_TITLES = {
  '/': 'FaceSense AI · Camera & Photo Analysis',
  '/studio': 'FaceSense AI · Camera & Photo Analysis',
  '/dashboard': 'FaceSense AI · Camera & Photo Analysis',
  '/dashboard/studio': 'FaceSense AI · Camera & Photo Analysis',
  '/overview': 'Dashboard Overview',
  '/dashboard/overview': 'Dashboard Overview',
  '/live': 'Live Facial Mesh',
  '/dashboard/live': 'Live Facial Mesh',
  '/heatmap': 'Facial Heatmap Analysis',
  '/dashboard/heatmap': 'Facial Heatmap Analysis',
  '/geometry': 'Facial Geometry Analysis',
  '/dashboard/geometry': 'Facial Geometry Analysis',
  '/expressions': 'Expression & Movement Analysis',
  '/dashboard/expressions': 'Expression & Movement Analysis',
  '/history': 'Analysis History',
  '/dashboard/history': 'Analysis History',
  '/reports': 'Reports & Exports',
  '/dashboard/reports': 'Reports & Exports',
  '/profile': 'Profile',
  '/dashboard/profile': 'Profile',
  '/settings': 'Settings',
  '/dashboard/settings': 'Settings',
};

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const currentTitle =
    PAGE_TITLES[location.pathname] ||
    (location.pathname.includes('/reports/')
      ? 'Detailed Analysis Report'
      : 'FaceSense AI');

  const navContent = (
    <div className="flex flex-col h-full">
      <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200/80">
        <Logo to="/" size="sm" />
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-[#52607A] hover:bg-slate-100"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Dashboard sidebar">
        <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Analysis
        </p>
        {SIDEBAR_ITEMS.slice(0, 8).map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium ${
                isActive
                  ? 'bg-blue-50 text-[#2563EB] shadow-2xs border border-blue-100'
                  : 'text-[#52607A] hover:bg-[#F8FAFC] hover:text-[#172033] border border-transparent'
              }`
            }
          >
            <item.icon className="h-4.5 w-4.5 shrink-0" strokeWidth={1.85} />
            <span className="truncate">{item.label}</span>
          </NavLink>
        ))}

        <p className="px-3 pt-5 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Preferences
        </p>
        {SIDEBAR_ITEMS.slice(8).map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium ${
                isActive
                  ? 'bg-blue-50 text-[#2563EB] shadow-2xs border border-blue-100'
                  : 'text-[#52607A] hover:bg-[#F8FAFC] hover:text-[#172033] border border-transparent'
              }`
            }
          >
            <item.icon className="h-4.5 w-4.5 shrink-0" strokeWidth={1.85} />
            <span className="truncate">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Bottom instant-access camera indicator */}
      <div className="p-3 border-t border-slate-200/80">
        <div className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200/80 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#172033]">
            <ShieldCheck className="h-4 w-4 text-[#2563EB] shrink-0" />
            <span>Instant Access</span>
          </div>
          <p className="text-[11px] text-[#52607A] leading-relaxed">
            Open the camera or upload a photo right away. Photos stay privately in your browser.
          </p>
          <StatusBadge variant="green" dot className="w-full justify-center">
            Camera Ready · No Login
          </StatusBadge>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex">
      {/* Desktop fixed sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:fixed lg:inset-y-0 bg-white border-r border-slate-200/90 z-30">
        {navContent}
      </aside>

      {/* Mobile slide-over sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/20 backdrop-blur-[1px]"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-white border-r border-slate-200 shadow-xl z-10">
            {navContent}
          </aside>
        </div>
      )}

      {/* Main content area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 h-16 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-[#52607A] hover:bg-slate-100"
              aria-label="Open sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-base sm:text-lg font-semibold text-[#172033] truncate">
              {currentTitle}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <StatusBadge variant="green" dot className="hidden sm:inline-flex">
              Camera Ready
            </StatusBadge>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl shadow-xs whitespace-nowrap"
            >
              <Camera className="h-4 w-4" />
              <span className="hidden sm:inline">Open Camera</span>
              <span className="sm:hidden">Camera</span>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
