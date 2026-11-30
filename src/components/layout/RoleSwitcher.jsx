import { useNavigate } from 'react-router-dom'
import { useApp } from '../../context/AppContext'

/** Signs out and returns to the sign-in screen so another account can be used. */
export function RoleSwitcher({ compact = false }) {
  const { signOut } = useApp()
  const navigate = useNavigate()

  const onClick = async () => {
    await signOut()
    navigate('/login', { replace: true })
  }

  return (
    <button
      type="button"
      className={`btn btn-secondary btn-sm ${compact ? 'compact' : ''}`}
      onClick={onClick}
    >
      Switch account
    </button>
  )
}
