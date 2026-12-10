import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

export default function RoleRoute({ allow, deny, redirectTo = '/' }) {
  const { user } = useAuth()

  const blocked =
    (allow && !allow.includes(user.role)) || (deny && deny.includes(user.role))

  if (blocked) return <Navigate to={redirectTo} replace />

  return <Outlet />
}
