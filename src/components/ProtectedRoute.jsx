import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

function ProtectedRoute({ children, requireRole }) {
  const { user, ready } = useAuth()

  if (!ready) return null // avoid flashing a redirect while session restores

  if (!user) return <Navigate to="/login" replace />
  if (requireRole && user.role !== requireRole) return <Navigate to="/search" replace />

  return children
}

export default ProtectedRoute
