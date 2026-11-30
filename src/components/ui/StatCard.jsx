export function StatCard({ label, value, note, icon, tone = 'blue' }) {
  return (
    <div className="stat-card">
      <div className="row-between">
        <span className="stat-label">{label}</span>
        {icon ? <span className={`stat-icon ${tone === 'yellow' ? 'yellow' : ''}`}>{icon}</span> : null}
      </div>
      <span className="stat-value">{value}</span>
      {note ? <span className="stat-note">{note}</span> : null}
    </div>
  )
}
