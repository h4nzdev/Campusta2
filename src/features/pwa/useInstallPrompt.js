import { useCallback, useEffect, useState } from 'react'
import {
  getInstallPrompt,
  promptInstall as runInstallPrompt,
  subscribeInstallPrompt,
} from './installPromptStore'

export function isStandalone() {
  if (typeof window === 'undefined') return false
  return (
    window.matchMedia?.('(display-mode: standalone)').matches === true ||
    window.navigator.standalone === true
  )
}

/** iOS only installs from Safari, where no beforeinstallprompt event exists. */
export function isIosSafari() {
  if (typeof navigator === 'undefined') return false
  const ua = navigator.userAgent ?? ''
  const iosDevice =
    /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  const otherBrowser = /CriOS|FxiOS|EdgiOS|OPiOS/.test(ua)
  return iosDevice && !otherBrowser
}

export function useInstallPrompt() {
  const [promptEvent, setPromptEvent] = useState(() => getInstallPrompt())
  const [installed, setInstalled] = useState(isStandalone)
  const [ios, setIos] = useState(isIosSafari)

  useEffect(() => {
    setIos(isIosSafari())
    setInstalled(isStandalone())

    const unsubscribe = subscribeInstallPrompt(setPromptEvent)
    const onInstalled = () => setInstalled(true)

    window.addEventListener('appinstalled', onInstalled)
    return () => {
      unsubscribe()
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  const promptInstall = useCallback(async () => {
    const outcome = await runInstallPrompt()
    if (outcome === 'accepted') setInstalled(true)
    return outcome
  }, [])

  return { canPrompt: Boolean(promptEvent), installed, isIos: ios, promptInstall }
}
