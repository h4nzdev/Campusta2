import { getSupabase } from './supabaseClient.js'
import { createWorkflow } from './ticketWorkflow.js'

const ADMIN_ACTIONS = new Set([
  'saveLocation',
  'setLocationActive',
  'deleteLocation',
  'saveCategory',
  'setCategoryActive',
  'savePersonnel',
  'reviewTicket',
  'assignTicket',
  'returnForWork',
  'closeTicket',
  'updatePriority',
])

const TICKET_ACTOR_ACTIONS = new Set([
  'startWork',
  'addWorkNote',
  'submitResolution',
  'reviewTicket',
  'assignTicket',
  'returnForWork',
  'closeTicket',
  'updatePriority',
])

const COMMANDS = new Set([
  ...ADMIN_ACTIONS,
  'submitReport',
  'startWork',
  'addWorkNote',
  'submitResolution',
  'updateSettings',
  'markNotificationRead',
  'markAllNotificationsRead',
])

async function load() {
  const { data, error } = await getSupabase().rpc('campusta_load_state')
  if (error) throw new Error(`Supabase: ${error.message}`)
  if (!data) throw new Error('Supabase returned no state. Run supabase/schema.sql first.')
  return data
}

export const fetchCampusState = async () => (await load()).state

async function applyAction(name, actor, args, state) {
  if (!COMMANDS.has(name)) throw new Error('Unknown action.')
  if (!Array.isArray(args) || args.length > 2) throw new Error('Invalid arguments.')
  const user = state.users.find((u) => u.id === actor)
  if (!user || (ADMIN_ACTIONS.has(name) && user.role !== 'admin')) {
    throw new Error('Choose an authorized demo account.')
  }

  const next = [...args]
  if (name === 'submitReport') next[0] = { ...next[0], reporterId: actor }
  if (TICKET_ACTOR_ACTIONS.has(name)) next[1] = { ...next[1], actorId: actor }
  if (name === 'markAllNotificationsRead') next[0] = actor
  if (
    name === 'markNotificationRead' &&
    !state.notifications.some((n) => n.id === next[0] && n.recipientId === actor)
  ) {
    throw new Error('Notification not found.')
  }

  const workflow = createWorkflow(state)
  const result = await workflow[name](...next)
  return { state: workflow.getState(), result }
}

export async function signInWithPassword(email, password) {
  if (!email || !password) throw new Error('Enter your email and password.')
  const { data, error } = await getSupabase().rpc('campusta_sign_in', {
    p_email: email,
    p_password: password,
  })
  if (error) {
    const invalid = error.message?.includes('CAMPUSTA_INVALID_LOGIN') || error.code === 'P0001'
    if (!invalid) {
      if (error.code === 'PGRST202' || error.message?.includes('schema cache')) {
        throw new Error(
          'Sign-in is not set up in Supabase yet. Run supabase/auth.sql in the SQL Editor, then try again.',
        )
      }
      throw new Error(`Supabase: ${error.message}`)
    }
  }
  if (!data) throw new Error('Incorrect email or password.')
  return data
}

const REGISTRATION_ERRORS = {
  CAMPUSTA_INVALID_EMAIL: 'Use your USPF email address (name@uspf.edu.ph).',
  CAMPUSTA_EMAIL_TAKEN: 'An account already uses this email. Sign in instead.',
  CAMPUSTA_WEAK_PASSWORD: 'Use a password with at least 8 characters.',
  CAMPUSTA_CODE_MISSING: 'Request a verification code first.',
  CAMPUSTA_CODE_EXPIRED: 'That code expired. Send a new one.',
  CAMPUSTA_INVALID_CODE: 'That code is incorrect. Check the email and try again.',
  CAMPUSTA_TOO_MANY_ATTEMPTS: 'Too many incorrect codes. Send a new one.',
  CAMPUSTA_CODE_RATE_LIMITED: 'A code was just sent. Wait a minute before asking for another.',
}

function registrationError(error) {
  const message = String(error?.message ?? '')
  const known = Object.keys(REGISTRATION_ERRORS).find((code) => message.includes(code))
  if (known) return new Error(REGISTRATION_ERRORS[known])
  if (error?.code === 'PGRST202' || message.includes('schema cache')) {
    return new Error(
      'Registration is not set up in Supabase yet. Run supabase/registration.sql in the SQL Editor.',
    )
  }
  return new Error(`Supabase: ${message}`)
}

/** Step 1: the database checks the @uspf.edu.ph rule and issues a code. */
export async function requestRegistrationCode(email, name) {
  const { data, error } = await getSupabase().rpc('campusta_register_start', {
    p_email: email,
    p_name: name ?? '',
  })
  if (error) throw registrationError(error)
  if (!data?.code) throw new Error('Supabase did not return a verification code.')
  return data
}

/** Step 3: verifies the code, then stores the new account and its password hash. */
export async function registerAccount({ email, code, password, profile }) {
  const { data, error } = await getSupabase().rpc('campusta_register', {
    p_email: email,
    p_code: code,
    p_password: password,
    p_profile: profile ?? {},
  })
  if (error) throw registrationError(error)
  if (!data) throw new Error('The account could not be created.')
  if (data.ok === false) throw registrationError({ message: data.error })
  return data.user
}

export async function submitCampusAction(name, actor, args) {
  const { state, revision } = await load()
  const response = await applyAction(name, actor, args, state)
  const { error } = await getSupabase().rpc('campusta_save_state', {
    p_state: response.state,
    p_expected_revision: revision,
  })
  if (error) {
    const conflict = error.message?.includes('CAMPUSTA_CONFLICT') || error.code === 'P0001'
    const staleFunction = error.message?.includes('DELETE requires a WHERE clause')
    throw new Error(
      conflict
        ? 'Another reviewer changed the data. Refresh and try again.'
        : staleFunction
          ? 'The database still has the old save function. Run supabase/fix-save-state.sql in the Supabase SQL Editor, then try again.'
          : `Supabase: ${error.message}`,
    )
  }
  return response
}
