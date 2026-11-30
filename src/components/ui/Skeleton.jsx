export function SkeletonLine({ width = '100%', height = 14 }) {
  return <div className="skeleton" style={{ width, height }} aria-hidden="true" />
}

export function SkeletonCard({ lines = 3 }) {
  return (
    <div className="card card-pad stack" aria-hidden="true">
      <SkeletonLine width="35%" height={18} />
      {Array.from({ length: lines }).map((_, i) => (
        <SkeletonLine key={i} width={i === lines - 1 ? '60%' : '100%'} />
      ))}
    </div>
  )
}

export function LoadingBlock({ label = 'Loading demo data' }) {
  return (
    <div aria-busy="true" aria-label={label} className="stack">
      <div className="stat-grid">
        {Array.from({ length: 4 }).map((_, i) => (
          <div className="skeleton skeleton-card" key={i} />
        ))}
      </div>
      <SkeletonCard lines={4} />
    </div>
  )
}
