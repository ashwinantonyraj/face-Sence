import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/auth/ProtectedRoute';
import DashboardLayout from './components/layout/DashboardLayout';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import DashboardOverview from './pages/DashboardOverview';
import SinglePhotoStudioPage from './pages/SinglePhotoStudioPage';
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
      {/* Public pages */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />

      {/* Protected dashboard routes — unauthenticated users redirect to /login */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<DashboardOverview />} />
        <Route path="studio" element={<SinglePhotoStudioPage />} />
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

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
