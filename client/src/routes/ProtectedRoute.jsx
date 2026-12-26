import { Navigate, Outlet } from 'react-router'
import { useAuthStore } from '../store/authStore'
import { HOME } from './roles'

export default function ProtectedRoute({ role }) {
  const user = useAuthStore((s) => s.user)
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== role) return <Navigate to={HOME[user.role]} replace />
  return <Outlet />
}
