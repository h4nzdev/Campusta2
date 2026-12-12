import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import {
  Maximize2,
  Mic,
  MicOff,
  Minimize2,
  Phone,
  PhoneIncoming,
  PhoneOff,
  Video,
  VideoOff,
} from 'lucide-react'
import { Avatar } from '../../components/ui/Avatar'
import { Button } from '../../components/ui/Button'
import { ROLE_LABELS } from '../../lib/format'
import { useCall } from './CallContext'
import { formatCallDuration } from './callSignaling'

function MediaStreamAudio({ stream }) {
  const ref = useRef(null)
  useEffect(() => {
    if (ref.current) ref.current.srcObject = stream ?? null
  }, [stream])
  return <audio ref={ref} autoPlay playsInline />
}

function MediaStreamVideo({ stream, muted = false, className = '', label }) {
  const ref = useRef(null)
  useEffect(() => {
    if (ref.current) ref.current.srcObject = stream ?? null
  }, [stream])
  return <video ref={ref} autoPlay playsInline muted={muted} className={className} aria-label={label} />
}

export function CallOverlay() {
  const {
    canUseCalls,
    call,
    localStream,
    remoteStream,
    micMuted,
    cameraOff,
    elapsedSeconds,
    acceptCall,
    declineCall,
    endCall,
    toggleMute,
    toggleCamera,
    setMinimized,
  } = useCall()

  if (!canUseCalls || call.status === 'idle') return null

  const hasRemoteVideo = Boolean(remoteStream?.getVideoTracks().length)
  const hasLocalVideo = Boolean(localStream?.getVideoTracks().length)
  const isVideo = call.mode === 'video'

  const statusLabel =
    call.status === 'incoming'
      ? `Incoming ${isVideo ? 'video' : 'voice'} call`
      : call.status === 'calling'
        ? 'Ringing…'
        : call.status === 'connecting'
          ? 'Connecting…'
          : formatCallDuration(elapsedSeconds)

  if (call.status === 'incoming') {
    return createPortal(
      <div className="call-backdrop" role="dialog" aria-modal="true" aria-label="Incoming call">
        <div className="call-card call-incoming">
          <div className="call-pulse-wrap">
            <Avatar user={call.peer} size="lg" />
          </div>
          <span className="badge badge-yellow">
            <PhoneIncoming size={13} aria-hidden="true" />
            {statusLabel}
          </span>
          <h2>{call.peer?.name}</h2>
          <p className="small muted">
            {ROLE_LABELS[call.peer?.role] ?? call.peer?.role}
            {call.peer?.courseOrDepartment ? ` · ${call.peer.courseOrDepartment}` : ''}
          </p>
          {call.ticket ? (
            <div className="callout" style={{ width: '100%', textAlign: 'left' }}>
              <span className="xs">
                Regarding <strong className="mono">{call.ticket.ticketNumber}</strong>: {call.ticket.title}
              </span>
            </div>
          ) : null}
          <div className="call-actions">
            <Button variant="danger" onClick={declineCall}>
              <PhoneOff size={17} aria-hidden="true" />
              Decline
            </Button>
            <Button variant="primary" onClick={acceptCall}>
              {isVideo ? <Video size={17} aria-hidden="true" /> : <Phone size={17} aria-hidden="true" />}
              Accept
            </Button>
          </div>
        </div>
      </div>,
      document.body,
    )
  }

  if (call.minimized) {
    return createPortal(
      <>
        <MediaStreamAudio stream={remoteStream} />
        <div className="call-mini" role="region" aria-label="Active call">
          <Avatar user={call.peer} size="sm" />
          <div className="grow" style={{ minWidth: 0 }}>
            <div className="small strong" style={{ color: 'var(--white)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {call.peer?.name}
            </div>
            <div className="xs" style={{ color: '#c3d4f0' }}>
              {statusLabel}
            </div>
          </div>
          <button
            type="button"
            className="icon-btn call-mini-btn"
            onClick={toggleMute}
            aria-label={micMuted ? 'Unmute microphone' : 'Mute microphone'}
            title={micMuted ? 'Unmute' : 'Mute'}
          >
            {micMuted ? <MicOff size={16} /> : <Mic size={16} />}
          </button>
          <button
            type="button"
            className="icon-btn call-mini-btn"
            onClick={() => setMinimized(false)}
            aria-label="Expand call window"
            title="Expand"
          >
            <Maximize2 size={16} />
          </button>
          <button
            type="button"
            className="icon-btn call-mini-end"
            onClick={endCall}
            aria-label="End call"
            title="End call"
          >
            <PhoneOff size={16} />
          </button>
        </div>
      </>,
      document.body,
    )
  }

  return createPortal(
    <>
      {!isVideo || !hasRemoteVideo ? <MediaStreamAudio stream={remoteStream} /> : null}
      <div className="call-backdrop" role="dialog" aria-modal="true" aria-label={`Call with ${call.peer?.name}`}>
        <div className={`call-card ${isVideo ? 'call-video-card' : ''}`}>
          <div className="call-head">
            <div className="row" style={{ gap: 10 }}>
              <Avatar user={call.peer} size="sm" />
              <div>
                <div className="small strong" style={{ color: 'var(--white)' }}>
                  {call.peer?.name}
                </div>
                <div className="xs" style={{ color: '#c3d4f0' }}>
                  {ROLE_LABELS[call.peer?.role] ?? call.peer?.role} · {statusLabel}
                </div>
              </div>
            </div>
            <button
              type="button"
              className="icon-btn call-mini-btn"
              onClick={() => setMinimized(true)}
              aria-label="Minimize call window"
              title="Minimize"
            >
              <Minimize2 size={16} />
            </button>
          </div>

          {call.ticket ? (
            <div className="call-ticket-pill">
              <span className="mono">{call.ticket.ticketNumber}</span> · {call.ticket.title}
            </div>
          ) : null}

          {isVideo ? (
            <div className="call-video-stage">
              {hasRemoteVideo ? (
                <MediaStreamVideo
                  stream={remoteStream}
                  className="call-remote-video"
                  label={`Video from ${call.peer?.name}`}
                />
              ) : (
                <div className="call-video-placeholder">
                  <Avatar user={call.peer} size="lg" />
                  <span className="small" style={{ color: '#dbe7fb' }}>
                    {call.status === 'connected' ? 'Camera off or audio only' : statusLabel}
                  </span>
                </div>
              )}
              {hasLocalVideo && !cameraOff ? (
                <MediaStreamVideo
                  stream={localStream}
                  muted
                  className="call-local-video"
                  label="Your camera preview"
                />
              ) : null}
            </div>
          ) : (
            <div className="call-audio-stage">
              <div className={call.status === 'calling' || call.status === 'connecting' ? 'call-pulse-wrap' : ''}>
                <Avatar user={call.peer} size="lg" />
              </div>
              <p className="small" style={{ color: '#dbe7fb' }}>
                {call.status === 'connected' ? 'Voice call connected' : statusLabel}
              </p>
            </div>
          )}

          <div className="call-actions">
            <button
              type="button"
              className={`call-ctrl ${micMuted ? 'off' : ''}`}
              onClick={toggleMute}
              aria-pressed={micMuted}
              aria-label={micMuted ? 'Unmute microphone' : 'Mute microphone'}
            >
              {micMuted ? <MicOff size={20} /> : <Mic size={20} />}
              <span>{micMuted ? 'Unmute' : 'Mute'}</span>
            </button>

            {hasLocalVideo ? (
              <button
                type="button"
                className={`call-ctrl ${cameraOff ? 'off' : ''}`}
                onClick={toggleCamera}
                aria-pressed={cameraOff}
                aria-label={cameraOff ? 'Turn camera on' : 'Turn camera off'}
              >
                {cameraOff ? <VideoOff size={20} /> : <Video size={20} />}
                <span>{cameraOff ? 'Cam off' : 'Camera'}</span>
              </button>
            ) : null}

            <button
              type="button"
              className="call-ctrl end"
              onClick={endCall}
              aria-label="End call"
            >
              <PhoneOff size={20} />
              <span>End</span>
            </button>
          </div>
        </div>
      </div>
    </>,
    document.body,
  )
}
