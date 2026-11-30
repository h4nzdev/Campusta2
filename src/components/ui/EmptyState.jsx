export function EmptyState({ illustration, title, description, action, compact = false }) {
  return (
    <div className="empty" style={compact ? { padding: '24px 16px' } : undefined}>
      {illustration ? <div className="empty-art">{illustration}</div> : null}
      <h3>{title}</h3>
      {description ? <p>{description}</p> : null}
      {action}
    </div>
  )
}
