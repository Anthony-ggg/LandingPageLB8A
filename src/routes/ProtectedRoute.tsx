import { Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

type RouteGuardProps = {
  allowedStatuses?: ('pending' | 'approved' | 'rejected' | 'suspended')[];
  requireAdmin?: boolean;
  children: React.ReactNode;
};

export function RouteGuard({
  allowedStatuses,
  requireAdmin = false,
  children,
}: RouteGuardProps) {
  const { user, profile, loading, initialized } = useAuth();

  if (loading || !initialized) {
    return null;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (requireAdmin) {
    if (profile?.role !== 'admin') {
      return <Navigate to="/" replace />;
    }
    return <>{children}</>;
  }

  if (allowedStatuses && !allowedStatuses.includes(profile?.accountStatus as any)) {
    const status = profile?.accountStatus;
    if (status === 'pending') return <Navigate to="/pending" replace />;
    if (status === 'rejected') return <Navigate to="/rejected" replace />;
    if (status === 'suspended') return <Navigate to="/suspended" replace />;
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}

export function GuestRoute({ children }: { children: React.ReactNode }) {
  const { user, profile, loading, initialized } = useAuth();

  if (loading || !initialized) {
    return null;
  }

  if (user) {
    // Admin va directo al dashboard; estudiantes a su portal
    if (profile?.role === 'admin') {
      return <Navigate to="/admin" replace />;
    }
    const status = profile?.accountStatus;
    if (status === 'pending') return <Navigate to="/pending" replace />;
    if (status === 'rejected') return <Navigate to="/rejected" replace />;
    if (status === 'suspended') return <Navigate to="/suspended" replace />;
    return <Navigate to="/mi-perfil" replace />;
  }

  return <>{children}</>;
}
