import {
  fetchCampusState,
  registerAccount,
  requestRegistrationCode,
  signInWithPassword,
  submitCampusAction,
} from './campusStore.js'
import { getSupabase, supabaseConfigured } from './supabaseClient.js'

const listeners = new Set()
let state = null
const sessionKey = 'campusta:v1:session'
let userId = sessionStorage.getItem(sessionKey)
const emit = () => listeners.forEach(fn=>fn())

// Realtime sync: every client that saves broadcasts a ping on a public Supabase
// channel, and the other clients reload the state so notifications and counts
// update without a manual refresh.
const CHANNEL_NAME = 'campusta:state'
let channel = null
let refreshTimer = null
let refreshInFlight = false

async function refreshFromRealtime() {
  if (refreshInFlight) return
  refreshInFlight = true
  try {
    state = await fetchCampusState()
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
      refreshFromRealtime()
    }, 250)
  })
  next.subscribe()
  channel = next
}

function announceStateChange() {
  channel?.send({ type: 'broadcast', event: 'state-changed', payload: { at: Date.now() } }).catch(() => {})
}

export const repository = {
  subscribe(fn){listeners.add(fn); return ()=>listeners.delete(fn)},
  getState:()=>state, getSessionUserId:()=>userId,
  async load(){
    state=await fetchCampusState()
    connectRealtime()
    emit()
  },
  async signIn(email,password){
    const user=await signInWithPassword(email,password)
    sessionStorage.setItem(sessionKey,user.id);userId=user.id;emit();return user
  },
  async signOut(){sessionStorage.removeItem(sessionKey);userId=null;emit()},
  requestCode:(email,name)=>requestRegistrationCode(email,name),
  register:(payload)=>registerAccount(payload),
}
let queue = Promise.resolve()
for(const name of ['submitReport','reviewTicket','assignTicket','returnForWork','closeTicket','updatePriority','startWork','addWorkNote','submitResolution','saveLocation','setLocationActive','deleteLocation','saveCategory','setCategoryActive','savePersonnel','markNotificationRead','markAllNotificationsRead','updateSettings']) {
  repository[name]=(...args)=>{
    const actor=userId
    const action=queue.then(async()=>{
      const data=await submitCampusAction(name,actor,args)
      state=data.state; emit(); announceStateChange(); return data.result
    })
    queue=action.catch(()=>{});return action
  }
}
