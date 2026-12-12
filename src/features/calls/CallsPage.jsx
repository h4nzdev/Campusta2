import { useState } from 'react'
import { Phone, PhoneCall, PhoneIncoming, PhoneOutgoing, Video } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { Avatar } from '../../components/ui/Avatar'
import { Button } from '../../components/ui/Button'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { EmptyState } from '../../components/ui/EmptyState'
import { PageHeader } from '../../components/ui/PageHeader'
import { SearchInput } from '../../components/ui/Field'
import { NoResultsIllustration } from '../../components/illustrations/Illustrations'
import { ROLE_LABELS, formatDateTime } from '../../lib/format'
import { useCall } from './CallContext'
import { formatCallDuration } from './callSignaling'

export function CallsPage() {
  const { currentUser } = useApp()
  const { call, contacts, onlineUsers, callLog, startCall } = useCall()
  const [search, setSearch] = useState('')
  const isAdmin = currentUser?.role === 'admin'

  const filtered = contacts.filter((person) =>
    [person.name, person.email, person.courseOrDepartment, ROLE_LABELS[person.role]]
      .join(' ')
      .toLowerCase()
      .includes(search.trim().toLowerCase()),
  )

  const sorted = [...filtered].sort((a, b) => {
    const aOnline = onlineUsers.has(a.id) ? 1 : 0
    const bOnline = onlineUsers.has(b.id) ? 1 : 0
    if (aOnline !== bOnline) return bOnline - aOnline
    return a.name.localeCompare(b.name)
  })

  const callDisabled = call.status !== 'idle'

  return (
    <div className="stack-md">
      <PageHeader
        title="Voice & video calls"
        description={
          isAdmin
            ? 'Call maintenance personnel directly over WebRTC for urgent coordination.'
            : 'Call an administrator over WebRTC when you need quick guidance on a task.'
        }
      />

      <div className="callout">
        <PhoneCall size={17} aria-hidden="true" />
        <span>
          Calls work peer-to-peer between signed-in <strong>Administrators</strong> and{' '}
          <strong>Service Personnel</strong> who currently have CAMPUSTA open.
        </span>
      </div>

      {contacts.length > 3 ? (
        <SearchInput
          id="calls-search"
          value={search}
          onChange={setSearch}
          placeholder={isAdmin ? 'Search maintenance staff' : 'Search administrators'}
          label="Search contacts"
        />
      ) : null}

      <Card>
        <CardHeader
          title={isAdmin ? 'Service personnel' : 'Administrators'}
          description={`${onlineUsers.size ? Array.from(onlineUsers.values()).filter((p) => p.userId !== currentUser?.id).length : 0} online right now`}
        />
        <CardBody className="stack-md">
          {!sorted.length ? (
            <EmptyState
              illustration={<NoResultsIllustration />}
              title={contacts.length ? 'No contacts match your search' : 'No contacts available yet'}
              description={
                contacts.length
                  ? 'Try clearing your search filter.'
                  : isAdmin
                    ? 'Create a maintenance account under Personnel first.'
                    : 'No administrator accounts were found.'
              }
              compact
            />
          ) : (
            sorted.map((person) => {
              const presence = onlineUsers.get(person.id)
              const online = Boolean(presence)
              const busy = Boolean(presence?.busy)
              return (
                <div className="row-between" key={person.id} style={{ gap: 'var(--sp-3)', flexWrap: 'wrap' }}>
                  <div className="row grow" style={{ gap: 'var(--sp-3)', minWidth: 200 }}>
                    <Avatar user={person} />
                    <div style={{ minWidth: 0 }}>
                      <div className="row" style={{ gap: 8 }}>
                        <strong className="small">{person.name}</strong>
                        <span className={`presence-pill ${busy ? 'busy' : online ? 'online' : 'offline'}`}>
                          <span className="presence-dot" aria-hidden="true" />
                          {busy ? 'In a call' : online ? 'Online' : 'Offline'}
                        </span>
                      </div>
                      <p className="xs muted wrap-anywhere">
                        {person.courseOrDepartment || ROLE_LABELS[person.role]} · {person.email}
                      </p>
                    </div>
                  </div>
                  <div className="row" style={{ gap: 8 }}>
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={callDisabled || busy || !online}
                      onClick={() => startCall(person, { mode: 'audio' })}
                      title={
                        !online
                          ? `${person.name} is offline`
                          : busy
                            ? `${person.name} is on another call`
                            : `Voice call ${person.name}`
                      }
                    >
                      <Phone size={15} aria-hidden="true" />
                      Voice
                    </Button>
                    <Button
                      size="sm"
                      variant="primary"
                      disabled={callDisabled || busy || !online}
                      onClick={() => startCall(person, { mode: 'video' })}
                      title={
                        !online
                          ? `${person.name} is offline`
                          : busy
                            ? `${person.name} is on another call`
                            : `Video call ${person.name}`
                      }
                    >
                      <Video size={15} aria-hidden="true" />
                      Video
                    </Button>
                  </div>
                </div>
              )
            })
          )}
        </CardBody>
      </Card>

      {callLog.length ? (
        <Card>
          <CardHeader title="Recent calls" description="Calls from this browser session." />
          <CardBody className="stack-sm">
            {callLog.map((entry) => (
              <div key={entry.id} className="row-between" style={{ gap: 8, flexWrap: 'wrap' }}>
                <div className="row" style={{ gap: 10 }}>
                  {entry.direction === 'incoming' ? (
                    <PhoneIncoming size={16} aria-hidden="true" style={{ color: 'var(--blue)' }} />
                  ) : (
                    <PhoneOutgoing size={16} aria-hidden="true" style={{ color: 'var(--muted)' }} />
                  )}
                  <div>
                    <div className="small strong">
                      {entry.peer?.name} · {entry.mode === 'video' ? 'Video' : 'Voice'}
                    </div>
                    <div className="xs muted">
                      {entry.outcome}
                      {entry.durationSeconds > 0 ? ` · ${formatCallDuration(entry.durationSeconds)}` : ''}
                      {entry.ticket ? ` · ${entry.ticket.ticketNumber}` : ''}
                    </div>
                  </div>
                </div>
                <span className="xs muted">{formatDateTime(entry.at)}</span>
              </div>
            ))}
          </CardBody>
        </Card>
      ) : null}
    </div>
  )
}
