import { Navigate, useLocation } from 'react-router-dom'
import { useApp } from '../../context/AppContext'

/** Client-side route guard. Not real security. */
export function RequireRole({ roles, children }) {
  const { currentUser } = useApp()
  const location = useLocation()

  if (!currentUser) {
    const next = encodeURIComponent(`${location.pathname}${location.search}`)
    return <Navigate to={`/login?next=${next}`} replace />
  }
  if (!roles.includes(currentUser.role)) {
    return <Navigate to="/unauthorized" replace />
  }
  return children
}
