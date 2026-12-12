export const CALL_CHANNEL = 'campusta:calls'

export const ICE_SERVERS = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
]

/** Only administrators and maintenance (personnel) can call each other. */
export function canCallRole(callerRole, targetRole) {
  return (
    (callerRole === 'admin' && targetRole === 'personnel') ||
    (callerRole === 'personnel' && targetRole === 'admin')
  )
}

/** Returns the list of users the signed-in user is permitted to call. */
export function getCallContacts(users = [], currentUser) {
  if (!currentUser) return []
  return users.filter(
    (user) => user.id !== currentUser.id && canCallRole(currentUser.role, user.role),
  )
}

export function formatCallDuration(seconds) {
  const total = Math.max(0, Math.floor(Number(seconds) || 0))
  const mins = Math.floor(total / 60)
  const secs = total % 60
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

export function createCallId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `call-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}
