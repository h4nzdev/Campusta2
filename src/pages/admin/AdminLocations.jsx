import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Loader2, Pencil, Plus, QrCode, Search, Trash2 } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { PageHeader } from '../../components/ui/PageHeader'
import { SearchInput, Field, Input, Select, Textarea } from '../../components/ui/Field'
import { Button } from '../../components/ui/Button'
import { Modal } from '../../components/ui/Modal'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { EmptyState } from '../../components/ui/EmptyState'
import { SoftBadge } from '../../components/ui/Badge'
import { NoResultsIllustration, AboutIllustration } from '../../components/illustrations/Illustrations'
import { formatDateTime } from '../../lib/format'

const EMPTY_FORM = {
  id: '',
  code: '',
  facilityName: '',
  building: '',
  floor: '',
  room: '',
  active: true,
}

export function AdminLocations() {
  const { state, repo, notify, run } = useApp()
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)
  const [toggleBusy, setToggleBusy] = useState(false)
  const [deleteBusy, setDeleteBusy] = useState(false)
  const [confirmTarget, setConfirmTarget] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleteError, setDeleteError] = useState('')
  const anyBusy = busy || toggleBusy || deleteBusy

  const filtered = state.locations
    .filter((location) =>
      `${location.code} ${location.facilityName} ${location.building} ${location.floor} ${location.room}`
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
    )
    .sort((a, b) => Number(b.active) - Number(a.active) || a.code.localeCompare(b.code))

  const openTicketsFor = (locationId) =>
    state.tickets.filter((ticket) => ticket.locationId === locationId && ticket.status !== 'Closed').length

  const ticketsFor = (locationId) =>
    state.tickets.filter((ticket) => ticket.locationId === locationId).length

  const openCreate = () => {
    setForm({ ...EMPTY_FORM, code: 'USPF-' })
    setFormError('')
    setModalOpen(true)
  }

  const openEdit = (location) => {
    setForm({
      id: location.id,
      code: location.code,
      facilityName: location.facilityName,
      building: location.building,
      floor: location.floor,
      room: location.room,
      active: location.active,
    })
    setFormError('')
    setModalOpen(true)
  }

  const update = (field) => (event) => {
    const value = field === 'active' ? event.target.checked : event.target.value
    setForm((prev) => ({ ...prev, [field]: value }))
    setFormError('')
  }

  const save = async () => {
    setBusy(true)
    setFormError('')
    try {
      await repo.saveLocation({
        id: form.id || undefined,
        code: form.code,
        facilityName: form.facilityName,
        building: form.building,
        floor: form.floor,
        room: form.room,
        active: form.active,
      })
      notify(form.id ? 'Location updated.' : 'Location created.', 'success')
      setModalOpen(false)
    } catch (error) {
      setFormError(error.message)
    } finally {
      setBusy(false)
    }
  }

  const toggleActive = async () => {
    if (!confirmTarget || toggleBusy) return
    const target = confirmTarget
    setToggleBusy(true)
    const outcome = await run(
      () => repo.setLocationActive(target.id, !target.active),
      target.active ? `${target.facilityName} deactivated.` : `${target.facilityName} activated.`,
    )
    setToggleBusy(false)
    if (outcome.ok) setConfirmTarget(null)
  }

  const deleteLocation = async () => {
    if (!deleteTarget || deleteBusy) return
    const target = deleteTarget
    setDeleteBusy(true)
    setDeleteError('')
    const outcome = await run(() => repo.deleteLocation(target.id), `${target.facilityName} deleted.`)
    setDeleteBusy(false)
    if (outcome.ok) {
      setDeleteTarget(null)
    } else {
      setDeleteError(outcome.error?.message || 'Could not delete this location.')
    }
  }

  return (
    <div className="stack-md">
      <PageHeader
        title="Locations & QR codes"
        description="Manage buildings, floors, rooms and facilities that can receive reports."
        actions={
          <Button onClick={openCreate} disabled={anyBusy}>
            <Plus size={17} aria-hidden="true" />
            Add location
          </Button>
        }
      />

      <div className="filter-bar" style={{ gridTemplateColumns: 'minmax(220px, 1fr)' }}>
        <SearchInput
          id="location-search"
          value={search}
          onChange={setSearch}
          placeholder="Search code, facility, building or room"
          label="Search locations"
        />
      </div>

      <p className="small muted" aria-live="polite">
        {filtered.length} of {state.locations.length} locations · inactive locations cannot receive new
        reports.
      </p>

      {filtered.length === 0 ? (
        <div className="card">
          <EmptyState
            illustration={<NoResultsIllustration />}
            title="No locations match that search"
            description="Try a shorter search term, or add a new campus location."
            action={
              <Button variant="secondary" onClick={() => setSearch('')}>
                Clear search
              </Button>
            }
          />
        </div>
      ) : (
        <>
          <div className="card desktop-only" style={{ overflow: 'hidden' }}>
            <div className="table-wrap">
              <table className="table">
                <caption className="sr-only">Campus locations with QR links and active status</caption>
                <thead>
                  <tr>
                    <th scope="col">Code</th>
                    <th scope="col">Facility</th>
                    <th scope="col">Building / floor / room</th>
                    <th scope="col">Open tickets</th>
                    <th scope="col">Status</th>
                    <th scope="col">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((location) => {
                    const open = openTicketsFor(location.id)
                    return (
                      <tr key={location.id}>
                        <td className="mono small nowrap">{location.code}</td>
                        <td>
                          <strong className="small">{location.facilityName}</strong>
                        </td>
                        <td className="small muted">
                          {location.building} · {location.floor} · {location.room}
                        </td>
                        <td className="small">{open}</td>
                        <td>
                          {location.active ? (
                            <SoftBadge tone="status-resolved">Active</SoftBadge>
                          ) : (
                            <SoftBadge tone="soft">Inactive</SoftBadge>
                          )}
                        </td>
                        <td>
                          <div className="row" style={{ gap: 6, flexWrap: 'nowrap' }}>
                            <Link
                              to={`/admin/locations/${location.id}/qr`}
                              className="btn btn-secondary btn-sm"
                              aria-label={`QR signage for ${location.facilityName}`}
                            >
                              <QrCode size={15} aria-hidden="true" />
                              QR
                            </Link>
                            <Button variant="ghost" size="sm" onClick={() => openEdit(location)} disabled={anyBusy}>
                              <Pencil size={15} aria-hidden="true" />
                              Edit
                            </Button>
                            <Button
                              variant={location.active ? 'ghost' : 'secondary'}
                              size="sm"
                              onClick={() => setConfirmTarget(location)}
                              disabled={anyBusy}
                            >
                              {location.active ? 'Deactivate' : 'Activate'}
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              disabled={anyBusy}
                              onClick={() => {
                                setDeleteError('')
                                setDeleteTarget(location)
                              }}
                              aria-label={`Delete ${location.facilityName}`}
                            >
                              {deleteBusy && deleteTarget?.id === location.id ? (
                                <>
                                  <Loader2 size={15} className="spin" aria-hidden="true" />
                                  Deleting…
                                </>
                              ) : (
                                <>
                                  <Trash2 size={15} aria-hidden="true" />
                                  Delete
                                </>
                              )}
                            </Button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mobile-only ticket-list">
            {filtered.map((location) => {
              const open = openTicketsFor(location.id)
              return (
                <div key={location.id} className="card card-pad stack-sm">
                  <div className="row-between">
                    <span className="badge badge-soft badge-no-dot mono">{location.code}</span>
                    {location.active ? (
                      <SoftBadge tone="status-resolved">Active</SoftBadge>
                    ) : (
                      <SoftBadge tone="soft">Inactive</SoftBadge>
                    )}
                  </div>
                  <strong>{location.facilityName}</strong>
                  <span className="small muted">
                    {location.building} · {location.floor} · {location.room}
                  </span>
                  <span className="xs muted">
                    {open} open ticket{open === 1 ? '' : 's'} · updated in demo store{' '}
                    {formatDateTime(state.seededAt)}
                  </span>
                  <div className="row">
                    <Link to={`/admin/locations/${location.id}/qr`} className="btn btn-secondary btn-sm">
                      <QrCode size={15} aria-hidden="true" />
                      QR signage
                    </Link>
                    <Button variant="ghost" size="sm" onClick={() => openEdit(location)} disabled={anyBusy}>
                      Edit
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setConfirmTarget(location)}
                      disabled={anyBusy}
                    >
                      {location.active ? 'Deactivate' : 'Activate'}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={anyBusy}
                      onClick={() => {
                        setDeleteError('')
                        setDeleteTarget(location)
                      }}
                    >
                      {deleteBusy && deleteTarget?.id === location.id ? (
                        <>
                          <Loader2 size={15} className="spin" aria-hidden="true" />
                          Deleting…
                        </>
                      ) : (
                        <>
                          <Trash2 size={15} aria-hidden="true" />
                          Delete
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              )
            })}
          </div>
        </>
      )}

      <div className="info-grid">
        <div className="callout">
          <Search size={17} aria-hidden="true" />
          <span>
            Location codes must stay stable after printing QR signage. A saved code cannot be changed; update the facility details instead.
          </span>
        </div>
        <div className="callout warning">
          <QrCode size={17} aria-hidden="true" />
          <span>
            Inactive locations keep their QR history but reject new reports. Close open tickets before
            deactivating.
          </span>
        </div>
      </div>

      <div className="card card-pad" style={{ display: 'flex', gap: 'var(--sp-4)', alignItems: 'center' }}>
        <div style={{ width: 150, flexShrink: 0 }}>
          <AboutIllustration />
        </div>
        <div>
          <h3>Printable signage</h3>
          <p className="small muted">
            Open a location&apos;s QR page to preview, download a PNG or print a signage sheet with
            scanning instructions. The QR encodes the public app URL from <code>VITE_APP_URL</code>
            (or the current origin when that is already deployed), so stickers open on a phone.
          </p>
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => !busy && setModalOpen(false)}
        title={form.id ? 'Edit location' : 'Add campus location'}
        description="Codes are used by QR stickers and must stay unique and stable."
        labelledBy="location-modal-title"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)} disabled={busy}>
              Cancel
            </Button>
            <Button onClick={save} disabled={busy} aria-busy={busy}>
              {busy ? <Loader2 size={16} className="spin" aria-hidden="true" /> : null}
              {busy ? (form.id ? 'Saving…' : 'Creating…') : form.id ? 'Save changes' : 'Create location'}
            </Button>
          </>
        }
      >
        <div className="form-grid">
          <Field label="Location code" htmlFor="loc-code" required className="span-2" hint="Example: USPF-LAB-201">
            <Input readOnly={Boolean(form.id)} disabled={busy} id="loc-code" value={form.code} onChange={update('code')} placeholder="USPF-LAB-201" />
          </Field>
          <Field label="Facility name" htmlFor="loc-name" required className="span-2">
            <Input
              id="loc-name"
              disabled={busy}
              value={form.facilityName}
              onChange={update('facilityName')}
              placeholder="Demo Computer Laboratory 201"
            />
          </Field>
          <Field label="Building" htmlFor="loc-building" required>
            <Input id="loc-building" disabled={busy} value={form.building} onChange={update('building')} placeholder="Demo Main Building" />
          </Field>
          <Field label="Floor" htmlFor="loc-floor" required>
            <Input id="loc-floor" disabled={busy} value={form.floor} onChange={update('floor')} placeholder="2nd Floor" />
          </Field>
          <Field label="Room / area" htmlFor="loc-room" required className="span-2">
            <Input id="loc-room" disabled={busy} value={form.room} onChange={update('room')} placeholder="Room 201" />
          </Field>
          <Field label="Status" htmlFor="loc-active" className="span-2">
            <Select disabled={Boolean(form.id) || busy} id="loc-active" value={form.active ? 'active' : 'inactive'} onChange={(event) => update('active')({ target: { checked: event.target.value === 'active' } })}>
              <option value="active">Active — can receive reports</option>
              <option value="inactive">Inactive — rejects new reports</option>
            </Select>
          </Field>
          {formError ? (
            <div className="callout danger span-2" role="alert">
              {formError}
            </div>
          ) : null}
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(confirmTarget)}
        title={
          confirmTarget?.active
            ? `Deactivate ${confirmTarget?.facilityName}?`
            : `Activate ${confirmTarget?.facilityName}?`
        }
        description={
          confirmTarget?.active
            ? 'Inactive locations reject new reports. Existing tickets and QR codes are kept.'
            : 'The location will accept new reports again.'
        }
        confirmLabel={confirmTarget?.active ? 'Deactivate' : 'Activate'}
        busyLabel={confirmTarget?.active ? 'Deactivating…' : 'Activating…'}
        tone={confirmTarget?.active ? 'danger' : 'primary'}
        busy={toggleBusy}
        onConfirm={toggleActive}
        onCancel={() => setConfirmTarget(null)}
      >
        {confirmTarget?.active && openTicketsFor(confirmTarget.id) > 0 ? (
          <div className="callout warning">
            This location has {openTicketsFor(confirmTarget.id)} open ticket(s). The demo repository
            will refuse deactivation until they are closed.
          </div>
        ) : null}
      </ConfirmDialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete ${deleteTarget?.facilityName}?`}
        description="The location and its QR link are removed permanently. This cannot be undone."
        confirmLabel="Delete location"
        busyLabel="Deleting…"
        tone="danger"
        busy={deleteBusy}
        onConfirm={deleteLocation}
        onCancel={() => {
          setDeleteError('')
          setDeleteTarget(null)
        }}
      >
        {deleteTarget && ticketsFor(deleteTarget.id) > 0 ? (
          <div className="callout warning" role="alert">
            {ticketsFor(deleteTarget.id)} ticket(s) reference this location, so the database will
            refuse the delete. Deactivate the location instead.
          </div>
        ) : (
          <div className="callout">
            Printed stickers for {deleteTarget?.code} will stop working. Deactivate the location if
            you only want to stop new reports.
          </div>
        )}
        {deleteError ? (
          <div className="callout danger" role="alert" style={{ marginTop: 12 }}>
            {deleteError}
          </div>
        ) : null}
      </ConfirmDialog>
    </div>
  )
}
