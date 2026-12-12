import { useState } from 'react'
import { Phone, Video } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { useCall } from '../../features/calls/CallContext'
import { PageHeader } from '../../components/ui/PageHeader'
import { Modal } from '../../components/ui/Modal'
import { Field, Input, SearchInput, Select } from '../../components/ui/Field'
import { Button } from '../../components/ui/Button'
import { ROLE_LABELS } from '../../lib/format'

/** Campus offices a category can be routed to. */
const DEPARTMENTS = [
  'Physical Facilities Office',
  'Housekeeping Services',
  'IT Services',
  'Property & Equipment Office',
  'Safety & Security Office',
  'Student Affairs',
]

const categoryFields = {
  name: 'Category name',
  description: 'Description',
  responsibleDepartment: 'Responsible department',
}
const staffFields = { name: 'Full name', email: 'Login email', department: 'Department', contact: 'Contact number (optional)' }

export function Directory({ kind }) {
  const { state, repo, run } = useApp()
  const { call, onlineUsers, startCall } = useCall()
  const [search, setSearch] = useState('')
  const [draft, setDraft] = useState(null)
  const categories = kind === 'categories'
  const users = kind === 'users'
  const fields = categories ? categoryFields : staffFields
  const title = categories ? 'Issue categories' : users ? 'Demo users' : 'Service personnel'
  const description = users
    ? 'Browse fictional demo identities and their roles.'
    : categories
      ? 'Route concerns to the responsible campus office.'
      : 'Create maintenance staff accounts and manage the team.'
  const rows = (categories ? state.categories : state.users.filter((x) => users || x.role === 'personnel')).filter((x) =>
    [x.name, x.description, x.responsibleDepartment, x.courseOrDepartment, ROLE_LABELS[x.role]]
      .join(' ')
      .toLowerCase()
      .includes(search.toLowerCase()),
  )

  const save = async (event) => {
    event.preventDefault()
    const creating = !categories && !draft?.id
    const result = await run(
      () => (categories ? repo.saveCategory(draft) : draft?.id ? repo.savePersonnel(draft) : repo.createPersonnelAccount(draft)),
      categories ? 'Record saved.' : creating ? 'Maintenance account created.' : 'Personnel updated.',
    )
    if (result.ok) setDraft(null)
  }

  // Keep a custom department that already exists on the record selectable while editing.
  const currentDepartment = (draft?.responsibleDepartment ?? draft?.department)?.trim()
  const departments =
    currentDepartment && !DEPARTMENTS.includes(currentDepartment)
      ? [...DEPARTMENTS, currentDepartment]
      : DEPARTMENTS

  const modalTitle = categories
    ? `${draft?.id ? 'Edit' : 'Add'} category`
    : draft?.id
      ? 'Edit personnel'
      : 'Create maintenance account'

  return (
    <div className="stack-md">
      <PageHeader
        title={title}
        description={description}
        actions={
          !users && (
            <Button onClick={() => setDraft({})}>
              {categories ? 'Add category' : 'Add personnel'}
            </Button>
          )
        }
      />
      <SearchInput value={search} onChange={setSearch} placeholder={`Search ${title.toLowerCase()}`} />
      <div className="card card-pad stack-md">
        {rows.map((x) => {
          const presence = !categories && !users ? onlineUsers.get(x.id) : null
          const online = Boolean(presence)
          const busy = Boolean(presence?.busy)
          return (
          <div className="row-between" key={x.id} style={{ gap: 8, flexWrap: 'wrap' }}>
            <div className="grow">
              <div className="row" style={{ gap: 8 }}>
                <h3>{x.name}</h3>
                {!categories && !users ? (
                  <span className={`presence-pill ${busy ? 'busy' : online ? 'online' : 'offline'}`}>
                    <span className="presence-dot" aria-hidden="true" />
                    {busy ? 'In a call' : online ? 'Online' : 'Offline'}
                  </span>
                ) : null}
              </div>
              <p className="small muted">
                {categories
                  ? `${x.responsibleDepartment} · ${x.active ? 'Active' : 'Inactive'}`
                  : `${ROLE_LABELS[x.role]} · ${x.courseOrDepartment}`}
              </p>
              <p className="small">
                {categories
                  ? x.description
                  : users
                    ? x.email
                    : `${state.assignments.filter((a) => a.active && a.personnelId === x.id).length} active assignments · ${x.email}`}
              </p>
            </div>
            <div className="row" style={{ gap: 8 }}>
              {!categories && !users && (
                <>
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={call.status !== 'idle' || busy || !online}
                    onClick={() => startCall(x, { mode: 'audio' })}
                    title={!online ? `${x.name} is offline` : `Voice call ${x.name}`}
                  >
                    <Phone size={14} aria-hidden="true" />
                    Call
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={call.status !== 'idle' || busy || !online}
                    onClick={() => startCall(x, { mode: 'video' })}
                    title={!online ? `${x.name} is offline` : `Video call ${x.name}`}
                  >
                    <Video size={14} aria-hidden="true" />
                    Video
                  </Button>
                </>
              )}
              {!users && (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    setDraft(
                      categories
                        ? { ...x }
                        : { id: x.id, name: x.name, email: x.email, department: x.courseOrDepartment, contact: x.contact },
                    )
                  }
                >
                  Edit
                </Button>
              )}
              {categories && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    if (!x.active || window.confirm(`Deactivate ${x.name} for new reports?`)) {
                      run(() => repo.setCategoryActive(x.id, !x.active), 'Category updated.')
                    }
                  }}
                >
                  {x.active ? 'Deactivate' : 'Activate'}
                </Button>
              )}
            </div>
          </div>
          )
        })}
        {!rows.length && <p>No records match your search.</p>}
      </div>

      <Modal open={!!draft} title={modalTitle} onClose={() => setDraft(null)}>
        {draft && (
          <form className="stack" onSubmit={save}>
            {Object.entries(fields).map(([key, label]) => (
              <Field key={key} label={label} htmlFor={key}>
                {key === 'responsibleDepartment' || key === 'department' ? (
                  <Select
                    id={key}
                    required
                    value={draft[key] ?? ''}
                    onChange={(event) => setDraft({ ...draft, [key]: event.target.value })}
                  >
                    <option value="">Choose a department…</option>
                    {departments.map((department) => (
                      <option key={department} value={department}>
                        {department}
                      </option>
                    ))}
                  </Select>
                ) : (
                  <Input
                    id={key}
                    required={key !== 'contact'}
                    type={key === 'email' ? 'email' : 'text'}
                    value={draft[key] ?? ''}
                    onChange={(event) => setDraft({ ...draft, [key]: event.target.value })}
                  />
                )}
              </Field>
            ))}

            {!categories && !draft.id && (
              <>
                <Field
                  label="Temporary password"
                  htmlFor="password"
                  required
                  hint="At least 8 characters. Share it with the staff member, who can change nothing else."
                >
                  <Input
                    id="password"
                    required
                    type="text"
                    autoComplete="new-password"
                    minLength={8}
                    placeholder="e.g. Campus2026!"
                    value={draft.password ?? ''}
                    onChange={(event) => setDraft({ ...draft, password: event.target.value })}
                  />
                </Field>
                <p className="small muted">
                  The account is created with the maintenance (personnel) role and can sign in right
                  away. Only administrators can create these accounts.
                </p>
              </>
            )}

            <div className="row" style={{ gap: 8, justifyContent: 'flex-end' }}>
              <Button type="button" variant="secondary" onClick={() => setDraft(null)}>
                Cancel
              </Button>
              <Button type="submit">{draft.id ? 'Save changes' : categories ? 'Add category' : 'Create account'}</Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  )
}
