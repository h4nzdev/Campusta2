import { useState } from 'react'
import { useApp } from '../../context/AppContext'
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
        {rows.map((x) => (
          <div className="row-between" key={x.id}>
            <div className="grow">
              <h3>{x.name}</h3>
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
        ))}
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
