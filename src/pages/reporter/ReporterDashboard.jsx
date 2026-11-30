import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ClipboardList,
  Clock,
  PlusCircle,
  ScanLine,
  Sparkles,
  Wrench,
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { PageHeader } from '../../components/ui/PageHeader'
import { StatCard } from '../../components/ui/StatCard'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { EmptyState } from '../../components/ui/EmptyState'
import { LoadingBlock } from '../../components/ui/Skeleton'
import { StatusBadge } from '../../components/ui/Badge'
import { EmptyReportsIllustration } from '../../components/illustrations/Illustrations'
import { ticketPathFor } from '../../features/tickets/links'
import { formatDateTime, timeAgo } from '../../lib/format'
import { useSimulatedLoading } from '../../hooks/useSimulatedLoading'

export function ReporterDashboard() {
  const { currentUser, state, updatesFor, getUser } = useApp()
  const loading = useSimulatedLoading()

  const myTickets = state.tickets
    .filter((ticket) => ticket.reporterId === currentUser.id)
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
  const open = myTickets.filter((t) => t.status !== 'Closed').length
  const waiting = myTickets.filter((t) => ['Submitted', 'Under Review'].includes(t.status)).length
  const resolved = myTickets.filter((t) => ['Resolved', 'Closed'].includes(t.status)).length

  const recentUpdates = myTickets
    .flatMap((ticket) =>
      updatesFor(ticket.id)
        .slice(-1)
        .map((update) => ({ ticket, update })),
    )
    .sort((a, b) => new Date(b.update.createdAt) - new Date(a.update.createdAt))
    .slice(0, 5)

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'

  return (
    <div className="stack-md">
      <PageHeader
        title={`${greeting}, ${currentUser.name.split(' ')[0]}`}
        description="Report a campus concern or follow the status of your existing reports."
        actions={
          <>
            <Link to="/app/scan" className="btn btn-secondary">
              <ScanLine size={17} aria-hidden="true" />
              Scan QR
            </Link>
            <Link to="/app/report" className="btn btn-primary">
              <PlusCircle size={17} aria-hidden="true" />
              Report concern
            </Link>
          </>
        }
      />

      {loading ? (
        <LoadingBlock />
      ) : (
        <>
          <div className="quick-actions">
            <Link to="/app/report" className="quick-action">
              <span className="qa-icon">
                <PlusCircle size={24} aria-hidden="true" />
              </span>
              <span>
                <h3>Report a concern</h3>
                <p>Pick a location, describe the issue and attach a photo.</p>
              </span>
              <ArrowRight size={18} className="qa-arrow" aria-hidden="true" />
            </Link>
            <Link to="/app/scan" className="quick-action yellow">
              <span className="qa-icon">
                <ScanLine size={24} aria-hidden="true" />
              </span>
              <span>
                <h3>Scan a location QR</h3>
                <p>Scan, paste a link or use a sample code.</p>
              </span>
              <ArrowRight size={18} className="qa-arrow" aria-hidden="true" />
            </Link>
          </div>

          <div className="stat-grid">
            <StatCard label="My reports" value={myTickets.length} icon={<ClipboardList size={18} />} note="All time" />
            <StatCard
              label="Open"
              value={open}
              icon={<Wrench size={18} />}
              note="Not yet closed"
              tone="yellow"
            />
            <StatCard
              label="Awaiting action"
              value={waiting}
              icon={<Clock size={18} />}
              note="Submitted or under review"
            />
            <StatCard
              label="Resolved / closed"
              value={resolved}
              icon={<Sparkles size={18} />}
              note="Completed work"
              tone="yellow"
            />
          </div>

          <div className="dashboard-grid">
            <Card>
              <CardHeader
                title="Recent updates"
                description="Latest movement on the tickets you submitted."
                actions={
                  myTickets.length ? (
                    <Link to="/app/reports" className="btn btn-ghost btn-sm">
                      View all
                    </Link>
                  ) : null
                }
              />
              {recentUpdates.length === 0 ? (
                <EmptyState
                  illustration={<EmptyReportsIllustration />}
                  title="No reports yet"
                  description="When you submit a concern, its progress will appear here."
                  action={
                    <Link to="/app/report" className="btn btn-primary btn-sm">
                      Report your first concern
                    </Link>
                  }
                />
              ) : (
                <ul style={{ padding: '0 var(--sp-5)' }}>
                  {recentUpdates.map(({ ticket, update }) => (
                    <li key={`${ticket.id}-${update.id}`} className="ticket-list-item">
                      <div className="grow">
                        <div className="row-between" style={{ gap: 8 }}>
                          <Link to={ticketPathFor(currentUser.role, ticket.id)} className="ticket-link small">
                            {ticket.title}
                          </Link>
                          <StatusBadge status={ticket.status} />
                        </div>
                        <div className="xs muted" style={{ marginTop: 2 }}>
                          <span className="mono">{ticket.ticketNumber}</span> · updated{' '}
                          {timeAgo(update.createdAt)} by {getUser(update.actorId)?.name ?? 'CAMPUSTA'}
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <div className="stack-md">
              <Card>
                <CardHeader title="Demo tip" />
                <CardBody className="stack-sm">
                  <p className="small muted">
                    Switch to the Administrator demo role to review and assign your newest report,
                    then to Service Personnel to resolve it. The timeline updates for every role.
                  </p>
                  <div className="callout">
                    <Sparkles size={17} aria-hidden="true" />
                    <span>Use the role switcher in the top bar at any time.</span>
                  </div>
                </CardBody>
              </Card>
              <Card>
                <CardHeader title="Your latest report" />
                <CardBody>
                  {myTickets[0] ? (
                    <div className="stack-sm">
                      <div className="row-between">
                        <span className="xs muted mono">{myTickets[0].ticketNumber}</span>
                        <StatusBadge status={myTickets[0].status} />
                      </div>
                      <strong className="small">{myTickets[0].title}</strong>
                      <span className="xs muted">Submitted {formatDateTime(myTickets[0].createdAt)}</span>
                      <Link
                        to={ticketPathFor(currentUser.role, myTickets[0].id)}
                        className="btn btn-secondary btn-sm"
                      >
                        Open ticket
                      </Link>
                    </div>
                  ) : (
                    <p className="small muted">You have not submitted a report in this demo yet.</p>
                  )}
                </CardBody>
              </Card>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
