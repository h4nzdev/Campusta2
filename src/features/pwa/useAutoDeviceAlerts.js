import { useEffect } from 'react'
import {
  deviceNotificationsPermission,
  requestDeviceNotifications,
} from './deviceNotifications'

/**
 * Browsers only grant notification permission from a user gesture, so the first
 * tap anywhere in the app is used to ask reporters for device alerts. The card on
 * the Notifications page stays available if the user dismisses this prompt.
 */
export function useAutoDeviceAlerts(eligible = true) {
  useEffect(() => {
    if (!eligible) return undefined
    if (typeof window === 'undefined') return undefined
    if (deviceNotificationsPermission() !== 'default') return undefined

    const ask = () => {
      requestDeviceNotifications()
    }
    window.addEventListener('pointerdown', ask, { once: true })
    return () => window.removeEventListener('pointerdown', ask)
  }, [eligible])
}
