import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  MapPin,
  Phone,
  Play,
  Send,
  StickyNote,
  UserRound,
  Video,
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { useCall } from '../../features/calls/CallContext'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { EmptyState } from '../../components/ui/EmptyState'
import { StatusBadge, PriorityBadge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Field, Textarea } from '../../components/ui/Field'
import { ImageUpload } from '../../features/files/ImageUpload'
import { TicketTimeline } from '../../features/tickets/TicketTimeline'
import {
  EmptyTasksIllustration,
  NoResultsIllustration,
  AllDoneIllustration,
} from '../../components/illustrations/Illustrations'
import { MAX_UPLOAD_MB, formatDateTime } from '../../lib/format'

export function PersonnelTaskDetail() {
  const { id } = useParams()
  const {
    currentUser,
    getTicket,
    getLocation,
    getCategory,
    getUser,
    state,
    repo,
    run,
    attachmentsFor,
  } = useApp()

  const ticket = getTicket(id)
  const { call, contacts: adminContacts, onlineUsers, startCall } = useCall()
  const [note, setNote] = useState('')
  const [resolutionNotes, setResolutionNotes] = useState('')
  const [evidence, setEvidence] = useState(null)
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)

  if (!ticket) {
    return (
      <div className="card">
        <EmptyState
          illustration={<NoResultsIllustration />}
          title="Task not found"
          description="This task does not exist. It may have been removed."
          action={
            <Link to="/personnel/tasks" className="btn btn-primary">
              Back to my tasks
            </Link>
          }
        />
      </div>
    )
  }

  const assignment = state.assignments.filter(a => a.ticketId === ticket.id).at(-1)
  if (!assignment || assignment.personnelId !== currentUser.id) {
    return (
      <div className="card">
        <EmptyState
          illustration={<EmptyTasksIllustration />}
          title="This task is not assigned to you"
          description="Personnel only see work assigned to their own account."
          action={
            <Link to="/personnel/tasks" className="btn btn-primary">
              Back to my tasks
            </Link>
          }
        />
      </div>
    )
  }

  const location = getLocation(ticket.locationId)
  const category = getCategory(ticket.categoryId)
  const reporter = getUser(ticket.reporterId)
  const reportPhotos = attachmentsFor(ticket.id, 'report')
  const evidencePhotos = attachmentsFor(ticket.id, 'resolution')
  const isActive = ['Assigned', 'In Progress'].includes(ticket.status)
  const preferredAdmin =
    adminContacts.find((u) => u.id === assignment.assignedBy && onlineUsers.has(u.id)) ??
    adminContacts.find((u) => onlineUsers.has(u.id)) ??
    adminContacts.find((u) => u.id === assignment.assignedBy) ??
    adminContacts[0] ??
    null
  const adminOnline = Boolean(preferredAdmin && onlineUsers.has(preferredAdmin.id))
  const adminBusy = Boolean(preferredAdmin && onlineUsers.get(preferredAdmin.id)?.busy)

  const startWork = async () => {
    setBusy(true)
    await run(() => repo.startWork(ticket.id, { actorId: currentUser.id }), 'Work started on this task.')
    setBusy(false)
  }

  const addNote = async (event) => {
    event.preventDefault()
    setBusy(true)
    const outcome = await run(
      () => repo.addWorkNote(ticket.id, { actorId: currentUser.id, notes: note }),
      'Work note added to the timeline.',
    )
    setBusy(false)
    if (outcome.ok) setNote('')
  }

  const submitResolution = async (event) => {
    event.preventDefault()
    const nextErrors = {}
    if (resolutionNotes.trim().length < 15) {
      nextErrors.notes = 'Describe the completed work in at least 15 characters.'
    }
    if (!evidence) nextErrors.evidence = 'Attach one completion photo for verification.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return
    setBusy(true)
    const outcome = await run(
      () =>
        repo.submitResolution(ticket.id, {
          actorId: currentUser.id,
          notes: resolutionNotes,
          attachment: evidence,
        }),
      'Resolution submitted for administrator verification.',
    )
    setBusy(false)
    if (outcome.ok) {
      setResolutionNotes('')
      setEvidence(null)
    } else if (outcome.error?.fieldErrors) {
      setErrors(outcome.error.fieldErrors)
    }
  }

  return (
    <div className="stack-md">
      <div className="row">
        <Link to="/personnel/tasks" className="btn btn-ghost btn-sm">
          <ArrowLeft size={16} aria-hidden="true" />
          My tasks
        </Link>
        <span className="xs muted mono">{ticket.ticketNumber}</span>
      </div>

      <div className="row-between" style={{ alignItems: 'flex-start' }}>
        <div>
          <h1 style={{ fontSize: 'clamp(1.4rem, 3vw, 1.9rem)' }}>{ticket.title}</h1>
          <p className="small muted" style={{ marginTop: 4 }}>
            Assigned {formatDateTime(assignment.assignedAt)} · updated {formatDateTime(ticket.updatedAt)}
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
            <CardHeader title="Reported concern" description={`From ${reporter?.name ?? 'a reporter'}`} />
            <CardBody className="stack-md">
              <p className="wrap-anywhere" style={{ whiteSpace: 'pre-wrap' }}>
                {ticket.description}
              </p>
              {reportPhotos.length ? (
                <div className="row">
                  {reportPhotos.map((photo) => (
                    <a key={photo.id} href={photo.previewUrl} target="_blank" rel="noreferrer" className="file-preview">
                      <img src={photo.previewUrl} alt={`Reporter attachment ${photo.name}`} />
                      <span className="xs">{photo.name}</span>
                    </a>
                  ))}
                </div>
              ) : null}
            </CardBody>
          </Card>

          {ticket.status === 'Assigned' ? (
            <Card>
              <CardBody className="stack-sm">
                <h3>Ready to begin?</h3>
                <p className="small muted">
                  Starting work moves this ticket to In Progress and notifies the reporter.
                </p>
                <div className="row">
                  <Button onClick={startWork} disabled={busy}>
                    <Play size={17} aria-hidden="true" />
                    {busy ? 'Starting…' : 'Start work'}
                  </Button>
                </div>
              </CardBody>
            </Card>
          ) : null}

          {ticket.status === 'In Progress' ? (
            <>
              <Card>
                <CardHeader title="Add a work note" description="Timestamped in the shared timeline." />
                <CardBody>
                  <form className="stack-sm" onSubmit={addNote}>
                    <Field label="Work note" htmlFor="work-note">
                      <Textarea
                        id="work-note"
                        rows={3}
                        value={note}
                        onChange={(event) => setNote(event.target.value)}
                        placeholder="Parts ordered, valve replaced, testing in progress…"
                        maxLength={500}
                      />
                    </Field>
                    <div className="row" style={{ justifyContent: 'flex-end' }}>
                      <Button type="submit" variant="secondary" disabled={busy || note.trim().length < 5}>
                        <StickyNote size={16} aria-hidden="true" />
                        Add note
                      </Button>
                    </div>
                  </form>
                </CardBody>
              </Card>

              <Card>
                <CardHeader
                  title="Submit resolution"
                  description="A completion note and photo are required for administrator verification."
                />
                <CardBody>
                  <form className="stack-md" onSubmit={submitResolution}>
                    <Field
                      label="Resolution notes"
                      htmlFor="resolution-notes"
                      error={errors.notes}
                      required
                      hint="Explain what was repaired, replaced or cleaned and how it was tested."
                    >
                      <Textarea
                        id="resolution-notes"
                        rows={4}
                        value={resolutionNotes}
                        onChange={(event) => setResolutionNotes(event.target.value)}
                        aria-invalid={Boolean(errors.notes)}
                        placeholder="Replaced the outlet, tested the circuit and confirmed the equipment powers on."
                      />
                    </Field>
                    <ImageUpload
                      value={evidence}
                      onChange={setEvidence}
                      label="Completion photo"
                      error={errors.evidence}
                      hint={`Required. Show the completed work. Maximum ${MAX_UPLOAD_MB} MB.`}
                    />
                    <div className="row" style={{ justifyContent: 'flex-end' }}>
                      <Button type="submit" disabled={busy}>
                        <Send size={17} aria-hidden="true" />
                        {busy ? 'Submitting…' : 'Submit resolution'}
                      </Button>
                    </div>
                  </form>
                </CardBody>
              </Card>
            </>
          ) : null}

          {ticket.status === 'Resolved' ? (
            <div className="callout success">
              <CheckCircle2 size={18} aria-hidden="true" />
              <div>
                <strong>Resolution submitted.</strong> Waiting for administrator verification. You
                cannot close this ticket yourself.
              </div>
            </div>
          ) : null}

          {ticket.status === 'Closed' ? (
            <div className="row" style={{ gap: 'var(--sp-4)', alignItems: 'center' }}>
              <div style={{ width: 160 }}>
                <AllDoneIllustration />
              </div>
              <div>
                <h3>Task completed</h3>
                <p className="small muted">
                  This ticket was verified and closed by an administrator on{' '}
                  {formatDateTime(ticket.closedAt)}.
                </p>
              </div>
            </div>
          ) : null}

          {evidencePhotos.length ? (
            <Card>
              <CardHeader title="Submitted completion evidence" />
              <CardBody>
                <div className="row">
                  {evidencePhotos.map((photo) => (
                    <a key={photo.id} href={photo.previewUrl} target="_blank" rel="noreferrer" className="stack-sm" style={{ maxWidth: 240 }}>
                      <img
                        src={photo.previewUrl}
                        alt={`Completion evidence ${photo.name}`}
                        style={{ borderRadius: 'var(--r-md)', border: '1px solid var(--border)' }}
                      />
                      <span className="xs muted">{photo.name}</span>
                    </a>
                  ))}
                </div>
              </CardBody>
            </Card>
          ) : null}

          <Card>
            <CardHeader title="Task timeline" />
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
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Task facts" />
            <CardBody>
              <dl className="review-list">
                <div>
                  <dt>Category</dt>
                  <dd>{category?.name}</dd>
                </div>
                <div>
                  <dt>
                    <UserRound size={14} aria-hidden="true" style={{ verticalAlign: -2 }} /> Reported by
                  </dt>
                  <dd>{reporter?.name}</dd>
                </div>
                <div>
                  <dt>Priority</dt>
                  <dd>
                    <PriorityBadge priority={ticket.priority} />
                  </dd>
                </div>
                <div>
                  <dt>Created</dt>
                  <dd>{formatDateTime(ticket.createdAt)}</dd>
                </div>
                {ticket.resolvedAt ? (
                  <div>
                    <dt>Resolved</dt>
                    <dd>{formatDateTime(ticket.resolvedAt)}</dd>
                  </div>
                ) : null}
              </dl>
            </CardBody>
          </Card>

          {preferredAdmin ? (
            <Card>
              <CardHeader title="Contact administrator" />
              <CardBody className="stack-sm">
                <div className="row-between">
                  <span className="small strong">{preferredAdmin.name}</span>
                  <span className={`presence-pill ${adminBusy ? 'busy' : adminOnline ? 'online' : 'offline'}`}>
                    <span className="presence-dot" aria-hidden="true" />
                    {adminBusy ? 'In a call' : adminOnline ? 'Online' : 'Offline'}
                  </span>
                </div>
                <div className="row" style={{ gap: 8 }}>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="grow"
                    disabled={call.status !== 'idle' || !adminOnline || adminBusy}
                    onClick={() => startCall(preferredAdmin, { mode: 'audio', ticket })}
                  >
                    <Phone size={15} aria-hidden="true" />
                    Voice call
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    disabled={call.status !== 'idle' || !adminOnline || adminBusy}
                    onClick={() => startCall(preferredAdmin, { mode: 'video', ticket })}
                    aria-label={`Video call ${preferredAdmin.name}`}
                  >
                    <Video size={15} aria-hidden="true" />
                  </Button>
                </div>
              </CardBody>
            </Card>
          ) : null}

          {isActive ? (
            <div className="callout warning">
              <AlertTriangle size={17} aria-hidden="true" />
              <span>
                Only administrators can reassign, verify or close tickets. Focus on notes and
                evidence here.
              </span>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}
