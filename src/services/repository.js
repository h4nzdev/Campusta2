import {
  fetchCampusState,
  registerAccount,
  requestRegistrationCode,
  signInWithPassword,
  submitCampusAction,
} from './campusStore.js'

const listeners = new Set()
let state = null
const sessionKey = 'campusta:v1:session'
let userId = sessionStorage.getItem(sessionKey)
const emit = () => listeners.forEach(fn=>fn())
export const repository = {
  subscribe(fn){listeners.add(fn); return ()=>listeners.delete(fn)},
  getState:()=>state, getSessionUserId:()=>userId,
  async load(){state=await fetchCampusState();emit()},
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
      state=data.state; emit(); return data.result
    })
    queue=action.catch(()=>{});return action
  }
}
