import { getSupabase, supabaseConfigured } from '../../services/supabaseClient.js'
import { CALL_CHANNEL, ICE_SERVERS, canCallRole, createCallId, formatCallDuration, getCallContacts } from './callRules.js'

export { CALL_CHANNEL, ICE_SERVERS, canCallRole, createCallId, formatCallDuration, getCallContacts }

/**
 * Joins the shared Supabase Realtime channel used for presence and WebRTC signaling.
 * Returns `{ send, trackPresence, unsubscribe }`.
 */
export function connectCallChannel({ user, onSignal, onPresence }) {
  if (!supabaseConfigured || !user) return null
  const client = getSupabase()
  const channel = client.channel(CALL_CHANNEL, {
    config: {
      broadcast: { self: false },
      presence: { key: user.id },
    },
  })

  channel.on('broadcast', { event: 'call-signal' }, ({ payload }) => {
    if (!payload || payload.toUserId !== user.id) return
    onSignal?.(payload)
  })

  const syncPresence = () => {
    const state = channel.presenceState()
    const online = new Map()
    Object.entries(state).forEach(([key, entries]) => {
      const latest = Array.isArray(entries) ? entries.at(-1) : null
      if (latest) online.set(key, latest)
    })
    onPresence?.(online)
  }

  channel.on('presence', { event: 'sync' }, syncPresence)
  channel.on('presence', { event: 'join' }, syncPresence)
  channel.on('presence', { event: 'leave' }, syncPresence)

  let subscribed = false
  let pendingPresence = {
    userId: user.id,
    name: user.name,
    role: user.role,
    busy: false,
  }

  channel.subscribe(async (status) => {
    if (status === 'SUBSCRIBED') {
      subscribed = true
      try {
        await channel.track(pendingPresence)
      } catch {
        // Presence tracking is best-effort; broadcast signaling still works.
      }
    }
  })

  return {
    async send(payload) {
      return channel.send({
        type: 'broadcast',
        event: 'call-signal',
        payload,
      })
    },
    async trackPresence(patch) {
      pendingPresence = { ...pendingPresence, ...patch }
      if (!subscribed) return
      try {
        await channel.track(pendingPresence)
      } catch {
        // Ignore transient presence errors.
      }
    },
    unsubscribe() {
      try {
        channel.untrack()
      } catch {
        // Ignore untrack errors on teardown.
      }
      client.removeChannel(channel)
    },
  }
}

/** Plays a soft two-tone ringtone with Web Audio API; returns a stop function. */
export function startRingtone(kind = 'incoming') {
  if (typeof window === 'undefined') return () => {}
  const AudioCtx = window.AudioContext || window.webkitAudioContext
  if (!AudioCtx) return () => {}

  let ctx = null
  let timer = null
  let stopped = false

  const pulse = () => {
    if (stopped) return
    try {
      ctx ??= new AudioCtx()
      if (ctx.state === 'suspended') ctx.resume().catch(() => {})
      const now = ctx.currentTime
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      if (kind === 'incoming') {
        osc.frequency.setValueAtTime(523.25, now)
        osc.frequency.setValueAtTime(659.25, now + 0.16)
      } else {
        osc.frequency.setValueAtTime(440, now)
      }
      gain.gain.setValueAtTime(0.0001, now)
      gain.gain.exponentialRampToValueAtTime(0.06, now + 0.03)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now)
      osc.stop(now + 0.46)
    } catch {
      // Browser autoplay policy may block audio before interaction; fail silently.
    }
  }

  pulse()
  timer = window.setInterval(pulse, kind === 'incoming' ? 1800 : 2400)

  return () => {
    stopped = true
    if (timer) window.clearInterval(timer)
    if (ctx && ctx.state !== 'closed') {
      ctx.close().catch(() => {})
    }
  }
}
