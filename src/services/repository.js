import {
  createPersonnelAccount as createPersonnelAccountRpc,
  fetchCampusState,
  registerAccount,
  requestRegistrationCode,
  resetPersonnelPassword as resetPersonnelPasswordRpc,
  signInWithPassword,
  submitCampusAction,
} from './campusStore.js'
import { getSupabase, supabaseConfigured } from './supabaseClient.js'

const listeners = new Set()
let state = null

// Persistent session: the signed-in user id is kept in localStorage with an expiry
// so a phone does not ask for the password again every time the app is reopened.
const SESSION_KEY = 'campusta:v1:session'
const SESSION_DAYS = 30
const DAY_MS = 24 * 60 * 60 * 1000

function storageAvailable(kind) {
  try {
    return typeof window !== 'undefined' && Boolean(window[kind])
  } catch {
    return false
  }
}

function readSession() {
  if (!storageAvailable('localStorage')) return null
  try {
    const raw = window.localStorage.getItem(SESSION_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed?.userId) return null
    if (!parsed.expiresAt || Date.parse(parsed.expiresAt) <= Date.now()) {
      window.localStorage.removeItem(SESSION_KEY)
      return null
    }
    return parsed
  } catch {
    return null
  }
}

function writeSession(nextUserId) {
  if (!storageAvailable('localStorage')) return
  const issuedAt = Date.now()
  try {
    window.localStorage.setItem(
      SESSION_KEY,
      JSON.stringify({
        userId: nextUserId,
        issuedAt: new Date(issuedAt).toISOString(),
        expiresAt: new Date(issuedAt + SESSION_DAYS * DAY_MS).toISOString(),
      }),
    )
  } catch {
    // Storage full or blocked: the session simply stays for this page load.
  }
}

function clearSession() {
  try {
    window.localStorage.removeItem(SESSION_KEY)
    window.sessionStorage.removeItem(SESSION_KEY)
  } catch {
    // Nothing to clear.
  }
}

// Adopt a session left in sessionStorage by an earlier build, then drop it.
function readInitialUserId() {
  const stored = readSession()
  if (stored) return stored.userId
  if (!storageAvailable('sessionStorage')) return null
  const legacy = window.sessionStorage.getItem(SESSION_KEY)
  if (!legacy) return null
  writeSession(legacy)
  window.sessionStorage.removeItem(SESSION_KEY)
  return legacy
}

let userId = readInitialUserId()
const emit = () => listeners.forEach(fn=>fn())

// Realtime sync: every client that saves broadcasts a ping on a public Supabase
// channel, and the other clients reload the state so notifications and counts
// update without a manual refresh.
const CHANNEL_NAME = 'campusta:state'
const BACKGROUND_SYNC_MIN_MS = 10000
let channel = null
let refreshTimer = null
let refreshInFlight = false
let lastSyncedAt = 0

async function refreshFromRealtime(force = false) {
  if (refreshInFlight) return
  if (!force && Date.now() - lastSyncedAt < BACKGROUND_SYNC_MIN_MS) return
  refreshInFlight = true
  try {
    state = await fetchCampusState()
    lastSyncedAt = Date.now()
    emit()
  } catch {
    // Keep the last known state; the next realtime ping or reload will retry.
  } finally {
    refreshInFlight = false
  }
}

function connectRealtime() {
  if (!supabaseConfigured || channel) return
  const client = getSupabase()
  const next = client.channel(CHANNEL_NAME, { config: { broadcast: { self: false } } })
  next.on('broadcast', { event: 'state-changed' }, () => {
    if (refreshTimer) return
    refreshTimer = setTimeout(() => {
      refreshTimer = null
      refreshFromRealtime(true)
    }, 250)
  })
  next.subscribe()
  channel = next
}

// Realtime sockets are paused by mobile browsers in the background, so the app
// also re-reads the state on a timer and whenever it returns to the foreground.
let pollTimer = null
function startBackgroundSync() {
  if (pollTimer || typeof window === 'undefined') return
  pollTimer = window.setInterval(() => refreshFromRealtime(false), 60000)
  const syncOnForeground = () => {
    if (document.visibilityState && document.visibilityState !== 'visible') return
    refreshFromRealtime(false)
  }
  document.addEventListener('visibilitychange', syncOnForeground)
  window.addEventListener('focus', syncOnForeground)
  window.addEventListener('online', () => refreshFromRealtime(true))
}

function announceStateChange() {
  channel?.send({ type: 'broadcast', event: 'state-changed', payload: { at: Date.now() } }).catch(() => {})
}

export const repository = {
  subscribe(fn){listeners.add(fn); return ()=>listeners.delete(fn)},
  getState:()=>state, getSessionUserId:()=>userId,
  async load(){
    state=await fetchCampusState()
    lastSyncedAt = Date.now()
    connectRealtime()
    startBackgroundSync()
    // Drop a session whose account no longer exists, and extend the expiry of a valid one.
    if (userId && !state.users.some((user) => user.id === userId)) {
      userId = null
      clearSession()
    } else if (userId) {
      writeSession(userId)
    }
    emit()
  },
  async signIn(email,password){
    const user=await signInWithPassword(email,password)
    userId=user.id;writeSession(user.id);emit();return user
  },
  async signOut(){clearSession();userId=null;emit()},
  requestCode:(email,name)=>requestRegistrationCode(email,name),
  register:(payload)=>registerAccount(payload),
  // Administrator-only account creation for maintenance staff.
  async createPersonnelAccount(payload){
    const user = await createPersonnelAccountRpc(userId, payload)
    await refreshFromRealtime(true)
    announceStateChange()
    return user
  },
  async resetPersonnelPassword(personnelId, password){
    const result = await resetPersonnelPasswordRpc(userId, personnelId, password)
    return result
  },
}
let queue = Promise.resolve()
for(const name of ['submitReport','reviewTicket','assignTicket','returnForWork','closeTicket','updatePriority','startWork','addWorkNote','submitResolution','saveLocation','setLocationActive','deleteLocation','saveCategory','setCategoryActive','savePersonnel','markNotificationRead','markAllNotificationsRead','updateSettings']) {
  repository[name]=(...args)=>{
    const actor=userId
    const action=queue.then(async()=>{
      const data=await submitCampusAction(name,actor,args)
      state=data.state; lastSyncedAt = Date.now(); emit(); announceStateChange(); return data.result
    })
    queue=action.catch(()=>{});return action
  }
}
