import { Navigate, useLocation } from 'react-router-dom';
import { Loader2, ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/useAuth';
import EmptyState from './EmptyState';

export default function ProtectedRoute({ children, requireAdmin = false }) {
  const { isAuthenticated, isAdmin, authLoading } = useAuth();
  const location = useLocation();

  if (authLoading) {
    return (
      <div className="container page-content">
        <div className="loading-state-card">
          <Loader2 size={28} className="spin-icon" />
          <p>Verifying your campus session...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    );
  }

  if (requireAdmin && !isAdmin) {
    return (
      <div className="container page-content">
        <EmptyState
          icon={ShieldAlert}
          title="Admin access required"
          description="Only verified campus moderators can access this console."
          actionLabel="Return to Home"
          actionTo="/"
        />
      </div>
    );
  }

  return children;
}
