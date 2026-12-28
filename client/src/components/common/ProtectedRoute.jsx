/**
 * ============================================================================
 * FILE: client/src/components/common/ProtectedRoute.jsx
 * PURPOSE: Route guard enforcing JWT authentication and role-based access
 *          ('citizen' vs 'admin') using react-router-dom.
 * ============================================================================
 */

import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

export function ProtectedRoute({ children, allowedRole }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f6f4ef]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#4f7a3a] mx-auto mb-3" />
          <p className="text-sm text-gray-600">Verifying session...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to={allowedRole === 'admin' ? '/admin/login' : '/'} replace />;
  }

  if (allowedRole && user.role !== allowedRole) {
    return (
      <Navigate
        to={user.role === 'admin' ? '/admin/dashboard' : '/citizen/dashboard'}
        replace
      />
    );
  }

  return children;
}
