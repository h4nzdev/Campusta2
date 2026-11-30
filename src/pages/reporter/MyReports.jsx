import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { PlusCircle } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { PageHeader } from '../../components/ui/PageHeader'
import { SearchInput, Select, Field } from '../../components/ui/Field'
import { EmptyState } from '../../components/ui/EmptyState'
import { TicketCard } from '../../features/tickets/TicketCard'
import {
  EmptyReportsIllustration,
  NoResultsIllustration,
} from '../../components/illustrations/Illustrations'
import { STATUS_ORDER } from '../../services/workflow'
import { ticketPathFor } from '../../features/tickets/links'

export function MyReports() {
  const { currentUser, state, getLocation, getCategory } = useApp()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const [categoryId, setCategoryId] = useState('all')

  const myTickets = useMemo(
    () =>
      state.tickets
        .filter((ticket) => ticket.reporterId === currentUser.id)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    [state.tickets, currentUser.id],
  )

  const filtered = myTickets.filter((ticket) => {
    const location = getLocation(ticket.locationId)
    const category = getCategory(ticket.categoryId)
    const haystack = `${ticket.ticketNumber} ${ticket.title} ${ticket.description} ${location?.facilityName ?? ''} ${category?.name ?? ''}`.toLowerCase()
    const matchesSearch = haystack.includes(search.trim().toLowerCase())
    const matchesStatus = status === 'all' || ticket.status === status
    const matchesCategory = categoryId === 'all' || ticket.categoryId === categoryId
    return matchesSearch && matchesStatus && matchesCategory
  })

  return (
    <div className="stack-md">
      <PageHeader
        title="My reports"
        description="Every concern you submitted in this demo, newest first."
        actions={
          <Link to="/app/report" className="btn btn-primary">
            <PlusCircle size={17} aria-hidden="true" />
            New report
          </Link>
        }
      />

      <div className="filter-bar">
        <SearchInput
          id="reports-search"
          value={search}
          onChange={setSearch}
          placeholder="Search ticket number, title or location"
          label="Search my reports"
        />
        <Field label="Status" htmlFor="reports-status">
          <Select id="reports-status" value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="all">All statuses</option>
            {STATUS_ORDER.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Category" htmlFor="reports-category">
          <Select
            id="reports-category"
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
          >
            <option value="all">All categories</option>
            {state.categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <p className="small muted" aria-live="polite">
        Showing {filtered.length} of {myTickets.length} report{myTickets.length === 1 ? '' : 's'}
      </p>

      {myTickets.length === 0 ? (
        <div className="card">
          <EmptyState
            illustration={<EmptyReportsIllustration />}
            title="You have no reports yet"
            description="Scan a location QR or choose a location manually to submit your first campus concern."
            action={
              <div className="row" style={{ justifyContent: 'center' }}>
                <Link to="/app/report" className="btn btn-primary">
                  Report a concern
                </Link>
                <Link to="/app/scan" className="btn btn-secondary">
                  Scan a QR code
                </Link>
              </div>
            }
          />
        </div>
      ) : filtered.length === 0 ? (
        <div className="card">
          <EmptyState
            illustration={<NoResultsIllustration />}
            title="No reports match those filters"
            description="Try a different keyword, status or category."
            action={
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setSearch('')
                  setStatus('all')
                  setCategoryId('all')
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
            <TicketCard key={ticket.id} ticket={ticket} to={ticketPathFor(currentUser.role, ticket.id)} />
          ))}
        </div>
      )}
    </div>
  )
}
