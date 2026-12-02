import { Navigate } from 'react-router-dom'
import { useAuth } from './AuthContext'

export function RequireAuth({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="p-10">Loading...</div>
  return user ? children : <Navigate to="/login" replace />
}

export function RequirePerm({ perm, children }) {
  const { can } = useAuth()
  return can(perm) ? children : <div className="p-10 text-red-600">403 - Permission nehe</div>
}

// <Can perm="customers.create"><button/></Can>
export function Can({ perm, children }) {
  const { can } = useAuth()
  return can(perm) ? children : null
}