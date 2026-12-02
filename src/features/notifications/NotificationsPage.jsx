import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BellOff, CheckCheck } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { PageHeader } from '../../components/ui/PageHeader'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { EmptyState } from '../../components/ui/EmptyState'
import { EmptyNotificationsIllustration } from '../../components/illustrations/Illustrations'
import { ticketPathFor } from '../tickets/links'
import { ROLE_HOME, timeAgo } from '../../lib/format'
import {
  deviceNotificationsPermission,
  deviceNotificationsSupported,
  requestDeviceNotifications,
  showDeviceNotification,
} from '../pwa/deviceNotifications'

export function NotificationsPage() {
  const { currentUser, notificationsFor, repo, getTicket, run, notify } = useApp()
  const [filter, setFilter] = useState('all')
  const [permission, setPermission] = useState(deviceNotificationsPermission)
  const notifications = currentUser ? notificationsFor(currentUser.id) : []
  const unread = notifications.filter((n) => !n.read)
  const visible = filter === 'unread' ? unread : notifications

  const handleOpen = async (notification) => {
    if (!notification.read) {
      await repo.markNotificationRead(notification.id)
    }
  }

  const markAll = async () => {
    if (!unread.length) return
    await run(() => repo.markAllNotificationsRead(currentUser.id), 'All notifications marked as read.')
  }

  const enableAlerts = async () => {
    const result = await requestDeviceNotifications()
    setPermission(result)
    if (result === 'granted') {
      notify('Device alerts are on for this browser.', 'success')
    } else if (result === 'denied') {
      notify('Notifications are blocked. Allow them in your browser settings.', 'error')
    }
  }

  const sendTestAlert = async () => {
    const shown = await showDeviceNotification({
      title: 'CAMPUSTA test alert',
      body: 'Device alerts are working on this browser.',
      url: `${ROLE_HOME[currentUser.role] ?? '/app'}/notifications`,
      tag: 'campusta-test',
    })
    notify(
      shown ? 'Test alert sent.' : 'This browser could not show a system notification.',
      shown ? 'success' : 'error',
    )
  }

  return (
    <div className="stack-md">
      <PageHeader
        title="Notifications"
        description="Ticket updates addressed to your account."
        actions={
          <Button variant="secondary" size="sm" onClick={markAll} disabled={!unread.length}>
            <CheckCheck size={16} aria-hidden="true" />
            Mark all read
          </Button>
        }
      />

      {deviceNotificationsSupported() ? (
        <Card>
          <div
            className="card-body row-between"
            style={{ gap: 12, flexWrap: 'wrap', alignItems: 'center' }}
          >
            <div style={{ minWidth: 0 }}>
              <strong className="small">Device alerts</strong>
              <p className="xs muted" style={{ marginTop: 2 }}>
                Get a phone notification when a ticket update arrives while CAMPUSTA is in the
                background.
              </p>
            </div>
            {permission === 'granted' ? (
              <div className="row" style={{ gap: 8, alignItems: 'center' }}>
                <span className="badge badge-soft badge-no-dot">Alerts on</span>
                <Button variant="secondary" size="sm" onClick={sendTestAlert}>
                  Send test
                </Button>
              </div>
            ) : permission === 'denied' ? (
              <span className="xs muted">Blocked in your browser settings</span>
            ) : (
              <Button size="sm" onClick={enableAlerts}>
                Enable alerts
              </Button>
            )}
          </div>
        </Card>
      ) : null}

      <div className="row">
        <button type="button" className="chip" aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>
          All <span className="chip-count">{notifications.length}</span>
        </button>
        <button type="button" className="chip" aria-pressed={filter === 'unread'} onClick={() => setFilter('unread')}>
          Unread <span className="chip-count">{unread.length}</span>
        </button>
      </div>

      <Card>
        {visible.length === 0 ? (
          <EmptyState
            illustration={<EmptyNotificationsIllustration />}
            title={filter === 'unread' ? 'You are all caught up' : 'No notifications yet'}
            description="Updates about your tickets and assigned tasks will appear here."
          />
        ) : (
          <ul style={{ padding: '0 var(--sp-5)' }}>
            {visible.map((notification) => {
              const ticket = getTicket(notification.ticketId)
              const to = ticket ? ticketPathFor(currentUser.role, ticket.id) : '#'
              return (
                <li key={notification.id} className="ticket-list-item">
                  <span
                    aria-hidden="true"
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      marginTop: 8,
                      flexShrink: 0,
                      background: notification.read ? 'var(--border)' : 'var(--blue)',
                    }}
                  />
                  <div className="grow">
                    <div className="row-between">
                      <strong style={{ fontSize: 'var(--fs-sm)' }}>{notification.title}</strong>
                      <span className="xs muted">{timeAgo(notification.createdAt)}</span>
                    </div>
                    <p className="small muted" style={{ marginTop: 2 }}>
                      {notification.message}
                    </p>
                    {ticket ? (
                      <Link
                        to={to}
                        className="small strong"
                        style={{ display: 'inline-block', marginTop: 4 }}
                        onClick={() => handleOpen(notification)}
                      >
                        View {ticket.ticketNumber} →
                      </Link>
                    ) : (
                      <span className="xs muted">Ticket no longer available.</span>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </Card>
      {!notifications.length ? (
        <p className="xs muted center">
          <BellOff size={13} aria-hidden="true" style={{ verticalAlign: -2 }} /> Notifications are
          generated by ticket actions.
        </p>
      ) : null}
    </div>
  )
}
