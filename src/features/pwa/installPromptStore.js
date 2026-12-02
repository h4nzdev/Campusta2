/**
 * Captures the browser's install event the moment the bundle loads.
 *
 * `beforeinstallprompt` can fire before React mounts (or before an effect
 * subscribes), and a deferred prompt that is missed cannot be re-created, so the
 * event is stored here at import time and the install UI reads it later.
 */
let deferredPrompt = null
const listeners = new Set()

function notify() {
  listeners.forEach((listener) => listener(deferredPrompt))
}

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault()
    deferredPrompt = event
    notify()
  })
  window.addEventListener('appinstalled', () => {
    deferredPrompt = null
    notify()
  })
}

export function getInstallPrompt() {
  return deferredPrompt
}

export function subscribeInstallPrompt(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** Opens the browser's own install dialog. Returns 'unavailable' without an event. */
export async function promptInstall() {
  const event = deferredPrompt
  if (!event) return 'unavailable'
  deferredPrompt = null
  notify()
  event.prompt()
  try {
    const choice = await event.userChoice
    return choice?.outcome ?? 'dismissed'
  } catch {
    return 'dismissed'
  }
}
