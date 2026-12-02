import { useEffect, useState } from 'react'
import { Download, Share, Smartphone } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { Modal } from '../../components/ui/Modal'
import { Button } from '../../components/ui/Button'
import { BrandMark } from '../../components/illustrations/Illustrations'
import { useInstallPrompt } from './useInstallPrompt'

/** Reporter roles see the install invitation; staff accounts do not. */
const INSTALL_ROLES = new Set(['student', 'faculty'])
const DISMISS_KEY = 'campusta:pwa:install-dismissed'
const DISMISS_DAYS = 30
const SHOW_DELAY_MS = 2200

function dismissedRecently() {
  try {
    const raw = window.localStorage.getItem(DISMISS_KEY)
    if (!raw) return false
    const at = Number(raw)
    return Number.isFinite(at) && Date.now() - at < DISMISS_DAYS * 24 * 60 * 60 * 1000
  } catch {
    return false
  }
}

function rememberDismissal() {
  try {
    window.localStorage.setItem(DISMISS_KEY, String(Date.now()))
  } catch {
    // Private mode without storage: the prompt simply shows again next visit.
  }
}

export function InstallAppPrompt() {
  const { currentUser } = useApp()
  const { canPrompt, installed, isIos, promptInstall } = useInstallPrompt()
  const [open, setOpen] = useState(false)

  const eligible = Boolean(currentUser && INSTALL_ROLES.has(currentUser.role))
  const canInstall = canPrompt || isIos

  useEffect(() => {
    if (!eligible || installed || !canInstall || dismissedRecently()) {
      setOpen(false)
      return undefined
    }
    const timer = window.setTimeout(() => setOpen(true), SHOW_DELAY_MS)
    return () => window.clearTimeout(timer)
  }, [eligible, installed, canInstall])

  const close = () => {
    setOpen(false)
    rememberDismissal()
  }

  const install = async () => {
    const outcome = await promptInstall()
    if (outcome === 'accepted') {
      setOpen(false)
      return
    }
    close()
  }

  return (
    <Modal
      open={open}
      onClose={close}
      title="Install CAMPUSTA"
      description="Report and follow campus concerns straight from your home screen."
      footer={
        <>
          <Button variant="secondary" onClick={close}>
            Not now
          </Button>
          {canPrompt ? (
            <Button onClick={install}>
              <Download size={16} aria-hidden="true" />
              Install app
            </Button>
          ) : null}
        </>
      }
    >
      <div className="stack">
        <div className="row" style={{ gap: 12, alignItems: 'center' }}>
          <BrandMark size={44} />
          <div>
            <strong style={{ display: 'block', color: 'var(--navy)' }}>CAMPUSTA on your phone</strong>
            <span className="small muted">Opens full-screen, like a native app.</span>
          </div>
        </div>

        {canPrompt ? (
          <p className="small" style={{ margin: 0 }}>
            Install adds a CAMPUSTA icon to your home screen so you can scan a room QR code and file a
            concern in one tap. It is the same site — no extra download or storage cost.
          </p>
        ) : (
          <div className="stack-sm">
            <p className="small" style={{ margin: 0 }}>
              On iPhone and iPad, Safari installs the app in two steps:
            </p>
            <ol className="small" style={{ margin: 0, paddingLeft: 20, lineHeight: 1.7 }}>
              <li>
                <Share size={14} aria-hidden="true" style={{ verticalAlign: '-2px' }} /> Tap the{' '}
                <strong>Share</strong> button in the Safari toolbar.
              </li>
              <li>
                <Smartphone size={14} aria-hidden="true" style={{ verticalAlign: '-2px' }} /> Choose{' '}
                <strong>Add to Home Screen</strong>, then tap <strong>Add</strong>.
              </li>
            </ol>
          </div>
        )}

        <ul className="stack-sm small muted" style={{ margin: 0, paddingLeft: 18, lineHeight: 1.7 }}>
          <li>Scan a location QR code without opening a browser tab.</li>
          <li>Keep your reports and notifications one tap away.</li>
          <li>Uninstall any time from your home screen.</li>
        </ul>
      </div>
    </Modal>
  )
}
