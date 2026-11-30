import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { useApp } from '../../context/AppContext'
import { STATUS_ORDER } from '../../services/workflow'
import { formatDateTime } from '../../lib/format'
import { prefersReducedMotion } from '../../lib/motion'

export function TicketTimeline({ ticketId }) {
  const { updatesFor, getUser } = useApp()
  const lineRef = useRef(null)
  const updates = updatesFor(ticketId)
  const currentStatus = updates[updates.length - 1]?.newStatus

  useEffect(() => {
    if (prefersReducedMotion() || !lineRef.current) return
    const tween = gsap.fromTo(
      lineRef.current,
      { scaleY: 0 },
      { scaleY: 1, duration: 0.7, ease: 'power2.out', transformOrigin: 'top' },
    )
    return () => tween.kill()
  }, [ticketId, updates.length])

  if (!updates.length) {
    return <p className="muted small">No timeline entries yet.</p>
  }

  const currentIndex = STATUS_ORDER.indexOf(currentStatus)
  const progress = currentIndex < 0 ? 0 : (currentIndex / (STATUS_ORDER.length - 1)) * 100

  return (
    <div className="timeline">
      <span className="timeline-progress" style={{ height: `calc(${progress}% - 8px)` }} ref={lineRef} aria-hidden="true" />
      {updates.map((update, index) => {
        const actor = getUser(update.actorId)
        const isLast = index === updates.length - 1
        const isDone = !isLast
        return (
          <div
            key={update.id}
            className={`timeline-item ${isLast ? 'is-current' : ''} ${isDone ? 'is-done' : ''}`}
          >
            <span className="timeline-dot" aria-hidden="true" />
            <div className="row" style={{ gap: 8 }}>
              <strong style={{ fontSize: 'var(--fs-sm)' }}>{update.newStatus}</strong>
              {update.previousStatus && update.previousStatus !== update.newStatus ? (
                <span className="xs muted">
                  from {update.previousStatus}
                </span>
              ) : null}
            </div>
            <div className="timeline-meta">
              <span>{actor?.name ?? 'Demo user'}</span>
              <span aria-hidden="true">·</span>
              <time dateTime={update.createdAt}>{formatDateTime(update.createdAt)}</time>
            </div>
            {update.notes ? <p className="timeline-note">{update.notes}</p> : null}
          </div>
        )
      })}
    </div>
  )
}
