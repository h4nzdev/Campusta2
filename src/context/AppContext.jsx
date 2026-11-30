import { createContext, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import { repository } from '../services/repository'
const getErrorMessage = error => error?.message || 'Request failed.'

const AppContext = createContext(null)

let toastSeq = 0

export function AppProvider({ children }) {
  const [ready,setReady] = useState(false), [error,setError] = useState('')
  useEffect(()=>{let current=true; repository.load().then(()=>{if(current)setReady(true)}).catch(e=>{if(current)setError(e.message)});return ()=>{current=false}},[])
  if(!ready) return <main className="card card-pad" role="status"><h1>CAMPUSTA</h1><p>{error || 'Connecting to campus maintenance…'}</p>{error && <button onClick={()=>window.location.reload()}>Retry connection</button>}</main>
  return <ConnectedProvider>{children}</ConnectedProvider>
}
function ConnectedProvider({ children }) {
  const state = useSyncExternalStore(repository.subscribe, repository.getState)
  const sessionUserId = useSyncExternalStore(
    repository.subscribe,
    repository.getSessionUserId,
  )
  const [toasts, setToasts] = useState([])

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const notify = useCallback(
    (message, tone = 'info') => {
      const id = ++toastSeq
      setToasts((prev) => [...prev, { id, message, tone }])
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id))
      }, 4500)
    },
    [],
  )

  const currentUser = sessionUserId
    ? state.users.find((u) => u.id === sessionUserId) ?? null
    : null

  const signIn = useCallback(async (email, password) => {
    return repository.signIn(email, password)
  }, [])

  const signOut = useCallback(async () => {
    await repository.signOut()
  }, [])

  /** Runs a repository action, reporting thrown errors as a toast. */
  const run = useCallback(
    async (action, successMessage) => {
      try {
        const result = await action()
        if (successMessage) notify(successMessage, 'success')
        return { ok: true, result }
      } catch (error) {
        notify(getErrorMessage(error), 'error')
        return { ok: false, error }
      }
    },
    [notify],
  )

  const value = useMemo(() => {
    const getUser = (id) => state.users.find((u) => u.id === id)
    const getLocation = (id) => state.locations.find((l) => l.id === id)
    const getCategory = (id) => state.categories.find((c) => c.id === id)
    const getTicket = (id) => state.tickets.find((t) => t.id === id)
    const getActiveAssignment = (ticketId) =>
      state.assignments.find((a) => a.ticketId === ticketId && a.active)
    const attachmentsFor = (ticketId, kind) =>
      state.attachments.filter((a) => a.ticketId === ticketId && (!kind || a.kind === kind))
    const updatesFor = (ticketId) =>
      state.updates
        .filter((u) => u.ticketId === ticketId)
        .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
    const notificationsFor = (userId) =>
      state.notifications
        .filter((n) => n.recipientId === userId)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    const unreadCount = currentUser
      ? state.notifications.filter((n) => n.recipientId === currentUser.id && !n.read).length
      : 0

    return {
      state,
      currentUser,
      signIn,
      signOut,
      notify,
      run,
      toasts,
      dismissToast,
      getUser,
      getLocation,
      getCategory,
      getTicket,
      getActiveAssignment,
      attachmentsFor,
      updatesFor,
      notificationsFor,
      unreadCount,
      repo: repository,
      settings: state.settings ?? {},
    }
  }, [state, currentUser, signIn, signOut, notify, run, toasts, dismissToast])

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const context = useContext(AppContext)
  if (!context) throw new Error('useApp must be used inside <AppProvider>')
  return context
}

export function useSessionUser() {
  const { currentUser } = useApp()
  return currentUser
}
