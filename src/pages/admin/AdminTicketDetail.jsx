import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowLeft,
  BadgeCheck,
  CalendarClock,
  CheckCircle2,
  ImageIcon,
  MapPin,
  Phone,
  RotateCcw,
  UserPlus,
  UserRound,
  Video,
  Wrench,
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { useCall } from '../../features/calls/CallContext'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { EmptyState } from '../../components/ui/EmptyState'
import { StatusBadge, PriorityBadge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Field, Select, Textarea } from '../../components/ui/Field'
import { Modal } from '../../components/ui/Modal'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { TicketTimeline } from '../../features/tickets/TicketTimeline'
import { NoResultsIllustration } from '../../components/illustrations/Illustrations'
import { formatDateTime } from '../../lib/format'
import { PRIORITIES } from '../../services/workflow'

export function AdminTicketDetail() {
  const { id } = useParams()
  const {
    currentUser,
    state,
    getTicket,
    getLocation,
    getCategory,
    getUser,
    getActiveAssignment,
    attachmentsFor,
    updatesFor,
    repo,
    run,
  } = useApp()

  const ticket = getTicket(id)
  const { call, onlineUsers, startCall } = useCall()
  const [priority, setPriority] = useState(ticket?.priority ?? 'Medium')
  const [assignOpen, setAssignOpen] = useState(false)
  const [assigneeId, setAssigneeId] = useState('')
  const [assignNotes, setAssignNotes] = useState('')
  const [returnOpen, setReturnOpen] = useState(false)
  const [returnReason, setReturnReason] = useState('')
  const [closeOpen, setCloseOpen] = useState(false)
  const [busy, setBusy] = useState(false)

  if (!ticket) {
    return (
      <div className="card">
        <EmptyState
          illustration={<NoResultsIllustration />}
          title="Ticket not found"
          description="This demo ticket does not exist. It may have been removed by a data reset."
          action={
            <Link to="/admin/tickets" className="btn btn-primary">
              Back to all tickets
            </Link>
          }
        />
      </div>
    )
  }

  const location = getLocation(ticket.locationId)
  const category = getCategory(ticket.categoryId)
  const reporter = getUser(ticket.reporterId)
  const assignment = getActiveAssignment(ticket.id)
  const assignee = assignment ? getUser(assignment.personnelId) : null
  const personnel = state.users.filter((user) => user.role === 'personnel')
  const reportPhotos = attachmentsFor(ticket.id, 'report')
  const evidence = attachmentsFor(ticket.id, 'resolution')
  const updates = updatesFor(ticket.id)
  const resolutionUpdate = [...updates].reverse().find((update) => update.newStatus === 'Resolved')

  const canReview = ticket.status === 'Submitted'
  const canAssign = ['Submitted', 'Under Review', 'Assigned'].includes(ticket.status)
  const canVerify = ticket.status === 'Resolved'
  const isClosed = ticket.status === 'Closed'

  const handleReview = async () => {
    setBusy(true)
    await run(
      () => repo.reviewTicket(ticket.id, { actorId: currentUser.id, priority, notes: `Priority set to ${priority}.` }),
      'Ticket moved to Under Review.',
    )
    setBusy(false)
  }

  const handlePriority = async () => {
    setBusy(true)
    await run(
      () => repo.updatePriority(ticket.id, { actorId: currentUser.id, priority }),
      `Priority updated to ${priority}.`,
    )
    setBusy(false)
  }

  const openAssign = () => {
    setAssigneeId(assignment?.personnelId ?? '')
    setAssignNotes('')
    setAssignOpen(true)
  }

  const handleAssign = async () => {
    if (!assigneeId) return
    setBusy(true)
    const outcome = await run(
      () =>
        repo.assignTicket(ticket.id, {
          actorId: currentUser.id,
          personnelId: assigneeId,
          notes: assignNotes,
        }),
      assignment ? 'Ticket reassigned.' : 'Ticket assigned.',
    )
    setBusy(false)
    if (outcome.ok) setAssignOpen(false)
  }

  const handleReturn = async () => {
    setBusy(true)
    const outcome = await run(
      () => repo.returnForWork(ticket.id, { actorId: currentUser.id, reason: returnReason }),
      'Ticket returned for additional work.',
    )
    setBusy(false)
    if (outcome.ok) {
      setReturnOpen(false)
      setReturnReason('')
    }
  }

  const handleClose = async () => {
    setBusy(true)
    const outcome = await run(
      () => repo.closeTicket(ticket.id, { actorId: currentUser.id }),
      'Resolution verified. Ticket closed.',
    )
    setBusy(false)
    if (outcome.ok) setCloseOpen(false)
  }

  return (
    <div className="stack-md">
      <div className="row">
        <Link to="/admin/tickets" className="btn btn-ghost btn-sm">
          <ArrowLeft size={16} aria-hidden="true" />
          All tickets
        </Link>
        <span className="xs muted mono">{ticket.ticketNumber}</span>
      </div>

      <div className="row-between" style={{ alignItems: 'flex-start' }}>
        <div>
          <h1 style={{ fontSize: 'clamp(1.4rem, 3vw, 1.9rem)' }}>{ticket.title}</h1>
          <p className="small muted" style={{ marginTop: 4 }}>
            Reported {formatDateTime(ticket.createdAt)} by {reporter?.name} · last updated{' '}
            {formatDateTime(ticket.updatedAt)}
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
            <CardHeader title="Concern" description={`${category?.name} · ${category?.responsibleDepartment}`} />
            <CardBody className="stack-md">
              <p className="wrap-anywhere" style={{ whiteSpace: 'pre-wrap' }}>
                {ticket.description}
              </p>
              {reportPhotos.length ? (
                <div>
                  <h3 className="small strong" style={{ marginBottom: 8 }}>
                    <ImageIcon size={15} aria-hidden="true" style={{ verticalAlign: -2 }} /> Reporter photo
                  </h3>
                  <div className="row">
                    {reportPhotos.map((photo) => (
                      <a key={photo.id} href={photo.previewUrl} target="_blank" rel="noreferrer" className="file-preview">
                        <img src={photo.previewUrl} alt={`Reporter attachment ${photo.name}`} />
                        <span className="xs">{photo.name}</span>
                      </a>
                    ))}
                  </div>
                </div>
              ) : null}
            </CardBody>
          </Card>

          {canVerify || isClosed ? (
            <Card>
              <CardHeader
                title="Resolution & verification"
                description="Submitted by the assigned service personnel."
              />
              <CardBody className="stack-md">
                {resolutionUpdate ? (
                  <div>
                    <h3 className="small strong">Resolution notes</h3>
                    <p className="small muted" style={{ marginTop: 4 }}>
                      {resolutionUpdate.notes}
                    </p>
                    <p className="xs muted" style={{ marginTop: 4 }}>
                      {getUser(resolutionUpdate.actorId)?.name} · {formatDateTime(resolutionUpdate.createdAt)}
                    </p>
                  </div>
                ) : (
                  <p className="small muted">No resolution notes recorded.</p>
                )}
                {evidence.length ? (
                  <div className="row" style={{ alignItems: 'flex-start' }}>
                    {evidence.map((photo) => (
                      <a key={photo.id} href={photo.previewUrl} target="_blank" rel="noreferrer" className="stack-sm" style={{ maxWidth: 260 }}>
                        <img
                          src={photo.previewUrl}
                          alt={`Completion evidence ${photo.name}`}
                          style={{ borderRadius: 'var(--r-md)', border: '1px solid var(--border)' }}
                        />
                        <span className="xs muted">{photo.name}</span>
                      </a>
                    ))}
                  </div>
                ) : (
                  <div className="callout danger">
                    <AlertTriangle size={17} aria-hidden="true" />
                    <span>No completion photo is attached, so this ticket cannot be closed.</span>
                  </div>
                )}
                {canVerify ? (
                  <div className="row">
                    <Button onClick={() => setCloseOpen(true)} disabled={!evidence.length}>
                      <BadgeCheck size={17} aria-hidden="true" />
                      Verify &amp; close
                    </Button>
                    <Button variant="secondary" onClick={() => setReturnOpen(true)}>
                      <RotateCcw size={17} aria-hidden="true" />
                      Return for additional work
                    </Button>
                  </div>
                ) : null}
                {isClosed ? (
                  <div className="callout success">
                    <CheckCircle2 size={17} aria-hidden="true" />
                    <span>Closed on {formatDateTime(ticket.closedAt)} after administrator verification.</span>
                  </div>
                ) : null}
              </CardBody>
            </Card>
          ) : null}

          <Card>
            <CardHeader title="Audit timeline" description="Every transition, note and verification event." />
            <CardBody>
              <TicketTimeline ticketId={ticket.id} />
            </CardBody>
          </Card>
        </div>

        <div className="detail-side">
          <Card>
            <CardHeader title="Workflow actions" />
            <CardBody className="stack-sm">
              {canReview ? (
                <div className="panel stack-sm">
                  <strong className="small">Review this concern</strong>
                  <p className="xs muted">Set a priority and mark the ticket as under review.</p>
                  <Field label="Priority" htmlFor="review-priority">
                    <Select id="review-priority" value={priority} onChange={(event) => setPriority(event.target.value)}>
                      {PRIORITIES.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Button onClick={handleReview} disabled={busy} size="sm">
                    Start review
                  </Button>
                </div>
              ) : null}

              <div className="row-between">
                <span className="small muted">Assigned personnel</span>
                <span className="small strong">{assignee?.name ?? 'Unassigned'}</span>
              </div>
              {assignment ? (
                <div className="xs muted">
                  Since {formatDateTime(assignment.assignedAt)} · {assignee?.courseOrDepartment}
                </div>
              ) : null}
              <Button variant="secondary" onClick={openAssign} disabled={!canAssign || busy} size="sm">
                <UserPlus size={16} aria-hidden="true" />
                {assignment ? 'Reassign ticket' : 'Assign personnel'}
              </Button>
              {assignee ? (
                <div className="row" style={{ gap: 8 }}>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="grow"
                    disabled={call.status !== 'idle' || !onlineUsers.has(assignee.id) || Boolean(onlineUsers.get(assignee.id)?.busy)}
                    onClick={() => startCall(assignee, { mode: 'audio', ticket })}
                    title={onlineUsers.has(assignee.id) ? `Voice call ${assignee.name}` : `${assignee.name} is offline`}
                  >
                    <Phone size={15} aria-hidden="true" />
                    Call staff
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={call.status !== 'idle' || !onlineUsers.has(assignee.id) || Boolean(onlineUsers.get(assignee.id)?.busy)}
                    onClick={() => startCall(assignee, { mode: 'video', ticket })}
                    title={onlineUsers.has(assignee.id) ? `Video call ${assignee.name}` : `${assignee.name} is offline`}
                    aria-label={`Video call ${assignee.name}`}
                  >
                    <Video size={15} aria-hidden="true" />
                  </Button>
                </div>
              ) : null}
              {!canAssign ? (
                <p className="xs muted">
                  Assignment is locked once work begins. The current step is {ticket.status}.
                </p>
              ) : null}
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Priority" />
            <CardBody className="stack-sm">
              <div className="row-between">
                <span className="small muted">Current</span>
                <PriorityBadge priority={ticket.priority} />
              </div>
              <Field label="Change priority" htmlFor="ticket-priority">
                <Select
                  id="ticket-priority"
                  value={priority}
                  onChange={(event) => setPriority(event.target.value)}
                  disabled={isClosed}
                >
                  {PRIORITIES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </Select>
              </Field>
              <Button
                variant="secondary"
                size="sm"
                onClick={handlePriority}
                disabled={isClosed || busy || priority === ticket.priority}
              >
                Update priority
              </Button>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Reporter" />
            <CardBody className="stack-sm">
              <div className="small strong">
                <UserRound size={15} aria-hidden="true" style={{ verticalAlign: -2 }} /> {reporter?.name}
              </div>
              <div className="xs muted">{reporter?.schoolOrEmployeeId} · {reporter?.courseOrDepartment}</div>
              <div className="xs muted wrap-anywhere">{reporter?.email}</div>
            </CardBody>
          </Card>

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
              {location ? (
                <Link to={`/admin/locations/${location.id}/qr`} className="xs">
                  View location QR signage
                </Link>
              ) : null}
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Dates" />
            <CardBody>
              <dl className="review-list">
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
                <div>
                  <dt>Ticket</dt>
                  <dd className="mono">{ticket.ticketNumber}</dd>
                </div>
              </dl>
            </CardBody>
          </Card>

          {!canAssign && !canVerify && !canReview && !isClosed ? (
            <div className="callout">
              <Wrench size={17} aria-hidden="true" />
              <span>
                Work is in progress. The assigned personnel will submit resolution evidence before the
                ticket returns to you for verification.
              </span>
            </div>
          ) : null}
        </div>
      </div>

      <Modal
        open={assignOpen}
        onClose={() => !busy && setAssignOpen(false)}
        title={assignment ? 'Reassign this ticket' : 'Assign service personnel'}
        description="Only active demo personnel can be assigned. The reporter and assignee are notified."
        labelledBy="assign-title"
        footer={
          <>
            <Button variant="secondary" onClick={() => setAssignOpen(false)} disabled={busy}>
              Cancel
            </Button>
            <Button onClick={handleAssign} disabled={!assigneeId || busy}>
              {busy ? 'Saving…' : assignment ? 'Reassign' : 'Assign'}
            </Button>
          </>
        }
      >
        <div className="stack-sm">
          <Field label="Personnel" htmlFor="assign-personnel" required>
            <Select id="assign-personnel" value={assigneeId} onChange={(event) => setAssigneeId(event.target.value)}>
              <option value="">Choose personnel…</option>
              {personnel.map((person) => {
                const active = state.assignments.filter((a) => a.personnelId === person.id && a.active).length
                return (
                  <option key={person.id} value={person.id}>
                    {person.name} — {person.courseOrDepartment} ({active} active)
                  </option>
                )
              })}
            </Select>
          </Field>
          <Field label="Assignment note (optional)" htmlFor="assign-notes">
            <Textarea
              id="assign-notes"
              rows={3}
              value={assignNotes}
              onChange={(event) => setAssignNotes(event.target.value)}
              placeholder="Bring the spare outlet and test the circuit."
            />
          </Field>
        </div>
      </Modal>

      <Modal
        open={returnOpen}
        onClose={() => !busy && setReturnOpen(false)}
        title="Return for additional work"
        description="The ticket returns to In Progress with your reason in the timeline."
        labelledBy="return-title"
        footer={
          <>
            <Button variant="secondary" onClick={() => setReturnOpen(false)} disabled={busy}>
              Cancel
            </Button>
            <Button onClick={handleReturn} disabled={busy || returnReason.trim().length < 10}>
              {busy ? 'Returning…' : 'Return ticket'}
            </Button>
          </>
        }
      >
        <Field
          label="Reason for return"
          htmlFor="return-reason"
          required
          error={returnReason.length > 0 && returnReason.trim().length < 10 ? 'Use at least 10 characters.' : ''}
          hint="Be specific so the personnel knows what to redo."
        >
          <Textarea
            id="return-reason"
            rows={4}
            value={returnReason}
            onChange={(event) => setReturnReason(event.target.value)}
            placeholder="The completion photo does not show the repaired fixture. Please re-check and upload a clearer photo."
          />
        </Field>
      </Modal>

      <ConfirmDialog
        open={closeOpen}
        title="Verify and close this ticket?"
        description="Closing is final for this demo ticket. The reporter and assignee are notified."
        confirmLabel="Verify & close"
        tone="primary"
        busy={busy}
        onConfirm={handleClose}
        onCancel={() => setCloseOpen(false)}
      >
        <div className="callout success">
          <BadgeCheck size={18} aria-hidden="true" />
          <div>
            <strong>Resolution evidence checked.</strong> The completion photo and resolution notes are
            attached to {ticket.ticketNumber}.
          </div>
        </div>
      </ConfirmDialog>
    </div>
  )
}
