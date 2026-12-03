import { Navigate, Outlet } from 'react-router-dom';
import { useAppSelector } from '@/app/hooks';

export function GuestRoute() {
  const token = useAppSelector((s) => s.auth.token);
  if (token) {
    return <Navigate to="/admin/dashboard" replace />;
  }
  return <Outlet />;
}
