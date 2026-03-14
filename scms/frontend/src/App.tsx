import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import LoginPage from './pages/Login';
import DashboardPage from './pages/Dashboard';
import SubmitComplaintPage from './pages/SubmitComplaint';
import MyComplaintsPage from './pages/MyComplaints';
import ComplaintDetailPage from './pages/ComplaintDetail';
import AdminComplaintsPage from './pages/admin/AdminComplaints';
import AdminComplaintDetailPage from './pages/admin/AdminComplaintDetail';
import AdminAnalyticsPage from './pages/admin/AdminAnalytics';
import NotFoundPage from './pages/NotFound';

const ProtectedRoute = ({ children, adminOnly = false }: { children: React.ReactNode; adminOnly?: boolean }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex items-center justify-center h-screen">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (adminOnly && user.role !== 'admin') return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
};

const AppRoutes = () => (
  <Routes>
    <Route path="/login" element={<LoginPage />} />
    <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
      <Route index element={<Navigate to="/dashboard" replace />} />
      <Route path="dashboard" element={<DashboardPage />} />
      <Route path="complaints/new" element={<SubmitComplaintPage />} />
      <Route path="complaints" element={<MyComplaintsPage />} />
      <Route path="complaints/:id" element={<ComplaintDetailPage />} />
      <Route path="admin/complaints" element={<ProtectedRoute adminOnly><AdminComplaintsPage /></ProtectedRoute>} />
      <Route path="admin/complaints/:id" element={<ProtectedRoute adminOnly><AdminComplaintDetailPage /></ProtectedRoute>} />
      <Route path="admin/analytics" element={<ProtectedRoute adminOnly><AdminAnalyticsPage /></ProtectedRoute>} />
    </Route>
    <Route path="*" element={<NotFoundPage />} />
  </Routes>
);

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}
