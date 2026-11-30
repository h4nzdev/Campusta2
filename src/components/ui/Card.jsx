export function Card({ children, className = '', ...rest }) {
  return (
    <section className={`card ${className}`} {...rest}>
      {children}
    </section>
  )
}

export function CardHeader({ title, description, actions, id }) {
  return (
    <div className="card-head">
      <div>
        <h2 className="card-title" id={id}>
          {title}
        </h2>
        {description ? <p className="small muted" style={{ marginTop: 2 }}>{description}</p> : null}
      </div>
      {actions ? <div className="row">{actions}</div> : null}
    </div>
  )
}

export function CardBody({ children, className = '', ...rest }) {
  return (
    <div className={`card-body ${className}`} {...rest}>
      {children}
    </div>
  )
}
