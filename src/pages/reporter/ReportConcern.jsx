import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, CheckCircle2, Loader2, MapPin, Send } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { PageHeader } from '../../components/ui/PageHeader'
import { Card, CardHeader, CardBody } from '../../components/ui/Card'
import { Field, Select, Input, Textarea } from '../../components/ui/Field'
import { Button } from '../../components/ui/Button'
import { ImageUpload } from '../../features/files/ImageUpload'
import { SuccessIllustration } from '../../components/illustrations/Illustrations'
import { ticketPathFor } from '../../features/tickets/links'
import { resolveLocationInput } from '../../features/qr/qr'
import { MAX_UPLOAD_MB } from '../../lib/format'

const MIN_TITLE = 8
const MIN_DESCRIPTION = 20

export function ReportConcern() {
  const { state, currentUser, repo, notify } = useApp()
  const [params] = useSearchParams()
  const locationCode = params.get('location')

  const activeLocations = state.locations.filter((location) => location.active)
  const activeCategories = state.categories.filter((category) => category.active)

  const scanned = useMemo(() => {
    if (!locationCode) return null
    return resolveLocationInput(locationCode, {
      origin: window.location.origin,
      locations: state.locations,
    })
  }, [locationCode, state.locations])

  const [step, setStep] = useState('details')
  const [form, setForm] = useState({
    locationId: scanned?.status === 'ok' ? scanned.location.id : '',
    categoryId: '',
    title: '',
    description: '',
  })
  const [photo, setPhoto] = useState(null)
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const [createdTicket, setCreatedTicket] = useState(null)

  const update = (field) => (event) => {
    const value = event.target.value
    setForm((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  const validate = () => {
    const next = {}
    if (!form.locationId) next.locationId = 'Choose the campus location for this concern.'
    if (!form.categoryId) next.categoryId = 'Choose the category that fits best.'
    if (form.title.trim().length < MIN_TITLE) {
      next.title = `Add a title with at least ${MIN_TITLE} characters.`
    }
    if (form.description.trim().length < MIN_DESCRIPTION) {
      next.description = `Describe the concern in at least ${MIN_DESCRIPTION} characters.`
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const goToReview = () => {
    if (validate()) setStep('review')
  }

  const submit = async () => {
    if (!validate()) {
      setStep('details')
      return
    }
    setBusy(true)
    const outcome = await repo.submitReport({
      reporterId: currentUser.id,
      locationId: form.locationId,
      categoryId: form.categoryId,
      title: form.title,
      description: form.description,
      attachment: photo,
    }).then((ticket) => ({ ok: true, ticket })).catch((error) => ({ ok: false, error }))
    setBusy(false)
    if (outcome.ok) {
      setCreatedTicket(outcome.ticket)
      notify(`Report submitted — ${outcome.ticket.ticketNumber}`, 'success')
    } else {
      notify(outcome.error.message, 'error')
    }
  }

  const location = state.locations.find((l) => l.id === form.locationId)
  const category = state.categories.find((c) => c.id === form.categoryId)

  if (createdTicket) {
    return (
      <div className="stack-md" style={{ maxWidth: 720, marginInline: 'auto' }}>
        <Card>
          <CardBody>
            <div className="stack-md" style={{ alignItems: 'center', textAlign: 'center' }}>
              <div style={{ maxWidth: 220 }}>
                <SuccessIllustration />
              </div>
              <span className="badge badge-status-resolved">Report submitted</span>
              <h1 style={{ fontSize: 'var(--fs-2xl)' }}>Concern received</h1>
              <p className="muted" style={{ maxWidth: '52ch' }}>
                Your ticket <strong className="mono">{createdTicket.ticketNumber}</strong> was added to
                the shared queue. An administrator will review and assign it next.
              </p>
              <dl className="review-list" style={{ width: '100%', textAlign: 'left' }}>
                <div>
                  <dt>Concern</dt>
                  <dd>{createdTicket.title}</dd>
                </div>
                <div>
                  <dt>Location</dt>
                  <dd>{location?.facilityName}</dd>
                </div>
                <div>
                  <dt>Category</dt>
                  <dd>{category?.name}</dd>
                </div>
                <div>
                  <dt>Status</dt>
                  <dd>Submitted — awaiting administrator review</dd>
                </div>
              </dl>
              <div className="row" style={{ justifyContent: 'center' }}>
                <Link
                  to={ticketPathFor(currentUser.role, createdTicket.id)}
                  className="btn btn-primary"
                >
                  View ticket
                </Link>
                <Link to="/app/reports" className="btn btn-secondary">
                  My reports
                </Link>
                <Link to="/app/report" className="btn btn-ghost" onClick={() => {
                  setCreatedTicket(null)
                  setPhoto(null)
                  setStep('details')
                  setForm({ locationId: '', categoryId: '', title: '', description: '' })
                }}>
                  Report another
                </Link>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>
    )
  }

  return (
    <div className="stack-md">
      <PageHeader
        title="Report a campus concern"
        description="Give the maintenance team enough detail to find and fix the issue."
        actions={
          <Link to="/app/reports" className="btn btn-secondary">
            <ArrowLeft size={16} aria-hidden="true" />
            My reports
          </Link>
        }
      />

      <div className="report-layout">
        <Card>
          <CardHeader
            title={step === 'details' ? 'Concern details' : 'Review your report'}
            description={
              step === 'details'
                ? 'Fields marked * are required.'
                : 'Check everything before submitting. You can still go back to edit.'
            }
          />
          <CardBody className="stack-md">
            <div className="step-indicator" aria-label="Report progress">
              <span className={`step-pill ${step === 'details' ? 'active' : 'done'}`}>
                <span className="num">1</span> Details
              </span>
              <span className={`step-pill ${step === 'review' ? 'active' : ''}`}>
                <span className="num">2</span> Review &amp; submit
              </span>
            </div>

            {scanned && scanned.status !== 'ok' ? (
              <div className="callout warning" role="alert">
                <MapPin size={17} aria-hidden="true" />
                <div>
                  <strong>Scanned location not applied.</strong> {scanned.message} Choose a location
                  manually below.
                </div>
              </div>
            ) : null}

            {step === 'details' ? (
              <div className="form-grid">
                <Field
                  label="Campus location"
                  htmlFor="report-location"
                  error={errors.locationId}
                  required
                  className="span-2"
                  hint="Choose the exact room or facility. The QR code prefills this when scanned."
                >
                  <Select
                    id="report-location"
                    value={form.locationId}
                    onChange={update('locationId')}
                    aria-invalid={Boolean(errors.locationId)}
                  >
                    <option value="">Choose a location…</option>
                    {activeLocations.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.facilityName} — {item.building}, {item.floor}
                      </option>
                    ))}
                  </Select>
                </Field>

                {location ? (
                  <div className="location-match span-2">
                    <CheckCircle2 size={19} aria-hidden="true" />
                    <div>
                      <div className="small strong">{location.facilityName}</div>
                      <div className="xs muted">
                        {location.building} · {location.floor} · {location.room} ·{' '}
                        <span className="mono">{location.code}</span>
                      </div>
                    </div>
                  </div>
                ) : null}

                <Field label="Category" htmlFor="report-category" error={errors.categoryId} required className="span-2">
                  <Select
                    id="report-category"
                    value={form.categoryId}
                    onChange={update('categoryId')}
                    aria-invalid={Boolean(errors.categoryId)}
                  >
                    <option value="">Choose a category…</option>
                    {activeCategories.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name} — {item.responsibleDepartment}
                      </option>
                    ))}
                  </Select>
                </Field>

                <Field
                  label="Concern title"
                  htmlFor="report-title"
                  error={errors.title}
                  required
                  className="span-2"
                  hint={`${form.title.trim().length}/${MIN_TITLE} characters minimum`}
                >
                  <Input
                    id="report-title"
                    value={form.title}
                    onChange={update('title')}
                    placeholder="Example: Leaking faucet in Laboratory 201"
                    maxLength={90}
                    aria-invalid={Boolean(errors.title)}
                  />
                </Field>

                <Field
                  label="Description"
                  htmlFor="report-description"
                  error={errors.description}
                  required
                  className="span-2"
                  hint="What is wrong, where exactly, and how it affects campus use."
                >
                  <Textarea
                    id="report-description"
                    value={form.description}
                    onChange={update('description')}
                    rows={5}
                    maxLength={800}
                    placeholder="Describe the issue, when you noticed it and any safety concerns…"
                    aria-invalid={Boolean(errors.description)}
                  />
                </Field>

                <div className="span-2">
                  <ImageUpload
                    value={photo}
                    onChange={setPhoto}
                    label="Optional photo"
                    hint={`A photo helps administrators understand the concern. Maximum ${MAX_UPLOAD_MB} MB.`}
                  />
                </div>

                <div className="span-2 row" style={{ justifyContent: 'flex-end' }}>
                  <Button onClick={goToReview} size="lg">
                    Continue to review
                    <ArrowRight size={17} aria-hidden="true" />
                  </Button>
                </div>
              </div>
            ) : (
              <div className="stack-md">
                <dl className="review-list">
                  <div>
                    <dt>Location</dt>
                    <dd>
                      {location?.facilityName}
                      <span className="xs muted" style={{ display: 'block' }}>
                        {location?.building} · {location?.floor} · {location?.room} ·{' '}
                        {location?.code}
                      </span>
                    </dd>
                  </div>
                  <div>
                    <dt>Category</dt>
                    <dd>
                      {category?.name}
                      <span className="xs muted" style={{ display: 'block' }}>
                        Routed to {category?.responsibleDepartment}
                      </span>
                    </dd>
                  </div>
                  <div>
                    <dt>Title</dt>
                    <dd>{form.title}</dd>
                  </div>
                  <div>
                    <dt>Description</dt>
                    <dd className="wrap-anywhere" style={{ whiteSpace: 'pre-wrap' }}>
                      {form.description}
                    </dd>
                  </div>
                  <div>
                    <dt>Reporter</dt>
                    <dd>
                      {currentUser.name} ({currentUser.schoolOrEmployeeId})
                    </dd>
                  </div>
                  <div className="review-attachment">
                    <dt>Photo</dt>
                    <dd>
                      {photo ? (
                        <span className="stack-sm">
                          <img src={photo.previewUrl} alt={`Attachment preview ${photo.name}`} />
                          <span className="xs muted">{photo.name}</span>
                        </span>
                      ) : (
                        <span className="muted">No photo attached</span>
                      )}
                    </dd>
                  </div>
                </dl>
                <div className="callout">
                  <MapPin size={17} aria-hidden="true" />
                  <span>
                    Submitting creates a ticket in the shared queue. The reporter sees it in My
                    Reports immediately.
                  </span>
                </div>
                <div className="row" style={{ justifyContent: 'space-between' }}>
                  <Button variant="secondary" onClick={() => setStep('details')} disabled={busy}>
                    <ArrowLeft size={16} aria-hidden="true" />
                    Edit details
                  </Button>
                  <Button onClick={submit} size="lg" disabled={busy} aria-busy={busy}>
                    {busy ? <Loader2 size={17} className="spin" aria-hidden="true" /> : <Send size={17} aria-hidden="true" />}
                    {busy ? 'Submitting…' : 'Submit report'}
                  </Button>
                </div>
              </div>
            )}
          </CardBody>
        </Card>

        <div className="stack-md">
          <Card>
            <CardHeader title="Reporting tips" />
            <CardBody className="stack-sm">
              {[
                'Be specific: room number, floor and which fixture is affected.',
                'Describe any safety risk so the administrator can set the right priority.',
                'Use a photo when the issue is hard to describe in words.',
                'One concern per ticket keeps the timeline clear.',
              ].map((tip) => (
                <p key={tip} className="small muted row" style={{ gap: 8, alignItems: 'flex-start' }}>
                  <CheckCircle2 size={15} aria-hidden="true" style={{ color: 'var(--success)', flexShrink: 0, marginTop: 3 }} />
                  <span>{tip}</span>
                </p>
              ))}
            </CardBody>
          </Card>
          <div className="callout warning">
            <MapPin size={17} aria-hidden="true" />
            <div>
              <strong>Prototype only.</strong> Do not include real personal information, phone numbers
              or photos of people.
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
