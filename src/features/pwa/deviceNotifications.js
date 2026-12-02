/**
 * Device (system) notifications, shown by the service worker so they still appear
 * when the CAMPUSTA tab is in the background.
 */

export function deviceNotificationsSupported() {
  return (
    typeof window !== 'undefined' &&
    typeof Notification !== 'undefined' &&
    'serviceWorker' in navigator
  )
}

export function deviceNotificationsPermission() {
  if (!deviceNotificationsSupported()) return 'unsupported'
  return Notification.permission
}

export function deviceNotificationsGranted() {
  return deviceNotificationsPermission() === 'granted'
}

/** Must be called from a user gesture, otherwise browsers ignore the request. */
export async function requestDeviceNotifications() {
  if (!deviceNotificationsSupported()) return 'unsupported'
  if (Notification.permission === 'granted') return 'granted'
  try {
    return await Notification.requestPermission()
  } catch {
    return 'denied'
  }
}

/** Shows a system notification for a new campus update. */
export async function showDeviceNotification({ title, body, url = '/', tag }) {
  if (!deviceNotificationsGranted()) return false
  const options = {
    body,
    icon: '/icons/icon-192.png',
    badge: '/icons/icon-192.png',
    tag,
    data: { url },
  }
  try {
    const registration = await navigator.serviceWorker.getRegistration()
    if (registration) {
      await registration.showNotification(title, options)
      return true
    }
  } catch {
    // Fall through to the plain Notification constructor.
  }
  try {
    new Notification(title, options)
    return true
  } catch {
    return false
  }
}
