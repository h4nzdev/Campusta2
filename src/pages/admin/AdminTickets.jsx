import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { PageHeader } from '../../components/ui/PageHeader'
import { SearchInput, Select, Field } from '../../components/ui/Field'
import { EmptyState } from '../../components/ui/EmptyState'
import { StatusBadge, PriorityBadge } from '../../components/ui/Badge'
import { TicketCard } from '../../features/tickets/TicketCard'
import { NoResultsIllustration } from '../../components/illustrations/Illustrations'
import { PRIORITY_WEIGHT, STATUS_ORDER } from '../../services/workflow'
import { timeAgo } from '../../lib/format'

export function AdminTickets() {
  const { state, getUser, getLocation, getCategory } = useApp()
  const [params, setParams] = useSearchParams()
  const [search, setSearch] = useState('')
  const statusParam = params.get('status') ?? 'all'
  const priorityParam = params.get('priority') ?? 'all'
  const personnelParam = params.get('personnel') ?? 'all'
  const [categoryId, setCategoryId] = useState('all')
  const [locationId, setLocationId] = useState('all')

  const personnel = state.users.filter((user) => user.role === 'personnel')

  const rows = useMemo(() => {
    return state.tickets
      .map((ticket) => {
        const assignment = state.assignments.find((a) => a.ticketId === ticket.id && a.active)
        return { ticket, assignment, personnel: assignment ? getUser(assignment.personnelId) : null }
      })
      .sort((a, b) => {
        const priorityDiff = PRIORITY_WEIGHT[b.ticket.priority] - PRIORITY_WEIGHT[a.ticket.priority]
        if (priorityDiff !== 0) return priorityDiff
        return new Date(b.ticket.createdAt) - new Date(a.ticket.createdAt)
      })
  }, [state.tickets, state.assignments, getUser])

  const filtered = rows.filter(({ ticket, personnel: assignee }) => {
    const location = getLocation(ticket.locationId)
    const category = getCategory(ticket.categoryId)
    const reporter = getUser(ticket.reporterId)
    const haystack = `${ticket.ticketNumber} ${ticket.title} ${ticket.description} ${location?.facilityName ?? ''} ${category?.name ?? ''} ${reporter?.name ?? ''}`.toLowerCase()
    return (
      haystack.includes(search.trim().toLowerCase()) &&
      (statusParam === 'all' || ticket.status === statusParam) &&
      (priorityParam === 'all' || ticket.priority === priorityParam) &&
      (personnelParam === 'all'
        ? true
        : personnelParam === 'unassigned'
          ? !assignee
          : assignee?.id === personnelParam) &&
      (categoryId === 'all' || ticket.categoryId === categoryId) &&
      (locationId === 'all' || ticket.locationId === locationId)
    )
  })

  const setFilter = (key, value) => {
    const next = new URLSearchParams(params)
    if (!value || value === 'all') next.delete(key)
    else next.set(key, value)
    setParams(next, { replace: true })
  }

  const resetFilters = () => {
    setSearch('')
    setCategoryId('all')
    setLocationId('all')
    setParams(new URLSearchParams(), { replace: true })
  }

  const activeFilterCount = [
    statusParam !== 'all',
    priorityParam !== 'all',
    personnelParam !== 'all',
    categoryId !== 'all',
    locationId !== 'all',
    search.trim().length > 0,
  ].filter(Boolean).length

  return (
    <div className="stack-md">
      <PageHeader
        title="All tickets"
        description="Search, filter and open any concern in the demo store."
        actions={
          <Link to="/admin/reports" className="btn btn-secondary">
            History &amp; CSV export
          </Link>
        }
      />

      <div className="filter-bar">
        <SearchInput
          id="admin-ticket-search"
          value={search}
          onChange={setSearch}
          placeholder="Search number, title, reporter or location"
          label="Search all tickets"
        />
        <Field label="Status" htmlFor="admin-status">
          <Select id="admin-status" value={statusParam} onChange={(event) => setFilter('status', event.target.value)}>
            <option value="all">All statuses</option>
            {STATUS_ORDER.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Priority" htmlFor="admin-priority">
          <Select id="admin-priority" value={priorityParam} onChange={(event) => setFilter('priority', event.target.value)}>
            <option value="all">All priorities</option>
            {['Urgent', 'High', 'Medium', 'Low'].map((priority) => (
              <option key={priority} value={priority}>
                {priority}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Personnel" htmlFor="admin-personnel">
          <Select
            id="admin-personnel"
            value={personnelParam}
            onChange={(event) => setFilter('personnel', event.target.value)}
          >
            <option value="all">Anyone</option>
            <option value="unassigned">Unassigned</option>
            {personnel.map((person) => (
              <option key={person.id} value={person.id}>
                {person.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Category" htmlFor="admin-category">
          <Select id="admin-category" value={categoryId} onChange={(event) => setCategoryId(event.target.value)}>
            <option value="all">All categories</option>
            {state.categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Location" htmlFor="admin-location">
          <Select id="admin-location" value={locationId} onChange={(event) => setLocationId(event.target.value)}>
            <option value="all">All locations</option>
            {state.locations.map((location) => (
              <option key={location.id} value={location.id}>
                {location.facilityName}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <div className="row-between">
        <p className="small muted" aria-live="polite" style={{ margin: 0 }}>
          {filtered.length} of {rows.length} tickets
          {activeFilterCount ? ` · ${activeFilterCount} filter${activeFilterCount === 1 ? '' : 's'} active` : ''}
        </p>
        {activeFilterCount ? (
          <button type="button" className="btn btn-ghost btn-sm" onClick={resetFilters}>
            Clear filters
          </button>
        ) : null}
      </div>

      {filtered.length === 0 ? (
        <div className="card">
          <EmptyState
            illustration={<NoResultsIllustration />}
            title="No tickets match these filters"
            description="Try a different keyword, status, person or location."
            action={
              <button type="button" className="btn btn-secondary" onClick={resetFilters}>
                Clear all filters
              </button>
            }
          />
        </div>
      ) : (
        <>
          <div className="card desktop-only" style={{ overflow: 'hidden' }}>
            <div className="table-wrap">
              <table className="table">
                <caption className="sr-only">All demo tickets with status, priority and assignment</caption>
                <thead>
                  <tr>
                    <th scope="col">Ticket</th>
                    <th scope="col">Concern</th>
                    <th scope="col">Location</th>
                    <th scope="col">Status</th>
                    <th scope="col">Priority</th>
                    <th scope="col">Assigned to</th>
                    <th scope="col">Updated</th>
                    <th scope="col">
                      <span className="sr-only">Open</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(({ ticket, personnel: assignee }) => (
                    <tr key={ticket.id}>
                      <td className="mono small nowrap">{ticket.ticketNumber}</td>
                      <td style={{ minWidth: 200 }}>
                        <Link to={`/admin/tickets/${ticket.id}`} className="ticket-link">
                          {ticket.title}
                        </Link>
                        <div className="xs muted">{getCategory(ticket.categoryId)?.name}</div>
                      </td>
                      <td className="small">{getLocation(ticket.locationId)?.facilityName}</td>
                      <td>
                        <StatusBadge status={ticket.status} />
                      </td>
                      <td>
                        <PriorityBadge priority={ticket.priority} />
                      </td>
                      <td className="small">{assignee?.name ?? <span className="muted">Unassigned</span>}</td>
                      <td className="small nowrap">{timeAgo(ticket.updatedAt)}</td>
                      <td>
                        <Link
                          to={`/admin/tickets/${ticket.id}`}
                          className="btn btn-secondary btn-sm"
                          aria-label={`Open ${ticket.ticketNumber}`}
                        >
                          <ArrowRight size={15} aria-hidden="true" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mobile-only ticket-list">
            {filtered.map(({ ticket }) => (
              <TicketCard key={ticket.id} ticket={ticket} to={`/admin/tickets/${ticket.id}`} />
            ))}
          </div>
        </>
      )}

      <p className="xs muted">Sorted by priority, then newest first — urgent tickets appear first.</p>
    </div>
  )
}
