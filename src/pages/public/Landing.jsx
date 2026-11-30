import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import QRCode from 'qrcode'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import {
  ArrowRight,
  BellRing,
  CheckCircle2,
  ClipboardList,
  MapPin,
  QrCode,
  ScanLine,
  ShieldCheck,
  Users,
  Wrench,
  XCircle,
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { buildScanUrl } from '../../features/qr/qr'
import { prefersReducedMotion } from '../../lib/motion'
import {
  CampusHeroIllustration,
  HowQRWorksIllustration,
  RepairIllustration,
  SuccessIllustration,
} from '../../components/illustrations/Illustrations'

gsap.registerPlugin(ScrollTrigger, useGSAP)

const WORKFLOW = [
  {
    icon: QrCode,
    title: 'Scan or report',
    text: 'Students and faculty scan a posted QR code or pick a location manually, then describe the concern.',
  },
  {
    icon: ClipboardList,
    title: 'Admin reviews',
    text: 'Administrators check the concern, set its priority and assign the right service personnel.',
  },
  {
    icon: Wrench,
    title: 'Personnel repairs',
    text: 'Assigned personnel start work, record notes and submit completion evidence.',
  },
  {
    icon: CheckCircle2,
    title: 'Verify and close',
    text: 'The administrator verifies the evidence, closes the ticket and notifies the reporter.',
  },
]

export function Landing() {
  const { state } = useApp()
  const scope = useRef(null)
  const [sampleQr, setSampleQr] = useState('')
  const sampleLocation = state.locations.find((l) => l.code === 'USPF-LAB-201') ?? state.locations[0]
  const openTickets = state.tickets.filter((t) => t.status !== 'Closed').length

  useEffect(() => {
    let active = true
    if (!sampleLocation) return undefined
    QRCode.toDataURL(buildScanUrl(sampleLocation.code), { margin: 1, width: 320 })
      .then((url) => {
        if (active) setSampleQr(url)
      })
      .catch(() => setSampleQr(''))
    return () => {
      active = false
    }
  }, [sampleLocation])

  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      gsap.from('.hero-anim', {
        y: 20,
        opacity: 0,
        duration: 0.6,
        stagger: 0.09,
        ease: 'power2.out',
      })
      gsap.from('.hero-art', {
        y: 26,
        opacity: 0,
        scale: 0.98,
        duration: 0.75,
        delay: 0.15,
        ease: 'power2.out',
      })
      gsap.utils.toArray('[data-reveal]').forEach((element) => {
        gsap.from(element, {
          y: 26,
          opacity: 0,
          duration: 0.55,
          ease: 'power2.out',
          scrollTrigger: { trigger: element, start: 'top 88%' },
        })
      })
    },
    { scope },
  )

  return (
    <div ref={scope}>
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="eyebrow hero-anim">
              <span className="dot" aria-hidden="true" />
              USPF · Web Systems and Technologies 2 demo
            </span>
            <h1 className="hero-title hero-anim">
              Report a campus concern. <em>See it get fixed.</em>
            </h1>
            <p className="hero-desc hero-anim">
              CAMPUSTA is a QR-based maintenance and service platform for a smarter campus. Scan a
              location, submit a concern, follow each repair, and verify the work — all in one
              shared timeline.
            </p>
            <div className="hero-cta hero-anim">
              <Link to="/login" className="btn btn-primary btn-lg">
                Try the live demo
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <Link to="/how-it-works" className="btn btn-secondary btn-lg">
                How QR reporting works
              </Link>
            </div>
            <div className="hero-trust hero-anim">
              <span>
                <CheckCircle2 size={14} aria-hidden="true" />
                No account required
              </span>
              <span>
                <CheckCircle2 size={14} aria-hidden="true" />
                Sample data only
              </span>
              <span>
                <CheckCircle2 size={14} aria-hidden="true" />
                Shared campus maintenance records
              </span>
            </div>
          </div>

          <div className="hero-art">
            <div className="art-frame tilt">
              <CampusHeroIllustration />
            </div>
            <div className="art-note top">
              <span className="ico">
                <QrCode size={15} aria-hidden="true" />
              </span>
              <span>QR at the door identifies the exact room</span>
            </div>
            <div className="art-note bottom">
              <span className="ico">
                <BellRing size={15} aria-hidden="true" />
              </span>
              <span>Reporter gets every status change</span>
            </div>
          </div>
        </div>
      </section>

      <section className="strip" aria-label="Sample data summary">
        <div className="container strip-grid">
          <div className="strip-item">
            <strong>{state.tickets.length}</strong>
            <span>sample tickets across all statuses</span>
          </div>
          <div className="strip-item">
            <strong>{state.locations.length}</strong>
            <span>campus locations with stable QR codes</span>
          </div>
          <div className="strip-item">
            <strong>{state.categories.length}</strong>
            <span>concern categories with responsible offices</span>
          </div>
          <div className="strip-item">
            <strong>{openTickets}</strong>
            <span>open concerns in the demo workflow</span>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head" data-reveal>
            <span className="eyebrow">
              <span className="dot" aria-hidden="true" />
              The problem
            </span>
            <h2>Campus concerns get lost between paper forms and group chats</h2>
            <p>
              A broken light, a clogged sink or a dead network port can take days to reach the
              right office. CAMPUSTA gives every concern a QR-tagged location, a ticket number and
              one shared history.
            </p>
          </div>
          <div className="problem-grid">
            <div className="problem-card problem" data-reveal>
              <h3>
                <XCircle size={20} aria-hidden="true" style={{ color: 'var(--danger)' }} />
                Without a shared system
              </h3>
              <ul>
                <li>
                  <XCircle size={16} aria-hidden="true" />
                  Reports are sent to whichever office someone remembers.
                </li>
                <li>
                  <XCircle size={16} aria-hidden="true" />
                  Duplicate tickets and unclear locations slow repairs down.
                </li>
                <li>
                  <XCircle size={16} aria-hidden="true" />
                  Reporters never know whether anyone is working on it.
                </li>
                <li>
                  <XCircle size={16} aria-hidden="true" />
                  Completed work is hard to verify without evidence.
                </li>
              </ul>
            </div>
            <div className="problem-card solved" data-reveal>
              <h3>
                <ShieldCheck size={20} aria-hidden="true" style={{ color: 'var(--success)' }} />
                With CAMPUSTA
              </h3>
              <ul>
                <li>
                  <CheckCircle2 size={16} aria-hidden="true" />
                  Scan first: the location, floor and room are filled automatically.
                </li>
                <li>
                  <CheckCircle2 size={16} aria-hidden="true" />
                  One ticket number and one timeline for every concern.
                </li>
                <li>
                  <CheckCircle2 size={16} aria-hidden="true" />
                  Personnel submit completion photos for admin verification.
                </li>
                <li>
                  <CheckCircle2 size={16} aria-hidden="true" />
                  Reporters are notified at each meaningful change.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="section" style={{ background: 'var(--white)', borderBlock: '1px solid var(--border)' }}>
        <div className="container split">
          <div className="stack-md" data-reveal>
            <span className="eyebrow">
              <span className="dot" aria-hidden="true" />
              QR reporting preview
            </span>
            <h2>One scan is all it takes</h2>
            <p className="muted">
              Every room, facility and corridor gets a stable location code. The QR sticker encodes
              a link like <code>/app/report?location=USPF-LAB-201</code>, so a reporter never has to
              guess a building or floor.
            </p>
            <ul className="stack-sm">
              {[
                'Camera scan, pasted link or manual selection all work.',
                'Unknown and inactive locations are rejected with a clear message.',
                'Camera access falls back to code entry when permission is unavailable.',
              ].map((item) => (
                <li key={item} className="row" style={{ gap: 8, alignItems: 'flex-start' }}>
                  <CheckCircle2 size={17} aria-hidden="true" style={{ color: 'var(--success)', flexShrink: 0, marginTop: 2 }} />
                  <span className="small muted">{item}</span>
                </li>
              ))}
            </ul>
            <div className="row">
              <Link to="/login" className="btn btn-primary">
                <ScanLine size={17} aria-hidden="true" />
                Try scanning a sample
              </Link>
              <Link to="/how-it-works" className="btn btn-ghost">
                See the full journey
              </Link>
            </div>
          </div>
          <div className="art-frame" data-reveal style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 16 }}>
            <HowQRWorksIllustration />
            <div className="panel" style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
              {sampleQr ? (
                <img
                  src={sampleQr}
                  alt={`Sample QR code for ${sampleLocation?.facilityName}`}
                  width="96"
                  height="96"
                  style={{ borderRadius: 8, border: '1px solid var(--border)', background: '#fff' }}
                />
              ) : (
                <div className="skeleton" style={{ width: 96, height: 96 }} />
              )}
              <div>
                <div className="small strong">{sampleLocation?.facilityName}</div>
                <div className="xs muted">{sampleLocation?.code}</div>
                <div className="xs muted" style={{ marginTop: 4 }}>
                  Sample QR — opens the report form with this room preselected.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head" data-reveal>
            <span className="eyebrow">
              <span className="dot" aria-hidden="true" />
              The workflow
            </span>
            <h2>From scan to verified repair in four steps</h2>
            <p>Each step is a real screen in the prototype, shared by all four demo roles.</p>
          </div>
          <div className="workflow-grid">
            {WORKFLOW.map((step, index) => (
              <article className="workflow-step" key={step.title} data-reveal>
                <div className="row-between">
                  <span className="step-num">{index + 1}</span>
                  <step.icon size={20} aria-hidden="true" style={{ color: 'var(--blue)' }} />
                </div>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="feature-grid">
            <article className="feature-card" data-reveal>
              <span className="ico">
                <MapPin size={20} aria-hidden="true" />
              </span>
              <h3>Location-first reporting</h3>
              <p>
                Buildings, floors, rooms and facilities are managed by the admin, with printable QR
                signage generated from the current deployment URL.
              </p>
            </article>
            <article className="feature-card" data-reveal>
              <span className="ico">
                <Users size={20} aria-hidden="true" />
              </span>
              <h3>Four connected roles</h3>
              <p>
                Students and faculty report, administrators triage, and service personnel resolve.
                Every dashboard reads from the same demo store.
              </p>
            </article>
            <article className="feature-card" data-reveal>
              <span className="ico">
                <ShieldCheck size={20} aria-hidden="true" />
              </span>
              <h3>Evidence before closure</h3>
              <p>
                A resolution needs notes and a completion photo. Admins can close it or return it
                for additional work with a reason.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="cta-band" data-reveal>
            <div>
              <h2>Walk through the whole ticket journey yourself</h2>
              <p>
                Sign in with one of the sample accounts and follow the same sample ticket from
                submission to closure. Sign out and back in to see another role.
              </p>
              <div className="hero-cta">
                <Link to="/login" className="btn btn-yellow btn-lg">
                  Enter the demo
                  <ArrowRight size={18} aria-hidden="true" />
                </Link>
                <Link to="/about" className="btn btn-ghost btn-lg" style={{ color: '#dbe6f7' }}>
                  About this project
                </Link>
              </div>
            </div>
            <div className="cta-art">
              <div className="art-frame" style={{ maxWidth: 300 }}>
                <SuccessIllustration />
              </div>
            </div>
          </div>
        </div>
      </section>
      <div className="container" style={{ paddingBottom: 'var(--sp-4)' }}>
        <p className="xs muted center">
          CAMPUSTA is a student project prototype. All tickets, names, locations and maintenance
          records shown are fictional sample data.
        </p>
      </div>
    </div>
  )
}
