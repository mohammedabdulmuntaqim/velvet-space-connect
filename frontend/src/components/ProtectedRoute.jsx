import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Forbidden from '../pages/Forbidden'

export default function ProtectedRoute({ allowedRoles }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <div className="py-24 text-center text-ink/60">Loading...</div>

  // Not logged in: go to login and remember where we wanted to go
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />

  // Logged in but wrong role
  if (allowedRoles && !allowedRoles.includes(user.role)) return <Forbidden />

  return <Outlet />
}