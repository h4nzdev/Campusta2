/** Registers the service worker that makes CAMPUSTA installable. */
export function registerServiceWorker() {
  if (!import.meta.env.PROD) return
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return

  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((error) => {
      console.warn('CAMPUSTA: service worker registration failed.', error)
    })
  })
}
