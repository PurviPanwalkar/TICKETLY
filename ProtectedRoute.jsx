import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({
  children,
  adminOnly = false
}) {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#0b0d19] text-white">
        Loading...
      </div>
    )
  }

  // User must be logged in
  if (!user) {
    return <Navigate to="/login" replace />
  }

  // Only administrators can access admin pages
  if (adminOnly && user.role !== 'admin') {
    return <Navigate to="/" replace />
  }

  return children
}