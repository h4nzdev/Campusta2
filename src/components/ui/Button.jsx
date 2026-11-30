import { Link } from 'react-router-dom'

const VARIANT_CLASS = {
  primary: 'btn-primary',
  secondary: 'btn-secondary',
  yellow: 'btn-yellow',
  ghost: 'btn-ghost',
  danger: 'btn-danger',
  softDanger: 'btn-soft-danger',
}

const SIZE_CLASS = {
  sm: 'btn-sm',
  md: '',
  lg: 'btn-lg',
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  block = false,
  className = '',
  type = 'button',
  ...rest
}) {
  const classes = ['btn', VARIANT_CLASS[variant] ?? '', SIZE_CLASS[size] ?? '', block ? 'btn-block' : '', className]
    .filter(Boolean)
    .join(' ')
  return (
    <button type={type} className={classes} {...rest}>
      {children}
    </button>
  )
}

export function ButtonLink({ children, to, variant = 'primary', size = 'md', block = false, className = '', ...rest }) {
  const classes = ['btn', VARIANT_CLASS[variant] ?? '', SIZE_CLASS[size] ?? '', block ? 'btn-block' : '', className]
    .filter(Boolean)
    .join(' ')
  return (
    <Link to={to} className={classes} {...rest}>
      {children}
    </Link>
  )
}
