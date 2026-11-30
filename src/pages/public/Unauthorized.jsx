import { Link } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { ROLE_HOME, ROLE_LABELS } from '../../lib/format'
import { ButtonLink } from '../../components/ui/Button'

export function Unauthorized() {
  const { currentUser } = useApp()

  return (
    <div className="container status-page">
      <span
        className="stat-icon"
        style={{ width: 64, height: 64, borderRadius: 20, background: 'var(--pale-yellow)', color: '#8a5b00' }}
        aria-hidden="true"
      >
        <ShieldAlert size={30} />
      </span>
      <span className="eyebrow">Access restricted in this demo</span>
      <h1 style={{ fontSize: 'clamp(1.6rem, 4vw, 2.2rem)' }}>This area belongs to another role</h1>
      <p className="muted" style={{ maxWidth: '48ch' }}>
        {currentUser
          ? `You are signed in as ${ROLE_LABELS[currentUser.role]}. That role cannot open this page. Sign out and sign in with an account that can.`
          : 'Sign in with a CAMPUSTA account to explore this part of the prototype.'}
      </p>
      <div className="row">
        <ButtonLink to={currentUser ? ROLE_HOME[currentUser.role] : '/login'}>
          {currentUser ? 'Go to my dashboard' : 'Sign in'}
        </ButtonLink>
        <ButtonLink to="/" variant="secondary">
          Public home
        </ButtonLink>
      </div>
      <p className="xs muted">
        Route guards here are for demonstration only and are not real security. See{' '}
        <Link to="/about">the project scope</Link>.
      </p>
    </div>
  )
}
