import { Link } from 'react-router-dom'
import { CalendarClock, MapPin } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { StatusBadge, PriorityBadge } from '../../components/ui/Badge'
import { timeAgo } from '../../lib/format'

export function TicketCard({ ticket, to }) {
  const { getLocation, getCategory } = useApp()
  const location = getLocation(ticket.locationId)
  const category = getCategory(ticket.categoryId)

  return (
    <Link to={to} className="ticket-card">
      <div className="row-between">
        <span className="xs muted mono">{ticket.ticketNumber}</span>
        <StatusBadge status={ticket.status} />
      </div>
      <h3>{ticket.title}</h3>
      <div className="row" style={{ gap: 6 }}>
        <PriorityBadge priority={ticket.priority} />
        {category ? (
          <span className="badge badge-soft badge-no-dot">{category.name}</span>
        ) : null}
      </div>
      <div className="ticket-meta">
        <span>
          <MapPin size={13} aria-hidden="true" />
          {location?.facilityName ?? 'Unknown location'}
        </span>
        <span>
          <CalendarClock size={13} aria-hidden="true" />
          Updated {timeAgo(ticket.updatedAt)}
        </span>
      </div>
    </Link>
  )
}
