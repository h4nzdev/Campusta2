import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import QRCode from 'qrcode'
import {
  ArrowLeft,
  Copy,
  Download,
  ExternalLink,
  Info,
  Printer,
  QrCode,
  TriangleAlert,
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { EmptyState } from '../../components/ui/EmptyState'
import { StatusBadge } from '../../components/ui/Badge'
import { NoResultsIllustration, BrandMark } from '../../components/illustrations/Illustrations'
import { buildScanUrl, isLocalOrigin } from '../../features/qr/qr'
import { downloadDataUrl, timeAgo } from '../../lib/format'

export function AdminLocationQR() {
  const { id } = useParams()
  const { state, getLocation, notify } = useApp()
  const location = getLocation(id)
  const [dataUrl, setDataUrl] = useState('')
  const [error, setError] = useState('')

  const scanUrl = useMemo(() => (location ? buildScanUrl(location.code) : ''), [location])
  const localLink = scanUrl ? isLocalOrigin(scanUrl) : false

  useEffect(() => {
    let active = true
    if (!scanUrl) return undefined
    QRCode.toDataURL(scanUrl, { margin: 2, width: 720, errorCorrectionLevel: 'M' })
      .then((url) => {
        if (active) {
          setDataUrl(url)
          setError('')
        }
      })
      .catch(() => {
        if (active) setError('The QR image could not be generated in this browser.')
      })
    return () => {
      active = false
    }
  }, [scanUrl])

  if (!location) {
    return (
      <div className="card">
        <EmptyState
          illustration={<NoResultsIllustration />}
          title="Location not found"
          description="This demo location does not exist. It may have been removed by a data reset."
          action={
            <Link to="/admin/locations" className="btn btn-primary">
              Back to locations
            </Link>
          }
        />
      </div>
    )
  }

  const relatedTickets = state.tickets
    .filter((ticket) => ticket.locationId === location.id)
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(scanUrl)
      notify('Report link copied to the clipboard.', 'success')
    } catch {
      notify('Clipboard access was blocked. Select the link and copy it manually.', 'error')
    }
  }

  const handleDownload = () => {
    if (!dataUrl) return
    downloadDataUrl(`${location.code}-campusta-qr.png`, dataUrl)
    notify('QR PNG downloaded.', 'success')
  }

  const handlePrint = () => {
    window.print()
  }

  return (
    <div className="stack-md qr-page">
      <div className="row no-print">
        <Link to="/admin/locations" className="btn btn-ghost btn-sm">
          <ArrowLeft size={16} aria-hidden="true" />
          Locations
        </Link>
        <span className="xs muted mono">{location.code}</span>
      </div>

      <div className="row-between no-print" style={{ alignItems: 'flex-start' }}>
        <div>
          <h1 style={{ fontSize: 'clamp(1.4rem, 3vw, 1.9rem)' }}>{location.facilityName} QR signage</h1>
          <p className="small muted" style={{ marginTop: 4 }}>
            Preview, download or print the sticker reporters scan at this location.
          </p>
        </div>
        <div className="row">
          <Button variant="secondary" onClick={handleCopy}>
            <Copy size={16} aria-hidden="true" />
            Copy link
          </Button>
          <Button onClick={handleDownload} disabled={!dataUrl}>
            <Download size={16} aria-hidden="true" />
            Download PNG
          </Button>
          <Button variant="yellow" onClick={handlePrint} disabled={!dataUrl}>
            <Printer size={16} aria-hidden="true" />
            Print signage
          </Button>
        </div>
      </div>

      {!location.active ? (
        <div className="callout warning no-print" role="alert">
          <TriangleAlert size={17} aria-hidden="true" />
          <span>
            This location is inactive. The QR still resolves, but reporters will be told the location
            cannot receive new reports.
          </span>
        </div>
      ) : null}

      {error ? (
        <div className="callout danger no-print" role="alert">
          {error}
        </div>
      ) : null}

      <div className="qr-layout">
        <div className="stack-md">
          <div className="qr-sign">
            <span className="brand" style={{ gap: 8, color: 'var(--navy)' }}>
              <BrandMark size={28} />
              <strong style={{ letterSpacing: '0.1em' }}>CAMPUSTA</strong>
            </span>
            <span className="sign-brand">University of Southern Philippines Foundation · demo</span>
            <h2 style={{ fontSize: 'var(--fs-xl)' }}>{location.facilityName}</h2>
            <p className="small muted" style={{ marginTop: -4 }}>
              {location.building} · {location.floor} · {location.room}
            </p>
            {dataUrl ? (
              <img src={dataUrl} alt={`QR code for ${location.facilityName}`} />
            ) : (
              <div className="skeleton" style={{ width: 240, height: 240 }} aria-label="Generating QR code" />
            )}
            <span className="sign-code mono">{location.code}</span>
            <p className="sign-hint">
              Scan this code with your phone to report a concern about this location. Camera or manual
              location entry also works in the CAMPUSTA demo.
            </p>
            <span className="badge badge-yellow">Demo sticker · sample data</span>
            <p className="xs muted">
              CAMPUSTA is a student project prototype, not an official USPF signage system.
            </p>
          </div>
          <p className="xs muted center no-print">
            Print layout hides app navigation. Choose “Save as PDF” in the print dialog to archive the
            sticker.
          </p>
        </div>

        <div className="stack-md no-print">
          <Card>
            <CardHeader title="Encoded link" description="Generated from the public app URL so a phone can open it." />
            <CardBody className="stack-sm">
              <code className="small wrap-anywhere" style={{ background: 'var(--soft-blue)', padding: 10, borderRadius: 8 }}>
                {scanUrl}
              </code>
              {localLink ? (
                <div className="callout warning">
                  <Info size={17} aria-hidden="true" />
                  <span>
                    This is a localhost link, which a separate phone cannot open. Set
                    <code> VITE_APP_URL</code> in <code>.env</code> to your deployed site (for example
                    <code> https://campusta2.vercel.app</code>) and restart the dev server.
                  </span>
                </div>
              ) : null}
              <a href={scanUrl} target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm">
                <ExternalLink size={15} aria-hidden="true" />
                Test this link
              </a>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Location facts" />
            <CardBody>
              <dl className="review-list">
                <div>
                  <dt>Location code</dt>
                  <dd className="mono">{location.code}</dd>
                </div>
                <div>
                  <dt>Building</dt>
                  <dd>{location.building}</dd>
                </div>
                <div>
                  <dt>Floor</dt>
                  <dd>{location.floor}</dd>
                </div>
                <div>
                  <dt>Room / area</dt>
                  <dd>{location.room}</dd>
                </div>
                <div>
                  <dt>Status</dt>
                  <dd>{location.active ? 'Active' : 'Inactive'}</dd>
                </div>
                <div>
                  <dt>Total tickets</dt>
                  <dd>{relatedTickets.length}</dd>
                </div>
              </dl>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Recent tickets here" />
            <CardBody>
              {relatedTickets.length === 0 ? (
                <p className="small muted">No tickets have been reported at this location yet.</p>
              ) : (
                <ul>
                  {relatedTickets.slice(0, 4).map((ticket) => (
                    <li key={ticket.id} className="ticket-list-item" style={{ padding: '8px 0' }}>
                      <div className="grow">
                        <Link to={`/admin/tickets/${ticket.id}`} className="small strong">
                          {ticket.title}
                        </Link>
                        <div className="xs muted">
                          {ticket.ticketNumber} · {timeAgo(ticket.updatedAt)}
                        </div>
                      </div>
                      <StatusBadge status={ticket.status} />
                    </li>
                  ))}
                </ul>
              )}
            </CardBody>
          </Card>

          <div className="callout warning">
            <QrCode size={17} aria-hidden="true" />
            <span>
              Keep the printed sticker readable and unobstructed. Damaged stickers should be reprinted
              from this page.
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
