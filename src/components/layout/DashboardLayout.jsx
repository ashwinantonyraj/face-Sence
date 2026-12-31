import { useState } from 'react';
import { NavLink, Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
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
  ArrowLeft,
  ShieldCheck,
  LogOut,
} from 'lucide-react';
import Logo from '../common/Logo';
import StatusBadge from '../common/StatusBadge';
import { useAuth } from '../../context/AuthContext';

const SIDEBAR_ITEMS = [
  { label: 'Overview', to: '/dashboard', icon: LayoutDashboard, end: true },
  { label: 'Full Photo Analysis', to: '/dashboard/studio', icon: Sparkles },
  { label: 'Live Analysis', to: '/dashboard/live', icon: Camera },
  { label: 'Facial Heatmap', to: '/dashboard/heatmap', icon: Flame },
  { label: 'Geometry Analysis', to: '/dashboard/geometry', icon: Ruler },
  { label: 'Expression Analysis', to: '/dashboard/expressions', icon: Smile },
  { label: 'Analysis History', to: '/dashboard/history', icon: History },
  { label: 'Reports', to: '/dashboard/reports', icon: FileText },
  { label: 'Profile', to: '/dashboard/profile', icon: User },
  { label: 'Settings', to: '/dashboard/settings', icon: Settings },
];

const PAGE_TITLES = {
  '/dashboard': 'Dashboard Overview',
  '/dashboard/studio': 'FaceSense AI · Single-Photo Analysis',
  '/dashboard/live': 'Live Facial Analysis',
  '/dashboard/heatmap': 'Facial Heatmap Analysis',
  '/dashboard/geometry': 'Facial Geometry Analysis',
  '/dashboard/expressions': 'Expression & Movement Analysis',
  '/dashboard/history': 'Analysis History',
  '/dashboard/reports': 'Reports & Exports',
  '/dashboard/profile': 'User Profile',
  '/dashboard/settings': 'Settings',
};

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { isSupabaseConfigured, user, profile, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut();
    navigate('/login', { replace: true });
  };

  const displayName =
    profile?.full_name || user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User';
  const displayEmail = profile?.email || user?.email || '';
  const initials = displayName.slice(0, 2).toUpperCase();

  const currentTitle =
    PAGE_TITLES[location.pathname] ||
    (location.pathname.startsWith('/dashboard/reports/')
      ? 'Detailed Analysis Report'
      : 'FaceSense Dashboard');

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
          Workspace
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
          Account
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

      {/* Bottom user info, privacy & logout card */}
      <div className="p-3 border-t border-slate-200/80 space-y-2.5">
        <div className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200/80 space-y-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-8 w-8 rounded-full bg-blue-100 text-[#2563EB] flex items-center justify-center text-xs font-bold shrink-0">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-[#172033] truncate">{displayName}</p>
              <p className="text-[11px] text-[#52607A] truncate">{displayEmail}</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-[#52607A]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#2563EB] shrink-0" />
            <span>No face photos saved by default</span>
          </div>
          <StatusBadge variant={isSupabaseConfigured ? 'green' : 'amber'} dot className="w-full justify-center">
            {isSupabaseConfigured ? 'Supabase Active' : 'Env Missing'}
          </StatusBadge>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 text-xs font-semibold text-red-600 bg-white hover:bg-red-50 border border-slate-200 hover:border-red-200 rounded-lg cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Log Out
          </button>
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
        {/* Top bar */}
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
            <Link
              to="/"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-[#52607A] hover:text-[#172033] px-3 py-1.5 rounded-lg hover:bg-slate-100"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Landing Page
            </Link>
            <Link
              to="/dashboard/studio"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl shadow-xs whitespace-nowrap"
            >
              <Sparkles className="h-4 w-4" />
              <span className="hidden sm:inline">Full Photo Analysis</span>
              <span className="sm:hidden">Analyze</span>
            </Link>
            <Link
              to="/dashboard/profile"
              className="h-9 w-9 rounded-full bg-blue-50 border border-blue-200 text-[#2563EB] flex items-center justify-center text-xs font-bold shrink-0"
              title={user ? user.email : 'Preview Guest Profile'}
            >
              {user?.email ? user.email.slice(0, 2).toUpperCase() : 'FS'}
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
