import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  CalendarClock,
  ImageIcon,
  MapPin,
  Tag,
  TriangleAlert,
  UserRound,
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { EmptyState } from '../../components/ui/EmptyState'
import { StatusBadge, PriorityBadge } from '../../components/ui/Badge'
import { TicketTimeline } from '../../features/tickets/TicketTimeline'
import { NoResultsIllustration, SuccessIllustration } from '../../components/illustrations/Illustrations'
import { formatDateTime } from '../../lib/format'

export function ReportDetail() {
  const { id } = useParams()
  const { currentUser, getTicket, getLocation, getCategory, getUser, getActiveAssignment, attachmentsFor } = useApp()
  const ticket = getTicket(id)

  if (!ticket) {
    return (
      <div className="card">
        <EmptyState
          illustration={<NoResultsIllustration />}
          title="Report not found"
          description="This demo ticket does not exist. It may have been removed by a data reset."
          action={
            <Link to="/app/reports" className="btn btn-primary">
              Back to my reports
            </Link>
          }
        />
      </div>
    )
  }

  if (ticket.reporterId !== currentUser.id) {
    return (
      <div className="card">
        <EmptyState
          illustration={<NoResultsIllustration />}
          title="This report belongs to another reporter"
          description="In this demo, reporters can only open their own tickets. Use the demo role switcher or open your own reports."
          action={
            <Link to="/app/reports" className="btn btn-primary">
              Back to my reports
            </Link>
          }
        />
      </div>
    )
  }

  const location = getLocation(ticket.locationId)
  const category = getCategory(ticket.categoryId)
  const assignment = getActiveAssignment(ticket.id)
  const personnel = assignment ? getUser(assignment.personnelId) : null
  const reportPhotos = attachmentsFor(ticket.id, 'report')
  const evidence = attachmentsFor(ticket.id, 'resolution')

  return (
    <div className="stack-md">
      <div className="row">
        <Link to="/app/reports" className="btn btn-ghost btn-sm">
          <ArrowLeft size={16} aria-hidden="true" />
          My reports
        </Link>
        <span className="xs muted mono">{ticket.ticketNumber}</span>
      </div>

      <div className="row-between" style={{ alignItems: 'flex-start' }}>
        <div>
          <h1 style={{ fontSize: 'clamp(1.4rem, 3vw, 1.9rem)' }}>{ticket.title}</h1>
          <p className="small muted" style={{ marginTop: 4 }}>
            Submitted {formatDateTime(ticket.createdAt)} · last updated {formatDateTime(ticket.updatedAt)}
          </p>
        </div>
        <div className="row">
          <StatusBadge status={ticket.status} />
          <PriorityBadge priority={ticket.priority} />
        </div>
      </div>

      <div className="detail-grid">
        <div className="stack-md">
          <Card>
            <CardHeader title="Concern details" />
            <CardBody className="stack-md">
              <p className="wrap-anywhere" style={{ whiteSpace: 'pre-wrap' }}>
                {ticket.description}
              </p>
              {reportPhotos.length ? (
                <div>
                  <h3 className="small strong" style={{ marginBottom: 8 }}>
                    <ImageIcon size={15} aria-hidden="true" style={{ verticalAlign: -2 }} /> Your photo
                  </h3>
                  <div className="row">
                    {reportPhotos.map((photo) => (
                      <a
                        key={photo.id}
                        href={photo.previewUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="file-preview"
                      >
                        <img src={photo.previewUrl} alt={`Report attachment ${photo.name}`} />
                        <span className="small">{photo.name}</span>
                      </a>
                    ))}
                  </div>
                </div>
              ) : null}
            </CardBody>
          </Card>

          {ticket.status === 'Resolved' || ticket.status === 'Closed' ? (
            <Card>
              <CardHeader
                title="Resolution evidence"
                description={
                  ticket.status === 'Resolved'
                    ? 'Submitted by service personnel — awaiting administrator verification.'
                    : 'Verified by the administrator before closure.'
                }
              />
              <CardBody>
                {evidence.length ? (
                  <div className="row" style={{ alignItems: 'flex-start' }}>
                    {evidence.map((item) => (
                      <a
                        key={item.id}
                        href={item.previewUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="stack-sm"
                        style={{ maxWidth: 280 }}
                      >
                        <img
                          src={item.previewUrl}
                          alt={`Completion evidence for ${ticket.ticketNumber}`}
                          style={{ borderRadius: 'var(--r-md)', border: '1px solid var(--border)' }}
                        />
                        <span className="xs muted">{item.name}</span>
                      </a>
                    ))}
                  </div>
                ) : (
                  <p className="muted small">No completion photo attached yet.</p>
                )}
              </CardBody>
            </Card>
          ) : null}

          <Card>
            <CardHeader title="Status timeline" description="Every change is timestamped in Philippine time." />
            <CardBody>
              <TicketTimeline ticketId={ticket.id} />
            </CardBody>
          </Card>
        </div>

        <div className="detail-side">
          <Card>
            <CardHeader title="Location" />
            <CardBody className="stack-sm">
              <div className="small strong">
                <MapPin size={15} aria-hidden="true" style={{ verticalAlign: -2, color: 'var(--blue)' }} />{' '}
                {location?.facilityName}
              </div>
              <div className="small muted">
                {location?.building} · {location?.floor} · {location?.room}
              </div>
              <span className="badge badge-soft badge-no-dot mono">{location?.code}</span>
              {ticket.status === 'Submitted' ? (
                <Link to={`/app/scan`} className="xs">
                  Rescan this location QR
                </Link>
              ) : null}
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Ticket facts" />
            <CardBody>
              <dl className="review-list">
                <div>
                  <dt>
                    <Tag size={14} aria-hidden="true" style={{ verticalAlign: -2 }} /> Category
                  </dt>
                  <dd>{category?.name}</dd>
                </div>
                <div>
                  <dt>
                    <UserRound size={14} aria-hidden="true" style={{ verticalAlign: -2 }} /> Assigned to
                  </dt>
                  <dd>{personnel ? personnel.name : 'Not assigned yet'}</dd>
                </div>
                <div>
                  <dt>
                    <CalendarClock size={14} aria-hidden="true" style={{ verticalAlign: -2 }} /> Created
                  </dt>
                  <dd>{formatDateTime(ticket.createdAt)}</dd>
                </div>
                {ticket.resolvedAt ? (
                  <div>
                    <dt>Resolved</dt>
                    <dd>{formatDateTime(ticket.resolvedAt)}</dd>
                  </div>
                ) : null}
                {ticket.closedAt ? (
                  <div>
                    <dt>Closed</dt>
                    <dd>{formatDateTime(ticket.closedAt)}</dd>
                  </div>
                ) : null}
              </dl>
            </CardBody>
          </Card>

          {ticket.status === 'Submitted' || ticket.status === 'Under Review' ? (
            <div className="callout">
              <TriangleAlert size={17} aria-hidden="true" />
              <span>
                Your report is in the queue. An administrator will set its priority and assign
                service personnel.
              </span>
            </div>
          ) : null}

          {ticket.status === 'Closed' ? (
            <Card>
              <CardBody>
                <div className="center stack-sm" style={{ alignItems: 'center' }}>
                  <div style={{ maxWidth: 190 }}>
                    <SuccessIllustration />
                  </div>
                  <strong className="small">This concern is closed</strong>
                  <p className="xs muted">
                    Thank you for reporting. The resolved work stays available in your report history.
                  </p>
                </div>
              </CardBody>
            </Card>
          ) : null}
        </div>
      </div>
    </div>
  )
}
