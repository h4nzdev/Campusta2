import { Link } from 'react-router-dom'
import { NotFoundIllustration } from '../../components/illustrations/Illustrations'
import { ButtonLink } from '../../components/ui/Button'

export function NotFound() {
  return (
    <div className="container status-page">
      <div className="art">
        <NotFoundIllustration />
      </div>
      <span className="eyebrow">Page not found</span>
      <h1 style={{ fontSize: 'clamp(1.6rem, 4vw, 2.2rem)' }}>This corridor leads nowhere</h1>
      <p className="muted" style={{ maxWidth: '46ch' }}>
        The page you were looking for may have moved, or the link might be incomplete. Everything in
        the demo is reachable from the home page.
      </p>
      <div className="row">
        <ButtonLink to="/">Back to home</ButtonLink>
        <ButtonLink to="/help" variant="secondary">
          Visit the help centre
        </ButtonLink>
      </div>
      <p className="xs muted">
        Looking for your reports? <Link to="/login">Sign in with a demo account</Link>.
      </p>
    </div>
  )
}
