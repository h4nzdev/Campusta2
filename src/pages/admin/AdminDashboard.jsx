import { useRef } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { AlertOctagon, ArrowRight, ClipboardList, Wrench } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { PageHeader } from '../../components/ui/PageHeader'
import { StatCard } from '../../components/ui/StatCard'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { LoadingBlock } from '../../components/ui/Skeleton'
import { EmptyState } from '../../components/ui/EmptyState'
import { PriorityBadge, StatusBadge } from '../../components/ui/Badge'
import { Avatar } from '../../components/ui/Avatar'
import { AllDoneIllustration } from '../../components/illustrations/Illustrations'
import { STATUS_ORDER } from '../../services/workflow'
import { formatDateTime, timeAgo } from '../../lib/format'
import { prefersReducedMotion } from '../../lib/motion'
import { useSimulatedLoading } from '../../hooks/useSimulatedLoading'

const STATUS_TONE = {
  Submitted: 'var(--muted)',
  'Under Review': 'var(--info)',
  Assigned: '#4c3a9e',
  'In Progress': 'var(--warning)',
  Resolved: 'var(--success)',
  Closed: '#1f6b3a',
}

export function AdminDashboard() {
  const { state, getUser, getLocation } = useApp()
  const scope = useRef(null)
  const loading = useSimulatedLoading()

  const tickets = state.tickets
  const statusCounts = STATUS_ORDER.map((status) => ({
    status,
    count: tickets.filter((ticket) => ticket.status === status).length,
  }))
  const urgent = tickets
    .filter((ticket) => ticket.priority === 'Urgent' && ticket.status !== 'Closed')
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
  const personnel = state.users.filter((user) => user.role === 'personnel')
  const workload = personnel.map((person) => ({
    person,
    active: state.assignments.filter((a) => a.personnelId === person.id && a.active).length,
    done: state.assignments.filter((a) => a.personnelId === person.id && !a.active).length,
  }))
  const maxWorkload = Math.max(1, ...workload.map((item) => item.active))

  const categoryData = state.categories.map((category) => ({
    name: category.name.replace(' & ', ' &\n'),
    short: category.name.split(' ')[0],
    tickets: tickets.filter((ticket) => ticket.categoryId === category.id).length,
  }))

  const locationData = [...state.locations]
    .map((location) => ({
      name: location.facilityName,
      tickets: tickets.filter((ticket) => ticket.locationId === location.id).length,
    }))
    .sort((a, b) => b.tickets - a.tickets)
    .slice(0, 5)

  const recent = [...state.updates]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 6)

  useGSAP(
    () => {
      if (loading || prefersReducedMotion()) return
      gsap.from('.stat-card', { y: 16, opacity: 0, duration: 0.4, stagger: 0.06, ease: 'power2.out' })
      gsap.from('.chart-box', {
        opacity: 0,
        y: 12,
        duration: 0.5,
        stagger: 0.08,
        delay: 0.2,
        ease: 'power2.out',
      })
    },
    { scope, dependencies: [loading], revertOnUpdate: true },
  )

  return (
    <div className="stack-md" ref={scope}>
      <PageHeader
        title="Operations overview"
        description="Live counts, urgent concerns and workload across the demo campus."
        actions={
          <>
            <Link to="/admin/reports" className="btn btn-secondary">
              History &amp; export
            </Link>
            <Link to="/admin/tickets" className="btn btn-primary">
              <ClipboardList size={17} aria-hidden="true" />
              Manage tickets
            </Link>
          </>
        }
      />

      {loading ? (
        <LoadingBlock />
      ) : (
        <>
          <div className="stat-grid">
            {statusCounts.map((entry, index) => (
              <StatCard
                key={entry.status}
                label={entry.status}
                value={entry.count}
                note={`${Math.round((entry.count / tickets.length) * 100)}% of all tickets`}
                tone={index % 2 === 0 ? 'blue' : 'yellow'}
              />
            ))}
          </div>

          <div className="admin-charts">
            <Card>
              <CardHeader title="Tickets by status" description="Derived from the current demo store." />
              <CardBody>
                <div className="chart-box" style={{ minHeight: 260 }}>
                  <ResponsiveContainer width="100%" height={260}>
                    <BarChart data={statusCounts} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                      <XAxis
                        dataKey="status"
                        tick={{ fontSize: 10 }}
                        interval={0}
                        tickFormatter={(value) => value.replace('In Progress', 'In prog.').replace('Under Review', 'Review')}
                      />
                      <YAxis allowDecimals={false} tick={{ fontSize: 10 }} />
                      <Tooltip
                        contentStyle={{ borderRadius: 10, borderColor: 'var(--border)', fontSize: 12 }}
                        cursor={{ fill: 'rgba(36,88,198,0.06)' }}
                      />
                      <Bar dataKey="count" name="Tickets" fill="#2458C6" radius={[6, 6, 0, 0]} maxBarSize={46} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <p className="sr-only">
                  {statusCounts.map((entry) => `${entry.status}: ${entry.count}`).join('. ')}
                </p>
              </CardBody>
            </Card>

            <Card>
              <CardHeader title="Category mix" description="Concerns per service category." />
              <CardBody>
                <div className="chart-box">
                  {categoryData.map((item) => (
                    <div className="metric-row" key={item.name}>
                      <span className="small" title={item.name}>
                        {item.short}
                      </span>
                      <span className="metric-track">
                        <span
                          className="metric-fill"
                          style={{
                            width: `${(item.tickets / Math.max(1, tickets.length)) * 100}%`,
                            background: item.tickets > 5 ? 'var(--yellow)' : 'var(--blue)',
                          }}
                        />
                      </span>
                      <span className="count small strong">{item.tickets}</span>
                    </div>
                  ))}
                </div>
              </CardBody>
            </Card>
          </div>

          <div className="dashboard-grid">
            <Card>
              <CardHeader
                title="Urgent concerns"
                description="Unclosed tickets marked Urgent, oldest first."
                actions={
                  urgent.length ? (
                    <Link to="/admin/tickets?priority=Urgent" className="btn btn-ghost btn-sm">
                      View queue
                    </Link>
                  ) : null
                }
              />
              {urgent.length === 0 ? (
                <EmptyState
                  illustration={<AllDoneIllustration />}
                  title="No urgent concerns open"
                  description="Every urgent ticket has been resolved and closed in the demo store."
                />
              ) : (
                <ul style={{ padding: '0 var(--sp-5)' }}>
                  {urgent.slice(0, 5).map((ticket) => (
                    <li key={ticket.id} className="ticket-list-item">
                      <div className="grow">
                        <div className="row" style={{ gap: 8 }}>
                          <AlertOctagon size={15} aria-hidden="true" style={{ color: 'var(--danger)', flexShrink: 0 }} />
                          <Link to={`/admin/tickets/${ticket.id}`} className="ticket-link small">
                            {ticket.title}
                          </Link>
                        </div>
                        <div className="xs muted" style={{ marginTop: 2 }}>
                          <span className="mono">{ticket.ticketNumber}</span> ·{' '}
                          {getLocation(ticket.locationId)?.facilityName} · {timeAgo(ticket.createdAt)}
                        </div>
                      </div>
                      <StatusBadge status={ticket.status} />
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <Card>
              <CardHeader title="Workload by personnel" description="Active assignments per person." />
              <CardBody>
                <div className="workload-list">
                  {workload.map((item) => (
                    <div className="workload-item" key={item.person.id}>
                      <Avatar user={item.person} size="sm" />
                      <span className="small" style={{ minWidth: 80 }}>
                        {item.person.name.split(' ')[0]}
                      </span>
                      <span className="meter" aria-hidden="true">
                        <span
                          style={{
                            width: `${(item.active / maxWorkload) * 100}%`,
                            background: item.active >= 3 ? 'var(--yellow)' : 'var(--blue)',
                          }}
                        />
                      </span>
                      <span className="count" aria-label={`${item.active} active tasks`}>
                        {item.active}
                      </span>
                    </div>
                  ))}
                </div>
                <hr className="divider" style={{ marginBlock: 'var(--sp-4)' }} />
                <Link to="/admin/personnel" className="btn btn-secondary btn-sm">
                  <Wrench size={15} aria-hidden="true" />
                  Manage personnel
                </Link>
              </CardBody>
            </Card>
          </div>

          <div className="dashboard-grid">
            <Card>
              <CardHeader title="Recent activity" description="Latest transitions across all tickets." />
              <ul style={{ padding: '0 var(--sp-5)' }}>
                {recent.map((update) => {
                  const ticket = tickets.find((t) => t.id === update.ticketId)
                  if (!ticket) return null
                  return (
                    <li key={update.id} className="ticket-list-item">
                      <div className="grow">
                        <div className="row-between" style={{ gap: 8 }}>
                          <span className="small">
                            <strong>{getUser(update.actorId)?.name ?? 'CAMPUSTA'}</strong>{' '}
                            <span className="muted">{update.previousStatus !== update.newStatus ? `moved ${ticket.ticketNumber} to ` : `updated ${ticket.ticketNumber}`}</span>
                            {update.previousStatus !== update.newStatus ? <strong>{update.newStatus}</strong> : null}
                          </span>
                          <span className="xs muted nowrap">{timeAgo(update.createdAt)}</span>
                        </div>
                        <Link to={`/admin/tickets/${ticket.id}`} className="xs" style={{ display: 'inline-block', marginTop: 2 }}>
                          {ticket.title}
                        </Link>
                      </div>
                    </li>
                  )
                })}
              </ul>
            </Card>

            <Card>
              <CardHeader title="Top locations" description="Most reported facilities." />
              <CardBody>
                <div className="metric-bars">
                  {locationData.map((location) => (
                    <div className="metric-row" key={location.name}>
                      <span className="small" title={location.name} style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {location.name.replace('Demo ', '')}
                      </span>
                      <span className="metric-track">
                        <span
                          className="metric-fill"
                          style={{ width: `${(location.tickets / Math.max(1, locationData[0]?.tickets ?? 1)) * 100}%` }}
                        />
                      </span>
                      <span className="count small strong">{location.tickets}</span>
                    </div>
                  ))}
                </div>
                <p className="xs muted" style={{ marginTop: 'var(--sp-4)' }}>
                  Last synced {formatDateTime(new Date())} · sample data refreshes with every demo
                  action.
                </p>
              </CardBody>
            </Card>
          </div>
        </>
      )}
    </div>
  )
}
