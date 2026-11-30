export function ticketPathFor(role, ticketId) {
  if (role === 'admin') return `/admin/tickets/${ticketId}`
  if (role === 'personnel') return `/personnel/tasks/${ticketId}`
  return `/app/reports/${ticketId}`
}

export function notificationBase(role) {
  if (role === 'admin') return '/admin'
  if (role === 'personnel') return '/personnel'
  return '/app'
}
