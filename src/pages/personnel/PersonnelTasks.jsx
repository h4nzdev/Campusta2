import { useMemo, useState } from 'react'
import { useApp } from '../../context/AppContext'
import { PageHeader } from '../../components/ui/PageHeader'
import { SearchInput, Select, Field } from '../../components/ui/Field'
import { EmptyState } from '../../components/ui/EmptyState'
import { TicketCard } from '../../features/tickets/TicketCard'
import { EmptyTasksIllustration, NoResultsIllustration } from '../../components/illustrations/Illustrations'
import { STATUS_ORDER, PRIORITY_WEIGHT } from '../../services/workflow'

export function PersonnelTasks() {
  const { currentUser, state } = useApp()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const [locationId,setLocationId] = useState('all')
  const [priority, setPriority] = useState('all')

  const myTicketIds = useMemo(
    () =>
      new Set(
        state.assignments
          .filter(a => a.personnelId === currentUser.id && (a.active || state.tickets.some(t => t.id === a.ticketId && t.status === 'Closed' && state.assignments.filter(h => h.ticketId === t.id).at(-1)?.id === a.id)))
          .map((assignment) => assignment.ticketId),
      ),
    [state.assignments,state.tickets,currentUser.id],
  )

  const myTasks = state.tickets.filter((ticket) => myTicketIds.has(ticket.id))
  const sorted = [...myTasks].sort((a, b) => PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority])

  const filtered = sorted.filter((ticket) => {
    const location = state.locations.find((l) => l.id === ticket.locationId)
    const haystack = `${ticket.ticketNumber} ${ticket.title} ${location?.facilityName ?? ''}`.toLowerCase()
    return (
      haystack.includes(search.trim().toLowerCase()) &&
      (status === 'all' || ticket.status === status) &&
      (locationId === 'all' || locationId === ticket.locationId) &&
      (priority === 'all' || ticket.priority === priority)
    )
  })

  return (
    <div className="stack-md">
      <PageHeader
        title="My assigned tasks"
        description="Only tickets assigned to your demo personnel account appear here."
      />

      <div className="filter-bar">
        <SearchInput
          id="tasks-search"
          value={search}
          onChange={setSearch}
          placeholder="Search task or location"
          label="Search tasks"
        />
        <Field label="Status" htmlFor="tasks-status">
          <Select id="tasks-status" value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="all">All statuses</option>
            {STATUS_ORDER.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Location" htmlFor="task-location"><Select id="task-location" value={locationId} onChange={e=>setLocationId(e.target.value)}><option value="all">All locations</option>{state.locations.map(l=><option key={l.id} value={l.id}>{l.facilityName}</option>)}</Select></Field>
        <Field label="Priority" htmlFor="tasks-priority">
          <Select id="tasks-priority" value={priority} onChange={(event) => setPriority(event.target.value)}>
            <option value="all">All priorities</option>
            {['Urgent', 'High', 'Medium', 'Low'].map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <p className="small muted" aria-live="polite">
        Showing {filtered.length} of {myTasks.length} assigned task{myTasks.length === 1 ? '' : 's'}
      </p>

      {myTasks.length === 0 ? (
        <div className="card">
          <EmptyState
            illustration={<EmptyTasksIllustration />}
            title="No tasks assigned yet"
            description="When an administrator assigns a concern to your account, it will appear here with its priority and location."
          />
        </div>
      ) : filtered.length === 0 ? (
        <div className="card">
          <EmptyState
            illustration={<NoResultsIllustration />}
            title="No tasks match those filters"
            description="Try clearing the search or choosing a different status."
            action={
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setSearch('')
                  setStatus('all')
                  setLocationId('all'); setPriority('all')
                }}
              >
                Clear filters
              </button>
            }
          />
        </div>
      ) : (
        <div className="ticket-list">
          {filtered.map((ticket) => (
            <TicketCard key={ticket.id} ticket={ticket} to={`/personnel/tasks/${ticket.id}`} />
          ))}
        </div>
      )}
    </div>
  )
}
