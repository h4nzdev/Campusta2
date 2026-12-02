import { useCallback, useEffect, useState } from 'react'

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
  const [promptEvent, setPromptEvent] = useState(null)
  const [installed, setInstalled] = useState(isStandalone)
  const [ios, setIos] = useState(isIosSafari)

  useEffect(() => {
    setIos(isIosSafari())
    setInstalled(isStandalone())

    const onBeforeInstall = (event) => {
      event.preventDefault()
      setPromptEvent(event)
    }
    const onInstalled = () => {
      setInstalled(true)
      setPromptEvent(null)
    }

    window.addEventListener('beforeinstallprompt', onBeforeInstall)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  const promptInstall = useCallback(async () => {
    if (!promptEvent) return 'unavailable'
    promptEvent.prompt()
    try {
      const choice = await promptEvent.userChoice
      return choice?.outcome ?? 'dismissed'
    } finally {
      setPromptEvent(null)
    }
  }, [promptEvent])

  return { canPrompt: Boolean(promptEvent), installed, isIos: ios, promptInstall }
}
