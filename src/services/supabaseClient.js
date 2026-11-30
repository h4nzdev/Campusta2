import { createClient } from '@supabase/supabase-js'

const viteEnv = import.meta.env ?? {}
const nodeEnv = globalThis.process?.env ?? {}

const url = String(viteEnv.VITE_SUPABASE_URL || nodeEnv.VITE_SUPABASE_URL || '').trim()
const key = String(
  viteEnv.VITE_SUPABASE_PUBLISHABLE_KEY ||
    viteEnv.VITE_SUPABASE_ANON_KEY ||
    nodeEnv.VITE_SUPABASE_PUBLISHABLE_KEY ||
    nodeEnv.VITE_SUPABASE_ANON_KEY ||
    '',
).trim()

export const supabaseConfigured = Boolean(url && key)

let client

export function getSupabase() {
  if (!supabaseConfigured) {
    throw new Error(
      'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env, then restart.',
    )
  }
  client ??= createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
  return client
}
