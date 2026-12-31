import { Link } from 'react-router-dom';
import Logo from '../common/Logo';

export default function Footer() {
  return (
    <footer className="bg-[#F8FAFC] border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 space-y-3">
            <Logo to="/" showTagline />
            <p className="text-sm text-[#52607A] max-w-md leading-relaxed">
              A privacy-first web platform for real-time facial landmark visualization,
              geometric proportion tracking, and image pixel intensity heatmaps.
            </p>
            <p className="text-xs text-[#52607A]">
              Note: FaceSense measures visual image geometry and pixel intensity only — not
              temperature, emotions, personality, or medical conditions.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#172033] mb-3">
              Platform
            </h4>
            <ul className="space-y-2 text-sm text-[#52607A]">
              <li><Link to="/dashboard" className="hover:text-[#2563EB]">Dashboard Overview</Link></li>
              <li><Link to="/dashboard/live" className="hover:text-[#2563EB]">Live Analysis</Link></li>
              <li><Link to="/dashboard/heatmap" className="hover:text-[#2563EB]">Facial Heatmap</Link></li>
              <li><Link to="/dashboard/geometry" className="hover:text-[#2563EB]">Geometry Analysis</Link></li>
              <li><Link to="/dashboard/expressions" className="hover:text-[#2563EB]">Expression Analysis</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#172033] mb-3">
              Account
            </h4>
            <ul className="space-y-2 text-sm text-[#52607A]">
              <li><Link to="/login" className="hover:text-[#2563EB]">Sign In</Link></li>
              <li><Link to="/register" className="hover:text-[#2563EB]">Create Account</Link></li>
              <li><Link to="/dashboard/history" className="hover:text-[#2563EB]">Analysis History</Link></li>
              <li><Link to="/dashboard/reports" className="hover:text-[#2563EB]">PDF Reports</Link></li>
              <li><Link to="/dashboard/settings" className="hover:text-[#2563EB]">Settings</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#52607A]">
          <p>© {new Date().getFullYear()} FaceSense. Built for transparent computer-vision workflows.</p>
          <p>Phase 1 Frontend Preview · Light Theme Design System</p>
        </div>
      </div>
    </footer>
  );
}
