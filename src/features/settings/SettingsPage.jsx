import { useNavigate } from 'react-router-dom'
import { AlertTriangle, LogOut } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { PageHeader } from '../../components/ui/PageHeader'
import { Card, CardHeader, CardBody } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Avatar } from '../../components/ui/Avatar'
import { RoleSwitcher } from '../../components/layout/RoleSwitcher'
import { ROLE_LABELS } from '../../lib/format'


export function SettingsPage() {
  const { currentUser, state, repo, signOut } = useApp()
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await signOut()
    navigate('/')
  }

  return (
    <div className="stack-md">
      <PageHeader
        title="Profile & settings"
        description="Identity, preferences and session controls."
      />

      <div className="settings-grid">
        <div className="stack-md">
          <Card>
            <CardHeader title="Demo profile" description="This identity is fictional and stored in the demo database." />
            <CardBody>
              <div className="profile-head">
                <Avatar user={currentUser} size="lg" />
                <div>
                  <h2>{currentUser?.name}</h2>
                  <p className="small muted">
                    {ROLE_LABELS[currentUser?.role]} · {currentUser?.courseOrDepartment}
                  </p>
                  <span className="badge badge-yellow" style={{ marginTop: 6 }}>
                    Demo account
                  </span>
                </div>
              </div>
              <hr className="divider" style={{ marginBlock: 'var(--sp-4)' }} />
              <dl className="review-list">
                <div>
                  <dt>School / employee ID</dt>
                  <dd>{currentUser?.schoolOrEmployeeId}</dd>
                </div>
                <div>
                  <dt>Email</dt>
                  <dd className="wrap-anywhere">{currentUser?.email}</dd>
                </div>
                {currentUser?.yearLevel && currentUser.yearLevel !== '—' ? (
                  <div>
                    <dt>Year level</dt>
                    <dd>{currentUser.yearLevel}</dd>
                  </div>
                ) : null}
                <div>
                  <dt>Contact</dt>
                  <dd>{currentUser?.contact || 'Not provided'}</dd>
                </div>
              </dl>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Account" description="Sign out to use a different CAMPUSTA account." />
            <CardBody>
              <RoleSwitcher />
              <p className="xs muted" style={{ marginTop: 10 }}>
                Signing out clears the session in this browser tab. Your password is never stored by
                the app.
              </p>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Preferences" />
            <CardBody className="stack-sm">
              <label className="row" style={{ gap: 10, alignItems: 'flex-start' }}>
                <input
                  type="checkbox"
                  checked={Boolean(state.settings?.reducedMotion)}
                  onChange={(event) =>
                    repo.updateSettings({ reducedMotion: event.target.checked })
                  }
                  style={{ width: 18, height: 18, marginTop: 2, accentColor: 'var(--blue)' }}
                />
                <span>
                  <span className="small strong" style={{ display: 'block' }}>
                    Reduce interface motion
                  </span>
                  <span className="xs muted">
                    Turns off nonessential entrance animations. Your operating system preference is
                    always respected.
                  </span>
                </span>
              </label>
              <label className="row" style={{ gap: 10, alignItems: 'flex-start' }}>
                <input
                  type="checkbox"
                  checked={Boolean(state.settings?.notificationsEnabled)}
                  onChange={(event) =>
                    repo.updateSettings({ notificationsEnabled: event.target.checked })
                  }
                  style={{ width: 18, height: 18, marginTop: 2, accentColor: 'var(--blue)' }}
                />
                <span>
                  <span className="small strong" style={{ display: 'block' }}>
                    In-app notifications
                  </span>
                  <span className="xs muted">Receive demo notifications when tickets change.</span>
                </span>
              </label>
            </CardBody>
          </Card>
        </div>

        <div className="stack-md">
          <Card>
            <CardHeader title="Session" />
            <CardBody className="stack-sm">
              <p className="small muted">
                Signed in as a demo {ROLE_LABELS[currentUser?.role]}. No real password or school
                credential is collected.
              </p>
              <Button variant="secondary" onClick={handleSignOut}>
                <LogOut size={16} aria-hidden="true" />
                Sign out
              </Button>
            </CardBody>
          </Card>

          <div className="callout warning">
            <AlertTriangle size={18} aria-hidden="true" />
            <div>
              <strong>Prototype only.</strong> Do not enter real personal data. This demo is not an
              official USPF system.
            </div>
          </div>
        </div>
      </div>

    </div>
  )
}
