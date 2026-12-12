import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { useApp } from '../../context/AppContext'
import {
  ICE_SERVERS,
  canCallRole,
  connectCallChannel,
  createCallId,
  getCallContacts,
  startRingtone,
} from './callSignaling'

const RING_TIMEOUT_MS = 45000

const INITIAL_CALL = {
  status: 'idle', // idle | calling | incoming | connecting | connected
  callId: null,
  mode: 'audio',
  direction: null, // outgoing | incoming
  peer: null,
  ticket: null,
  startedAt: null,
  minimized: false,
}

const CallContext = createContext(null)

function describeMediaError(err, wantVideo) {
  const name = err?.name || ''
  if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
    return wantVideo
      ? 'Camera and microphone permission was denied. Allow access in your browser settings and try again.'
      : 'Microphone permission was denied. Allow microphone access in your browser settings and try again.'
  }
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
    return wantVideo
      ? 'No camera or microphone was found on this device. Try a voice call or check your hardware.'
      : 'No microphone was found on this device.'
  }
  if (name === 'NotReadableError' || name === 'TrackStartError') {
    return 'Your microphone or camera is already in use by another app.'
  }
  return err?.message || 'Could not start media for this call.'
}

export function CallProvider({ children }) {
  const { currentUser, state, notify } = useApp()
  const [call, setCall] = useState(INITIAL_CALL)
  const [localStream, setLocalStream] = useState(null)
  const [remoteStream, setRemoteStream] = useState(null)
  const [micMuted, setMicMuted] = useState(false)
  const [cameraOff, setCameraOff] = useState(false)
  const [onlineUsers, setOnlineUsers] = useState(() => new Map())
  const [callLog, setCallLog] = useState([])
  const [elapsedSeconds, setElapsedSeconds] = useState(0)

  const canUseCalls = currentUser?.role === 'admin' || currentUser?.role === 'personnel'

  const callRef = useRef(call)
  const channelRef = useRef(null)
  const pcRef = useRef(null)
  const localStreamRef = useRef(null)
  const remoteStreamRef = useRef(null)
  const pendingIceRef = useRef([])
  const stopRingRef = useRef(null)
  const ringTimerRef = useRef(null)
  const disconnectTimerRef = useRef(null)
  const usersRef = useRef(state.users)
  const currentUserRef = useRef(currentUser)

  useEffect(() => {
    callRef.current = call
  }, [call])

  useEffect(() => {
    usersRef.current = state.users
  }, [state.users])

  useEffect(() => {
    currentUserRef.current = currentUser
  }, [currentUser])

  const stopRing = useCallback(() => {
    if (stopRingRef.current) {
      stopRingRef.current()
      stopRingRef.current = null
    }
    if (ringTimerRef.current) {
      window.clearTimeout(ringTimerRef.current)
      ringTimerRef.current = null
    }
  }, [])

  const recordLog = useCallback((snapshot, outcome) => {
    if (!snapshot?.peer || !snapshot.callId) return
    const durationSeconds = snapshot.startedAt
      ? Math.max(0, Math.round((Date.now() - snapshot.startedAt) / 1000))
      : 0
    setCallLog((prev) => [
      {
        id: snapshot.callId,
        peer: snapshot.peer,
        mode: snapshot.mode,
        direction: snapshot.direction,
        outcome,
        durationSeconds,
        ticket: snapshot.ticket,
        at: new Date().toISOString(),
      },
      ...prev.slice(0, 19),
    ])
  }, [])

  const cleanupCall = useCallback(() => {
    stopRing()
    if (disconnectTimerRef.current) {
      window.clearTimeout(disconnectTimerRef.current)
      disconnectTimerRef.current = null
    }
    if (pcRef.current) {
      pcRef.current.onicecandidate = null
      pcRef.current.ontrack = null
      pcRef.current.onconnectionstatechange = null
      try {
        pcRef.current.close()
      } catch {
        // Ignore already-closed peer connection.
      }
      pcRef.current = null
    }
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => track.stop())
      localStreamRef.current = null
    }
    if (remoteStreamRef.current) {
      remoteStreamRef.current.getTracks().forEach((track) => track.stop())
      remoteStreamRef.current = null
    }
    pendingIceRef.current = []
    setLocalStream(null)
    setRemoteStream(null)
    setMicMuted(false)
    setCameraOff(false)
    setElapsedSeconds(0)
    setCall(INITIAL_CALL)
    channelRef.current?.trackPresence({ busy: false })
  }, [stopRing])

  const sendSignal = useCallback((payload) => {
    const me = currentUserRef.current
    if (!me || !channelRef.current) return
    channelRef.current.send({
      ...payload,
      fromUserId: me.id,
      fromName: me.name,
      fromRole: me.role,
      fromDept: me.courseOrDepartment,
      fromAvatar: me.avatar,
    })
  }, [])

  const flushPendingIce = useCallback(async (pc) => {
    if (!pc?.remoteDescription || !pendingIceRef.current.length) return
    const queued = [...pendingIceRef.current]
    pendingIceRef.current = []
    for (const candidate of queued) {
      try {
        await pc.addIceCandidate(new RTCIceCandidate(candidate))
      } catch {
        // Ignore stale ICE candidates from closed/renegotiated sessions.
      }
    }
  }, [])

  const createPeerConnection = useCallback(
    (callId, peerId, stream) => {
      const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS })
      const remote = new MediaStream()
      remoteStreamRef.current = remote
      setRemoteStream(remote)

      stream.getTracks().forEach((track) => pc.addTrack(track, stream))

      pc.ontrack = (event) => {
        const incoming = event.streams?.[0]
        if (incoming) {
          incoming.getTracks().forEach((track) => {
            if (!remote.getTracks().some((t) => t.id === track.id)) {
              remote.addTrack(track)
            }
          })
        } else if (event.track && !remote.getTracks().some((t) => t.id === event.track.id)) {
          remote.addTrack(event.track)
        }
        // Create a shallow wrapper reference so video/audio elements re-bind cleanly.
        setRemoteStream(new MediaStream(remote.getTracks()))
      }

      pc.onicecandidate = (event) => {
        if (!event.candidate) return
        sendSignal({
          type: 'ice',
          callId,
          toUserId: peerId,
          candidate: event.candidate.toJSON ? event.candidate.toJSON() : event.candidate,
        })
      }

      pc.onconnectionstatechange = () => {
        const stateName = pc.connectionState
        if (stateName === 'connected') {
          if (disconnectTimerRef.current) {
            window.clearTimeout(disconnectTimerRef.current)
            disconnectTimerRef.current = null
          }
          setCall((prev) =>
            prev.callId === callId
              ? { ...prev, status: 'connected', startedAt: prev.startedAt ?? Date.now() }
              : prev,
          )
        } else if (stateName === 'disconnected') {
          if (!disconnectTimerRef.current) {
            disconnectTimerRef.current = window.setTimeout(() => {
              if (pcRef.current?.connectionState === 'disconnected') {
                const snap = callRef.current
                recordLog(snap, 'lost')
                notify('Call disconnected.', 'error')
                cleanupCall()
              }
            }, 4000)
          }
        } else if (stateName === 'failed') {
          const snap = callRef.current
          recordLog(snap, 'failed')
          notify('Could not establish a peer-to-peer connection.', 'error')
          cleanupCall()
        }
      }

      pcRef.current = pc
      return pc
    },
    [cleanupCall, notify, recordLog, sendSignal],
  )

  const handleSignal = useCallback(
    async (payload) => {
      const me = currentUserRef.current
      if (!me || !canCallRole(me.role, payload.fromRole)) return
      const active = callRef.current

      if (payload.type === 'invite') {
        if (active.status !== 'idle') {
          sendSignal({ type: 'busy', callId: payload.callId, toUserId: payload.fromUserId })
          return
        }
        const known = usersRef.current.find((u) => u.id === payload.fromUserId)
        const peer = known ?? {
          id: payload.fromUserId,
          name: payload.fromName || 'CAMPUSTA User',
          role: payload.fromRole,
          courseOrDepartment: payload.fromDept || '',
          avatar: payload.fromAvatar || '',
        }
        channelRef.current?.trackPresence({ busy: true })
        setCall({
          status: 'incoming',
          callId: payload.callId,
          mode: payload.mode === 'video' ? 'video' : 'audio',
          direction: 'incoming',
          peer,
          ticket: payload.ticket ?? null,
          startedAt: null,
          minimized: false,
        })
        stopRing()
        stopRingRef.current = startRingtone('incoming')
        ringTimerRef.current = window.setTimeout(() => {
          const snap = callRef.current
          if (snap.callId === payload.callId && snap.status === 'incoming') {
            recordLog(snap, 'missed')
            notify(`Missed call from ${peer.name}.`, 'info')
            cleanupCall()
          }
        }, RING_TIMEOUT_MS)
        return
      }

      if (!active.callId || payload.callId !== active.callId) return

      if (payload.type === 'accept') {
        if (active.status !== 'calling' || !localStreamRef.current) return
        stopRing()
        setCall((prev) => ({ ...prev, status: 'connecting' }))
        try {
          const pc = createPeerConnection(active.callId, active.peer.id, localStreamRef.current)
          const offer = await pc.createOffer()
          await pc.setLocalDescription(offer)
          sendSignal({
            type: 'offer',
            callId: active.callId,
            toUserId: active.peer.id,
            sdp: pc.localDescription,
          })
        } catch (err) {
          notify(err?.message || 'Failed to connect call.', 'error')
          recordLog(active, 'failed')
          cleanupCall()
        }
        return
      }

      if (payload.type === 'offer') {
        try {
          let pc = pcRef.current
          if (!pc && localStreamRef.current) {
            pc = createPeerConnection(active.callId, active.peer.id, localStreamRef.current)
          }
          if (!pc) return
          await pc.setRemoteDescription(new RTCSessionDescription(payload.sdp))
          await flushPendingIce(pc)
          const answer = await pc.createAnswer()
          await pc.setLocalDescription(answer)
          sendSignal({
            type: 'answer',
            callId: active.callId,
            toUserId: active.peer.id,
            sdp: pc.localDescription,
          })
        } catch (err) {
          notify(err?.message || 'Failed to answer call.', 'error')
          recordLog(active, 'failed')
          cleanupCall()
        }
        return
      }

      if (payload.type === 'answer') {
        const pc = pcRef.current
        if (!pc) return
        try {
          await pc.setRemoteDescription(new RTCSessionDescription(payload.sdp))
          await flushPendingIce(pc)
        } catch (err) {
          notify(err?.message || 'Failed to finalize call connection.', 'error')
          recordLog(active, 'failed')
          cleanupCall()
        }
        return
      }

      if (payload.type === 'ice') {
        if (!payload.candidate) return
        const pc = pcRef.current
        if (pc?.remoteDescription) {
          try {
            await pc.addIceCandidate(new RTCIceCandidate(payload.candidate))
          } catch {
            // Ignore late ICE candidates.
          }
        } else {
          pendingIceRef.current.push(payload.candidate)
        }
        return
      }

      if (payload.type === 'reject') {
        recordLog(active, 'declined')
        notify(`${active.peer?.name ?? 'User'} declined the call.`, 'info')
        cleanupCall()
        return
      }

      if (payload.type === 'busy') {
        recordLog(active, 'busy')
        notify(`${active.peer?.name ?? 'User'} is already on another call.`, 'info')
        cleanupCall()
        return
      }

      if (payload.type === 'cancel') {
        recordLog(active, 'missed')
        notify(`Missed call from ${active.peer?.name ?? 'User'}.`, 'info')
        cleanupCall()
        return
      }

      if (payload.type === 'hangup') {
        recordLog(active, 'completed')
        notify(`Call with ${active.peer?.name ?? 'User'} ended.`, 'info')
        cleanupCall()
      }
    },
    [cleanupCall, createPeerConnection, flushPendingIce, notify, recordLog, sendSignal, stopRing],
  )

  const userId = currentUser?.id ?? null
  const userName = currentUser?.name ?? ''
  const userRole = currentUser?.role ?? ''

  useEffect(() => {
    if (!canUseCalls || !userId) {
      cleanupCall()
      setOnlineUsers(new Map())
      return undefined
    }

    const conn = connectCallChannel({
      user: { id: userId, name: userName, role: userRole },
      onSignal: handleSignal,
      onPresence: (online) => setOnlineUsers(online),
    })
    channelRef.current = conn

    const onBeforeUnload = () => {
      const snap = callRef.current
      if (snap.status !== 'idle' && snap.peer && conn) {
        const type = snap.status === 'calling' ? 'cancel' : snap.status === 'incoming' ? 'reject' : 'hangup'
        conn.send({
          type,
          callId: snap.callId,
          fromUserId: userId,
          toUserId: snap.peer.id,
        })
      }
    }
    window.addEventListener('beforeunload', onBeforeUnload)

    return () => {
      window.removeEventListener('beforeunload', onBeforeUnload)
      onBeforeUnload()
      cleanupCall()
      conn?.unsubscribe()
      channelRef.current = null
      setOnlineUsers(new Map())
    }
  }, [canUseCalls, userId, userName, userRole, handleSignal, cleanupCall])

  useEffect(() => {
    if (call.status !== 'connected' || !call.startedAt) return undefined
    const tick = () => setElapsedSeconds(Math.floor((Date.now() - call.startedAt) / 1000))
    tick()
    const interval = window.setInterval(tick, 1000)
    return () => window.clearInterval(interval)
  }, [call.status, call.startedAt])

  const acquireMedia = useCallback(async (mode) => {
    if (typeof window === 'undefined' || !window.RTCPeerConnection || !navigator.mediaDevices?.getUserMedia) {
      throw new Error('WebRTC calling requires a modern browser over HTTPS or localhost.')
    }
    try {
      return await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true },
        video: mode === 'video' ? { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } } : false,
      })
    } catch (err) {
      throw new Error(describeMediaError(err, mode === 'video'))
    }
  }, [])

  const startCall = useCallback(
    async (targetUser, { mode = 'audio', ticket = null } = {}) => {
      const me = currentUserRef.current
      if (!me || !targetUser) return false
      if (!canCallRole(me.role, targetUser.role)) {
        notify('Calls are only available between administrators and maintenance personnel.', 'error')
        return false
      }
      if (callRef.current.status !== 'idle') {
        notify('Finish your current call before starting another.', 'error')
        return false
      }
      if (!channelRef.current) {
        notify('Realtime call signaling is not connected yet. Check Supabase configuration.', 'error')
        return false
      }

      let stream
      try {
        stream = await acquireMedia(mode)
      } catch (err) {
        notify(err.message, 'error')
        return false
      }

      const callId = createCallId()
      localStreamRef.current = stream
      setLocalStream(stream)
      setMicMuted(false)
      setCameraOff(mode !== 'video')
      channelRef.current.trackPresence({ busy: true })

      setCall({
        status: 'calling',
        callId,
        mode,
        direction: 'outgoing',
        peer: targetUser,
        ticket,
        startedAt: null,
        minimized: false,
      })

      stopRing()
      stopRingRef.current = startRingtone('outgoing')
      ringTimerRef.current = window.setTimeout(() => {
        const snap = callRef.current
        if (snap.callId === callId && snap.status === 'calling') {
          sendSignal({ type: 'cancel', callId, toUserId: targetUser.id })
          recordLog(snap, 'unanswered')
          notify(`${targetUser.name} did not answer.`, 'info')
          cleanupCall()
        }
      }, RING_TIMEOUT_MS)

      sendSignal({
        type: 'invite',
        callId,
        toUserId: targetUser.id,
        mode,
        ticket: ticket
          ? { id: ticket.id, ticketNumber: ticket.ticketNumber, title: ticket.title }
          : null,
      })
      return true
    },
    [acquireMedia, cleanupCall, notify, recordLog, sendSignal, stopRing],
  )

  const acceptCall = useCallback(async () => {
    const active = callRef.current
    if (active.status !== 'incoming' || !active.peer) return
    stopRing()

    let stream
    try {
      stream = await acquireMedia(active.mode)
    } catch (err) {
      notify(err.message, 'error')
      sendSignal({ type: 'reject', callId: active.callId, toUserId: active.peer.id })
      recordLog(active, 'failed')
      cleanupCall()
      return
    }

    localStreamRef.current = stream
    setLocalStream(stream)
    setMicMuted(false)
    setCameraOff(active.mode !== 'video')
    setCall((prev) => ({ ...prev, status: 'connecting' }))
    createPeerConnection(active.callId, active.peer.id, stream)
    sendSignal({ type: 'accept', callId: active.callId, toUserId: active.peer.id })
  }, [acquireMedia, cleanupCall, createPeerConnection, notify, recordLog, sendSignal, stopRing])

  const declineCall = useCallback(() => {
    const active = callRef.current
    if (active.status !== 'incoming' || !active.peer) return
    sendSignal({ type: 'reject', callId: active.callId, toUserId: active.peer.id })
    recordLog(active, 'declined')
    cleanupCall()
  }, [cleanupCall, recordLog, sendSignal])

  const endCall = useCallback(() => {
    const active = callRef.current
    if (active.status === 'idle') return
    if (active.peer) {
      const type =
        active.status === 'calling' ? 'cancel' : active.status === 'incoming' ? 'reject' : 'hangup'
      sendSignal({ type, callId: active.callId, toUserId: active.peer.id })
    }
    recordLog(active, active.status === 'connected' ? 'completed' : 'cancelled')
    cleanupCall()
  }, [cleanupCall, recordLog, sendSignal])

  const toggleMute = useCallback(() => {
    const stream = localStreamRef.current
    if (!stream) return
    const next = !micMuted
    stream.getAudioTracks().forEach((track) => {
      track.enabled = !next
    })
    setMicMuted(next)
  }, [micMuted])

  const toggleCamera = useCallback(() => {
    const stream = localStreamRef.current
    if (!stream) return
    const videoTracks = stream.getVideoTracks()
    if (!videoTracks.length) return
    const next = !cameraOff
    videoTracks.forEach((track) => {
      track.enabled = !next
    })
    setCameraOff(next)
  }, [cameraOff])

  const setMinimized = useCallback((minimized) => {
    setCall((prev) => ({ ...prev, minimized }))
  }, [])

  const contacts = useMemo(
    () => getCallContacts(state.users, currentUser),
    [state.users, currentUser],
  )

  const value = useMemo(
    () => ({
      canUseCalls,
      call,
      contacts,
      onlineUsers,
      localStream,
      remoteStream,
      micMuted,
      cameraOff,
      elapsedSeconds,
      callLog,
      startCall,
      acceptCall,
      declineCall,
      endCall,
      toggleMute,
      toggleCamera,
      setMinimized,
    }),
    [
      canUseCalls,
      call,
      contacts,
      onlineUsers,
      localStream,
      remoteStream,
      micMuted,
      cameraOff,
      elapsedSeconds,
      callLog,
      startCall,
      acceptCall,
      declineCall,
      endCall,
      toggleMute,
      toggleCamera,
      setMinimized,
    ],
  )

  return <CallContext.Provider value={value}>{children}</CallContext.Provider>
}

export function useCall() {
  const ctx = useContext(CallContext)
  if (!ctx) throw new Error('useCall must be used inside <CallProvider>')
  return ctx
}
