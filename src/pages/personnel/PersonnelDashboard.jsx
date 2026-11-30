import { Link } from 'react-router-dom'
import { ArrowRight, CircleCheckBig, Clock3, MapPin, Play, Wrench } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { PageHeader } from '../../components/ui/PageHeader'
import { StatCard } from '../../components/ui/StatCard'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { EmptyState } from '../../components/ui/EmptyState'
import { LoadingBlock } from '../../components/ui/Skeleton'
import { StatusBadge, PriorityBadge } from '../../components/ui/Badge'
import { EmptyTasksIllustration, AllDoneIllustration } from '../../components/illustrations/Illustrations'
import { PRIORITY_WEIGHT } from '../../services/workflow'
import { formatDateTime, timeAgo } from '../../lib/format'
import { useSimulatedLoading } from '../../hooks/useSimulatedLoading'

export function PersonnelDashboard() {
  const { currentUser, state, getLocation, getCategory, getUser } = useApp()
  const loading = useSimulatedLoading()

  const myAssignmentTicketIds = new Set(
    state.assignments.filter(a => a.personnelId === currentUser.id && state.assignments.filter(h => h.ticketId === a.ticketId).at(-1)?.id === a.id).map((a) => a.ticketId),
  )
  const myTasks = state.tickets
    .filter((ticket) => myAssignmentTicketIds.has(ticket.id))
    .sort((a, b) => PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority])
  const assigned = myTasks.filter((t) => t.status === 'Assigned')
  const inProgress = myTasks.filter((t) => t.status === 'In Progress')
  const resolved = myTasks.filter((t) => ['Resolved', 'Closed'].includes(t.status))
  const active = myTasks.filter((t) => ['Assigned', 'In Progress'].includes(t.status))

  const recentUpdates = state.updates
    .filter((update) => myAssignmentTicketIds.has(update.ticketId))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5)

  return (
    <div className="stack-md">
      <PageHeader
        title={`Task board — ${currentUser.name.split(' ')[0]}`}
        description="Your assigned maintenance work, priorities and today's active jobs."
        actions={
          <Link to="/personnel/tasks" className="btn btn-primary">
            <Wrench size={17} aria-hidden="true" />
            All my tasks
          </Link>
        }
      />

      {loading ? (
        <LoadingBlock />
      ) : (
        <>
          <div className="stat-grid">
            <StatCard
              label="Assigned"
              value={assigned.length}
              icon={<Clock3 size={18} />}
              note="Waiting to start"
              tone="yellow"
            />
            <StatCard
              label="In progress"
              value={inProgress.length}
              icon={<Play size={18} />}
              note="Active work"
            />
            <StatCard
              label="Resolved / closed"
              value={resolved.length}
              icon={<CircleCheckBig size={18} />}
              note="Completed demo tasks"
              tone="yellow"
            />
            <StatCard
              label="Total tasks"
              value={myTasks.length}
              icon={<Wrench size={18} />}
              note={`${currentUser.courseOrDepartment}`}
            />
          </div>

          <div className="dashboard-grid">
            <Card>
              <CardHeader
                title="Today's active tasks"
                description="Assigned and in-progress work, sorted by priority."
                actions={
                  active.length ? (
                    <Link to="/personnel/tasks" className="btn btn-ghost btn-sm">
                      View all
                    </Link>
                  ) : null
                }
              />
              {active.length === 0 ? (
                <EmptyState
                  illustration={<AllDoneIllustration />}
                  title="No active tasks"
                  description="You have no assigned or in-progress work. New assignments will appear here."
                />
              ) : (
                <ul style={{ padding: '0 var(--sp-5)' }}>
                  {active.map((ticket) => {
                    const location = getLocation(ticket.locationId)
                    return (
                      <li key={ticket.id} className="ticket-list-item">
                        <div className="grow">
                          <div className="row-between">
                            <Link to={`/personnel/tasks/${ticket.id}`} className="ticket-link small">
                              {ticket.title}
                            </Link>
                            <StatusBadge status={ticket.status} />
                          </div>
                          <div className="xs muted" style={{ marginTop: 3 }}>
                            <span className="mono">{ticket.ticketNumber}</span> ·{' '}
                            {location?.facilityName} · updated {timeAgo(ticket.updatedAt)}
                          </div>
                          <div className="row" style={{ marginTop: 6, gap: 6 }}>
                            <PriorityBadge priority={ticket.priority} />
                            <span className="badge badge-soft badge-no-dot">
                              {getCategory(ticket.categoryId)?.name}
                            </span>
                          </div>
                        </div>
                        <Link to={`/personnel/tasks/${ticket.id}`} className="btn btn-secondary btn-sm">
                          Open
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              )}
            </Card>

            <div className="stack-md">
              <Card>
                <CardHeader title="Recent activity" description="Updates on your tasks." />
                {recentUpdates.length === 0 ? (
                  <EmptyState
                    illustration={<EmptyTasksIllustration />}
                    title="No activity yet"
                    description="Work notes and status changes will appear here."
                    compact
                  />
                ) : (
                  <CardBody className="stack-sm">
                    {recentUpdates.map((update) => {
                      const ticket = state.tickets.find((t) => t.id === update.ticketId)
                      if (!ticket) return null
                      return (
                        <div key={update.id} className="ticket-list-item" style={{ padding: '8px 0' }}>
                          <div className="grow">
                            <Link to={`/personnel/tasks/${ticket.id}`} className="small strong">
                              {ticket.ticketNumber}
                            </Link>
                            <div className="xs muted">{update.newStatus} · {timeAgo(update.createdAt)}</div>
                          </div>
                          <span className="xs muted">{getUser(update.actorId)?.name?.split(' ')[0]}</span>
                        </div>
                      )
                    })}
                  </CardBody>
                )}
              </Card>

              <Card>
                <CardHeader title="Next task" />
                <CardBody>
                  {active[0] ? (
                    <div className="stack-sm">
                      <div className="row-between">
                        <span className="xs muted mono">{active[0].ticketNumber}</span>
                        <PriorityBadge priority={active[0].priority} />
                      </div>
                      <strong className="small">{active[0].title}</strong>
                      <span className="xs muted">
                        <MapPin size={12} aria-hidden="true" style={{ verticalAlign: -2 }} />{' '}
                        {getLocation(active[0].locationId)?.facilityName}
                      </span>
                      <span className="xs muted">Created {formatDateTime(active[0].createdAt)}</span>
                      <Link to={`/personnel/tasks/${active[0].id}`} className="btn btn-primary btn-sm">
                        Go to task
                        <ArrowRight size={15} aria-hidden="true" />
                      </Link>
                    </div>
                  ) : (
                    <p className="small muted">Nothing queued right now. Enjoy the quiet corridor.</p>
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
