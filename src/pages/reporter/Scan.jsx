import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import QRCode from 'qrcode'
import gsap from 'gsap'
import {
  AlertTriangle,
  Camera,
  CameraOff,
  CheckCircle2,
  FolderOpen,
  Keyboard,
  MapPin,
  QrCode,
  ScanLine,
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { PageHeader } from '../../components/ui/PageHeader'
import { Card, CardHeader, CardBody } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Field, Select } from '../../components/ui/Field'
import { buildScanUrl, resolveLocationInput } from '../../features/qr/qr'
import { CameraUnavailableIllustration } from '../../components/illustrations/Illustrations'
import { prefersReducedMotion } from '../../lib/motion'
import { formatDateTime } from '../../lib/format'

const TABS = [
  { id: 'camera', label: 'Camera', icon: Camera },
  { id: 'paste', label: 'Paste link or code', icon: Keyboard },
  { id: 'manual', label: 'Choose manually', icon: FolderOpen },
]

const CAMERA_ERRORS = {
  NotAllowedError: 'Camera permission was denied. Allow camera access in your browser or use the paste and manual options.',
  NotFoundError: 'No camera was found on this device. Use the paste or manual location options instead.',
  NotReadableError: 'The camera is busy in another app. Close it and try again, or use another option.',
  insecure: 'Camera scanning needs HTTPS or localhost. Use the paste or manual options on this connection.',
}

export function Scan() {
  const { state, currentUser, notify } = useApp()
  const navigate = useNavigate()
  const [tab, setTab] = useState('camera')
  const [scanning, setScanning] = useState(false)
  const [cameraError, setCameraError] = useState('')
  const [rawInput, setRawInput] = useState('')
  const [manualId, setManualId] = useState('')
  const [result, setResult] = useState(null)
  const [samples, setSamples] = useState({})
  const [starting, setStarting] = useState(false)
  const scannerRef = useRef(null)
  const checkRef = useRef(null)
  const resultRef = useRef(null)

  const activeLocations = state.locations.filter((location) => location.active)

  useEffect(() => {
    let active = true
    Promise.all(
      activeLocations.map(async (location) => [
        location.id,
        await QRCode.toDataURL(buildScanUrl(location.code), { margin: 1, width: 160 }),
      ]),
    )
      .then((entries) => {
        if (active) setSamples(Object.fromEntries(entries))
      })
      .catch(() => {})
    return () => {
      active = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.locations])

  const stopCamera = useCallback(async () => {
    const scanner = scannerRef.current
    scannerRef.current = null
    setScanning(false)
    if (scanner) {
      try {
        await scanner.stop()
        await scanner.clear()
      } catch {
        // Camera may already be stopped.
      }
    }
  }, [])

  const handleDecoded = useCallback(
    (decodedText) => {
      const resolved = resolveLocationInput(decodedText, {
        origin: window.location.origin,
        locations: state.locations,
      })
      setResult(resolved)
      setTab('paste')
      setRawInput(decodedText)
      if (resolved.status !== 'ok') {
        notify(resolved.message, 'error')
      }
      stopCamera()
    },
    [state.locations, notify, stopCamera],
  )

  const handleDecodedRef = useRef(handleDecoded)
  useEffect(() => {
    handleDecodedRef.current = handleDecoded
  }, [handleDecoded])

  useEffect(() => {
    if (tab !== 'camera') {
      stopCamera()
    }
  }, [tab, stopCamera])

  useEffect(() => () => { stopCamera() }, [stopCamera])

  const startCamera = async () => {
    setCameraError('')
    if (!window.isSecureContext) {
      setCameraError(CAMERA_ERRORS.insecure)
      return
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('This browser does not support camera access. Use the paste or manual options.')
      return
    }
    setStarting(true)
    try {
      const { Html5Qrcode } = await import('html5-qrcode')
      const scanner = new Html5Qrcode('campus-qr-reader', { verbose: false })
      scannerRef.current = scanner
      setScanning(true)
      await scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        (decodedText) => handleDecodedRef.current(decodedText),
        () => {},
      )
    } catch (error) {
      const name = error?.name ?? ''
      setCameraError(CAMERA_ERRORS[name] ?? 'The camera could not start. Use the paste or manual options below.')
      setScanning(false)
      scannerRef.current = null
    } finally {
      setStarting(false)
    }
  }

  useEffect(() => {
    if (!result || result.status !== 'ok') return
    if (resultRef.current) {
      resultRef.current.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'center' })
    }
    if (checkRef.current && !prefersReducedMotion()) {
      const tween = gsap.fromTo(
        checkRef.current,
        { scale: 0.4, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.4, ease: 'back.out(1.8)' },
      )
      return () => tween.kill()
    }
    return undefined
  }, [result])

  const validateRaw = () => {
    const resolved = resolveLocationInput(rawInput, {
      origin: window.location.origin,
      locations: state.locations,
    })
    setResult(resolved)
    if (resolved.status !== 'ok') notify(resolved.message, 'error')
  }

  const validateManual = () => {
    const location = state.locations.find((l) => l.id === manualId)
    if (!location) {
      setResult({ status: 'empty', location: null, code: null, message: 'Choose a location first.' })
      return
    }
    setResult(
      resolveLocationInput(location.code, {
        origin: window.location.origin,
        locations: state.locations,
      }),
    )
  }

  const chooseSample = (location) => {
    setResult(
      resolveLocationInput(location.code, {
        origin: window.location.origin,
        locations: state.locations,
      }),
    )
    setTab('paste')
    setRawInput(buildScanUrl(location.code))
  }

  const continueToReport = () => {
    if (!result?.location) return
    navigate(`/app/report?location=${encodeURIComponent(result.location.code)}`)
  }

  return (
    <div className="stack-md">
      <PageHeader
        title="Scan a location QR"
        description="Point the camera at a CAMPUSTA location sticker, paste a link or choose the location manually."
      />

      <div className="scan-grid">
        <div className="stack-md">
          <Card>
            <div className="card-body">
              <div className="scan-tabs" role="tablist" aria-label="Scanning options">
                {TABS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    id={`scan-tab-${item.id}`}
                    aria-selected={tab === item.id}
                    aria-controls="scan-panel"
                    className="scan-tab"
                    onClick={() => {
                      setTab(item.id)
                      setResult(null)
                    }}
                  >
                    <item.icon size={15} aria-hidden="true" style={{ verticalAlign: -2, marginRight: 6 }} />
                    {item.label}
                  </button>
                ))}
              </div>

              <div id="scan-panel" role="tabpanel" aria-labelledby={`scan-tab-${tab}`}>
                {tab === 'camera' ? (
                  <div className="stack-sm">
                    <div className="scanner-viewport">
                      <div id="campus-qr-reader" style={{ width: '100%', display: scanning ? 'block' : 'none' }} />
                      {!scanning ? (
                        <div className="scan-frame">
                          <ScanLine size={64} aria-hidden="true" />
                        </div>
                      ) : null}
                    </div>
                    {cameraError ? (
                      <div className="stack-sm">
                        <div className="callout danger" role="alert">
                          <CameraOff size={17} aria-hidden="true" />
                          <span>{cameraError}</span>
                        </div>
                        <div className="art-frame" style={{ padding: 8 }}>
                          <CameraUnavailableIllustration />
                        </div>
                      </div>
                    ) : (
                      <p className="xs muted">
                        Camera access needs permission and a secure connection (HTTPS or localhost).
                        The camera stops when you leave this tab.
                      </p>
                    )}
                    <div className="row">
                      {!scanning ? (
                        <Button onClick={startCamera} disabled={starting}>
                          <Camera size={17} aria-hidden="true" />
                          {starting ? 'Starting camera…' : 'Start camera'}
                        </Button>
                      ) : (
                        <Button variant="secondary" onClick={stopCamera}>
                          <CameraOff size={17} aria-hidden="true" />
                          Stop camera
                        </Button>
                      )}
                      <Button variant="ghost" onClick={() => setTab('paste')}>
                        Use a code instead
                      </Button>
                    </div>
                  </div>
                ) : null}

                {tab === 'paste' ? (
                  <div className="stack-sm">
                    <Field
                      label="QR link or location code"
                      htmlFor="scan-input"
                      hint="Example: USPF-LAB-201 or the full CAMPUSTA report link."
                    >
                      <input
                        id="scan-input"
                        className="input"
                        value={rawInput}
                        onChange={(event) => setRawInput(event.target.value)}
                        placeholder="USPF-LAB-201"
                        autoComplete="off"
                      />
                    </Field>
                    <div className="row">
                      <Button onClick={validateRaw} disabled={!rawInput.trim()}>
                        <QrCode size={17} aria-hidden="true" />
                        Validate code
                      </Button>
                      <Button variant="ghost" onClick={() => { setRawInput(''); setResult(null) }}>
                        Clear
                      </Button>
                    </div>
                  </div>
                ) : null}

                {tab === 'manual' ? (
                  <div className="stack-sm">
                    <Field
                      label="Campus location"
                      htmlFor="scan-location"
                      hint="All active demo locations are listed with their building and room."
                    >
                      <Select
                        id="scan-location"
                        value={manualId}
                        onChange={(event) => setManualId(event.target.value)}
                      >
                        <option value="">Choose a location…</option>
                        {activeLocations.map((location) => (
                          <option key={location.id} value={location.id}>
                            {location.facilityName} — {location.building}, {location.floor} ({location.code})
                          </option>
                        ))}
                      </Select>
                    </Field>
                    <Button onClick={validateManual} disabled={!manualId}>
                      <MapPin size={17} aria-hidden="true" />
                      Confirm location
                    </Button>
                  </div>
                ) : null}
              </div>
            </div>
          </Card>

          {result ? (
            <div ref={resultRef}>
              {result.status === 'ok' ? (
                <div className="scan-success">
                  <span className="check" ref={checkRef}>
                    <CheckCircle2 size={34} aria-hidden="true" />
                  </span>
                  <h2 style={{ fontSize: 'var(--fs-lg)' }}>Location confirmed</h2>
                  <p className="small muted">
                    {result.location.facilityName} · {result.location.building}, {result.location.floor},{' '}
                    {result.location.room}
                  </p>
                  <span className="badge badge-soft badge-no-dot mono">{result.location.code}</span>
                  <p className="xs muted">
                    Resolved {formatDateTime(new Date())} · QR identifies a location, not proof of presence.
                  </p>
                  <div className="row" style={{ justifyContent: 'center' }}>
                    <Button onClick={continueToReport}>Continue to report</Button>
                    <Button variant="secondary" onClick={() => setResult(null)}>
                      Scan another
                    </Button>
                  </div>
                </div>
              ) : result.status === 'empty' ? null : (
                <div className="callout danger" role="alert">
                  <AlertTriangle size={17} aria-hidden="true" />
                  <div>
                    <strong>Location not accepted.</strong> {result.message}
                  </div>
                </div>
              )}
            </div>
          ) : null}
        </div>

        <div className="stack-md">
          <Card>
            <CardHeader
              title="Sample QR codes"
              description="No camera? Pick a sample location to continue the workflow."
            />
            <CardBody>
              <div className="sample-qr-list">
                {activeLocations.map((location) => (
                  <button
                    key={location.id}
                    type="button"
                    className="sample-qr"
                    onClick={() => chooseSample(location)}
                  >
                    {samples[location.id] ? (
                      <img src={samples[location.id]} alt="" aria-hidden="true" />
                    ) : (
                      <span className="skeleton" style={{ width: 40, height: 40 }} />
                    )}
                    <span>
                      <span style={{ display: 'block' }}>{location.facilityName}</span>
                      <span className="xs muted mono">{location.code}</span>
                    </span>
                  </button>
                ))}
              </div>
            </CardBody>
          </Card>

          <div className="callout">
            <ScanLine size={17} aria-hidden="true" />
            <div>
              <strong>Demo tip.</strong> Signed in as {currentUser?.name}. Continue to the report form
              to submit this location as a concern, then follow it in My Reports.
            </div>
          </div>

          <p className="xs muted">
            Camera scanning is optional. Inactive locations are rejected, and links from other
            websites are never followed. <Link to="/help">QR troubleshooting</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
