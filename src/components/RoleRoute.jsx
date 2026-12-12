import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

export default function RoleRoute({ allow, deny, redirectTo = '/' }) {
  const { user } = useAuth()

  const blocked =
    (allow && !allow.includes(user.role)) || (deny && deny.includes(user.role))

  if (blocked) {
    const target = typeof redirectTo === 'function' ? redirectTo(user.role) : redirectTo
    return <Navigate to={target} replace />
  }

  return <Outlet />
}