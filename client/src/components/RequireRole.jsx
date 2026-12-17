import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../store/auth.js';

export function RequireRole({ role }) {
  const userRole = useAuth((state) => state.user?.role);
  return userRole === role ? <Outlet /> : <Navigate to="/" replace />;
}
