import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { RouteGuard, GuestRoute } from '@/routes/ProtectedRoute';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { StudentLayout } from '@/components/layout/StudentLayout';
import { LandingPage } from '@/pages/LandingPage';

// Lazy-loaded pages
const LoginPage = React.lazy(() =>
  import('@/pages/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const RegisterPage = React.lazy(() =>
  import('@/pages/RegisterPage').then((m) => ({ default: m.RegisterPage }))
);
const PendingPage = React.lazy(() =>
  import('@/pages/PendingPage').then((m) => ({ default: m.PendingPage }))
);
const RejectedPage = React.lazy(() =>
  import('@/pages/RejectedPage').then((m) => ({ default: m.RejectedPage }))
);
const SuspendedPage = React.lazy(() =>
  import('@/pages/SuspendedPage').then((m) => ({ default: m.SuspendedPage }))
);
const StudentProfile = React.lazy(() =>
  import('@/pages/student/StudentProfile').then((m) => ({ default: m.StudentProfile }))
);
const AdminDashboard = React.lazy(() =>
  import('@/pages/admin/AdminDashboard').then((m) => ({ default: m.AdminDashboard }))
);
const AdminRequests = React.lazy(() =>
  import('@/pages/admin/AdminRequests').then((m) => ({ default: m.AdminRequests }))
);
const AdminStudents = React.lazy(() =>
  import('@/pages/admin/AdminStudents').then((m) => ({ default: m.AdminStudents }))
);
const AdminCalendarPage = React.lazy(() =>
  import('@/pages/admin/AdminCalendar').then((m) => ({ default: m.AdminCalendarPage }))
);
const AdminGeneralCalendarPage = React.lazy(() =>
  import('@/pages/admin/AdminGeneralCalendar').then((m) => ({ default: m.AdminGeneralCalendarPage }))
);

function AppWithAuth() {
  const { initialized } = useAuth();

  if (!initialized) {
    return null;
  }

  return (
    <BrowserRouter>
      <Routes>
        {/* Landing page (public) */}
        <Route path="/" element={<LandingPage />} />

        {/* Auth pages (guest only) */}
        <Route
          path="/login"
          element={
            <GuestRoute>
              <LoginPage />
            </GuestRoute>
          }
        />
        <Route
          path="/register"
          element={
            <GuestRoute>
              <RegisterPage />
            </GuestRoute>
          }
        />

        {/* Status pages (auth required, specific status) */}
        <Route
          path="/pending"
          element={
            <RouteGuard allowedStatuses={['pending']}>
              <PendingPage />
            </RouteGuard>
          }
        />
        <Route
          path="/rejected"
          element={
            <RouteGuard allowedStatuses={['rejected']}>
              <RejectedPage />
            </RouteGuard>
          }
        />
        <Route
          path="/suspended"
          element={
            <RouteGuard allowedStatuses={['suspended']}>
              <SuspendedPage />
            </RouteGuard>
          }
        />

        {/* Student pages (approved only) */}
        <Route
          path="/mi-perfil"
          element={
            <RouteGuard allowedStatuses={['approved']}>
              <StudentLayout>
                <StudentProfile />
              </StudentLayout>
            </RouteGuard>
          }
        />

        {/* Admin pages (admin only) */}
        <Route
          path="/admin"
          element={
            <RouteGuard requireAdmin>
              <AdminLayout>
                <AdminDashboard />
              </AdminLayout>
            </RouteGuard>
          }
        />
        <Route
          path="/admin/solicitudes"
          element={
            <RouteGuard requireAdmin>
              <AdminLayout>
                <AdminRequests />
              </AdminLayout>
            </RouteGuard>
          }
        />
        <Route
          path="/admin/estudiantes"
          element={
            <RouteGuard requireAdmin>
              <AdminLayout>
                <AdminStudents />
              </AdminLayout>
            </RouteGuard>
          }
        />
        <Route
          path="/admin/calendario"
          element={
            <RouteGuard requireAdmin>
              <AdminLayout>
                <AdminCalendarPage />
              </AdminLayout>
            </RouteGuard>
          }
        />
        <Route
          path="/admin/calendario-general"
          element={
            <RouteGuard requireAdmin>
              <AdminLayout>
                <AdminGeneralCalendarPage />
              </AdminLayout>
            </RouteGuard>
          }
        />

        {/* Redirects */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppWithAuth />
    </AuthProvider>
  );
}

export default App;
