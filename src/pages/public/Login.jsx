import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowRight, Info, ShieldCheck } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { BrandMark, CampusHeroIllustration } from '../../components/illustrations/Illustrations'
import { Button } from '../../components/ui/Button'
import { PasswordInput } from '../../components/ui/Field'
import { ROLE_HOME } from '../../lib/format'

export function Login() {
  const { state, signIn, notify } = useApp()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const nextParam = params.get('next')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const handleSignIn = async (event) => {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setError('')
    try {
      const user = await signIn(email.trim(), password)
      notify(`Signed in as ${user.name}.`, 'success')
      const destination =
        nextParam && /^\/(app|admin|personnel)([/?]|$)/.test(nextParam)
          ? nextParam
          : ROLE_HOME[user.role]
      navigate(destination, { replace: true })
    } catch (err) {
      setError(err?.message || 'Incorrect email or password.')
      setBusy(false)
    }
  }

  return (
    <div className="auth-shell">
      <div className="auth-panel">
        <Link to="/" className="brand" aria-label="Back to CAMPUSTA home">
          <BrandMark size={38} />
          <strong>CAMPUSTA</strong>
        </Link>

        <div className="stack" style={{ gap: 8 }}>
          <span className="eyebrow">
            <span className="dot" aria-hidden="true" />
            Sign in
          </span>
          <h1 style={{ fontSize: 'clamp(1.7rem, 3vw, 2.2rem)' }}>Sign in to your account</h1>
          <p className="muted">
            Use your campus email address and password. Sign-in attempts are checked against the
            CAMPUSTA database in Supabase.
          </p>
        </div>

        <form className="stack" onSubmit={handleSignIn} noValidate>
          <div className="field">
            <label htmlFor="login-email">Email address</label>
            <input
              id="login-email"
              className="input"
              type="email"
              name="email"
              autoComplete="username"
              placeholder="name@campusta.demo"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              aria-invalid={Boolean(error)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="login-password">Password</label>
            <PasswordInput
              id="login-password"
              name="password"
              autoComplete="current-password"
              placeholder="Your password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              aria-invalid={Boolean(error)}
              required
            />
          </div>

          {error ? (
            <p className="error-text" role="alert" style={{ color: 'var(--danger)', fontSize: 'var(--fs-sm)', fontWeight: 600 }}>
              {error}
            </p>
          ) : null}

          {state.users.length === 0 ? (
            <div className="callout warning">
              <Info size={17} aria-hidden="true" />
              <span>
                No accounts exist in this Supabase project yet. Run{' '}
                <code>supabase/seed-users.sql</code> and <code>supabase/auth.sql</code> in the SQL
                Editor to create the sample accounts and their passwords.
              </span>
            </div>
          ) : null}

          {nextParam ? (
            <div className="callout">
              <Info size={17} aria-hidden="true" />
              <span>
                After signing in you will continue to your original destination. Your account may not
                have access to it.
              </span>
            </div>
          ) : null}

          <Button type="submit" size="lg" block disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in'}
            {!busy ? <ArrowRight size={18} aria-hidden="true" /> : null}
          </Button>

          <p className="small muted center">
            No account yet? <Link to="/register">Register with your USPF email</Link>.
          </p>

          <div className="auth-divider">or</div>
          <Link className="btn btn-secondary btn-block" to="/">
            Back to the public site
          </Link>
        </form>

        <div className="callout success">
          <ShieldCheck size={17} aria-hidden="true" />
          <span>
            Prototype accounts only. Every person, ticket and location in this build is fictional
            sample data.
          </span>
        </div>
        <p className="xs muted">
          Accounts, tickets and locations are stored in this project's Supabase database. CAMPUSTA
          is not an official USPF system.
        </p>
      </div>

      <aside className="auth-aside">
        <span className="badge badge-yellow" style={{ alignSelf: 'flex-start' }}>
          USPF · CCS · WSAT 2
        </span>
        <h2>Follow a concern from scan to verified repair</h2>
        <p>
          Students report, service personnel repair, and administrators verify. The same sample
          ticket is shared by every account.
        </p>
        <div className="art-frame">
          <CampusHeroIllustration />
        </div>
        <ul className="stack-sm">
          {[
            'Every ticket stage from submission to verified closure',
            'A scannable QR code for each campus location',
            'Notifications and timelines for every transition',
          ].map((item) => (
            <li key={item} className="row" style={{ gap: 8, alignItems: 'flex-start' }}>
              <span
                aria-hidden="true"
                style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--yellow)', marginTop: 7 }}
              />
              <span className="small" style={{ color: '#c3d1e8' }}>
                {item}
              </span>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  )
}
