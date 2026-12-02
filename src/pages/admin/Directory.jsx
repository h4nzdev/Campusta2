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

const categoryFields = {name:'Category name', description:'Description', responsibleDepartment:'Responsible department'}
const staffFields = {name:'Full name', email:'Demo email', department:'Department', contact:'Demo contact (optional)'}
export function Directory({kind}) {
  const {state,repo,run} = useApp()
  const [search, setSearch] = useState(''), [draft,setDraft] = useState(null)
  const categories = kind === 'categories', users = kind === 'users'
  const fields = categories ? categoryFields : staffFields
  const title = categories ? 'Issue categories' : users ? 'Demo users' : 'Service personnel'
  const rows = (categories ? state.categories : state.users.filter(x=>users || x.role === 'personnel')).filter(x=>[x.name,x.description,x.responsibleDepartment,x.courseOrDepartment,ROLE_LABELS[x.role]].join(' ').toLowerCase().includes(search.toLowerCase()))
  const save = async e => {e.preventDefault(); const result = await run(()=>categories ? repo.saveCategory(draft) : repo.savePersonnel(draft),'Record saved.'); if(result.ok)setDraft(null)}
  // Keep a custom department that already exists on the record selectable while editing.
  const currentDepartment = draft?.responsibleDepartment?.trim()
  const departments = currentDepartment && !DEPARTMENTS.includes(currentDepartment)
    ? [...DEPARTMENTS, currentDepartment]
    : DEPARTMENTS
  return <div className="stack-md"><PageHeader title={title} description={users?'Browse fictional demo identities and their roles.':categories?'Route concerns to the responsible campus office.':'Manage the team and see current assignments.'} actions={!users && <Button onClick={()=>setDraft({})}>Add {categories?'category':'personnel'}</Button>}/><SearchInput value={search} onChange={setSearch} placeholder={`Search ${title.toLowerCase()}`} /><div className="card card-pad stack-md">{rows.map(x=><div className="row-between" key={x.id}><div className="grow"><h3>{x.name}</h3><p className="small muted">{categories?`${x.responsibleDepartment} · ${x.active?'Active':'Inactive'}`:`${ROLE_LABELS[x.role]} · ${x.courseOrDepartment}`}</p><p className="small">{categories?x.description:users?x.email:`${state.assignments.filter(a=>a.active && a.personnelId===x.id).length} active assignments`}</p></div>{!users && <Button size="sm" variant="secondary" onClick={()=>setDraft({...x,department:x.courseOrDepartment})}>Edit</Button>}{categories && <Button size="sm" variant="ghost" onClick={()=>{if(!x.active || window.confirm(`Deactivate ${x.name} for new reports?`))run(()=>repo.setCategoryActive(x.id,!x.active),'Category updated.')}}>{x.active?'Deactivate':'Activate'}</Button>}</div>)}{!rows.length && <p>No records match your search.</p>}</div><Modal open={!!draft} title={`${draft?.id?'Edit':'Add'} ${categories?'category':'personnel'}`} onClose={()=>setDraft(null)}>{draft && <form className="stack" onSubmit={save}>{Object.entries(fields).map(([key,label])=><Field key={key} label={label} htmlFor={key}>{key === 'responsibleDepartment' ? <Select id={key} required value={draft[key]??''} onChange={e=>setDraft({...draft,[key]:e.target.value})}><option value="">Choose a department…</option>{departments.map(department=><option key={department} value={department}>{department}</option>)}</Select> : <Input id={key} required={key!=='contact'} type={key==='email'?'email':'text'} value={draft[key]??''} onChange={e=>setDraft({...draft,[key]:e.target.value})}/>}</Field>)}<Button type="submit">Save record</Button></form>}</Modal></div>
}
