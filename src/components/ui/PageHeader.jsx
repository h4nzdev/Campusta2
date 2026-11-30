export function PageHeader({ title, description, actions, eyebrow }) {
  return (
    <header className="page-head">
      <div>
        {eyebrow ? <span className="eyebrow" style={{ marginBottom: 8 }}>{eyebrow}</span> : null}
        <h1>{title}</h1>
        {description ? <p>{description}</p> : null}
      </div>
      {actions ? <div className="row">{actions}</div> : null}
    </header>
  )
}
