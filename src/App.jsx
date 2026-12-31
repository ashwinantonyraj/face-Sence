import { Routes, Route, Navigate } from 'react-router-dom';
import DashboardLayout from './components/layout/DashboardLayout';

import SinglePhotoStudioPage from './pages/SinglePhotoStudioPage';
import DashboardOverview from './pages/DashboardOverview';
import LiveAnalysisPage from './pages/LiveAnalysisPage';
import HeatmapAnalysisPage from './pages/HeatmapAnalysisPage';
import GeometryAnalysisPage from './pages/GeometryAnalysisPage';
import ExpressionAnalysisPage from './pages/ExpressionAnalysisPage';
import AnalysisHistoryPage from './pages/AnalysisHistoryPage';
import ReportsPage from './pages/ReportsPage';
import ReportDetailPage from './pages/ReportDetailPage';
import ProfilePage from './pages/ProfilePage';
import SettingsPage from './pages/SettingsPage';

export default function App() {
  return (
    <Routes>
      {/* Root URL "/" opens straight into Camera / Photo Analysis — zero login required */}
      <Route path="/" element={<DashboardLayout />}>
        <Route index element={<SinglePhotoStudioPage />} />
        <Route path="studio" element={<SinglePhotoStudioPage />} />
        <Route path="overview" element={<DashboardOverview />} />
        <Route path="live" element={<LiveAnalysisPage />} />
        <Route path="heatmap" element={<HeatmapAnalysisPage />} />
        <Route path="geometry" element={<GeometryAnalysisPage />} />
        <Route path="expressions" element={<ExpressionAnalysisPage />} />
        <Route path="history" element={<AnalysisHistoryPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="reports/:id" element={<ReportDetailPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>

      {/* Keep /dashboard/* aliases working identically */}
      <Route path="/dashboard" element={<DashboardLayout />}>
        <Route index element={<SinglePhotoStudioPage />} />
        <Route path="studio" element={<SinglePhotoStudioPage />} />
        <Route path="overview" element={<DashboardOverview />} />
        <Route path="live" element={<LiveAnalysisPage />} />
        <Route path="heatmap" element={<HeatmapAnalysisPage />} />
        <Route path="geometry" element={<GeometryAnalysisPage />} />
        <Route path="expressions" element={<ExpressionAnalysisPage />} />
        <Route path="history" element={<AnalysisHistoryPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="reports/:id" element={<ReportDetailPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>

      {/* Any unknown URL goes straight to the camera analysis home */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
