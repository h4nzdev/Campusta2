import { initials } from '../../lib/format'

export function Avatar({ user, size = 'md', label }) {
  const name = user?.name ?? label ?? '?'
  const cls = size === 'sm' ? 'avatar avatar-sm' : size === 'lg' ? 'avatar avatar-lg' : 'avatar'
  return (
    <span className={cls} aria-hidden="true" title={name}>
      {user?.avatar || initials(name)}
    </span>
  )
}
