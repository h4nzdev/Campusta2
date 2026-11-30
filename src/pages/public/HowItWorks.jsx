import { useRef } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { ArrowRight, BellRing, CheckCircle2, QrCode, ShieldCheck } from 'lucide-react'
import { prefersReducedMotion } from '../../lib/motion'
import { STATUS_ORDER } from '../../services/workflow'
import { StatusBadge } from '../../components/ui/Badge'
import {
  AllDoneIllustration,
  HowQRWorksIllustration,
  RepairIllustration,
  SuccessIllustration,
} from '../../components/illustrations/Illustrations'

gsap.registerPlugin(ScrollTrigger, useGSAP)

const JOURNEY = [
  {
    title: 'Report the concern',
    illustration: HowQRWorksIllustration,
    description:
      'A student or faculty member scans the QR code at the location, or chooses the building, floor and room manually. They add a category, title, description and optional photo.',
    points: [
      'The QR code maps to a stable location record.',
      'A ticket number like CMP-2026-0001 is generated instantly.',
      'The reporter can track every update from My Reports.',
    ],
  },
  {
    title: 'Review and assign',
    illustration: RepairIllustration,
    description:
      'An administrator checks the concern, sets its priority and assigns an active service personnel. Reassignment is possible while work has not started.',
    points: [
      'Priorities: Low, Medium, High and Urgent.',
      'Only active personnel can be assigned; invalid assignments are blocked.',
      'Both the reporter and the assignee are notified.',
    ],
  },
  {
    title: 'Repair with evidence',
    illustration: RepairIllustration,
    description:
      'Assigned personnel see only their own tasks. They start work, add progress notes and submit resolution notes with a completion photo.',
    points: [
      'Personnel cannot close tickets themselves.',
      'A resolution without notes or a photo is rejected.',
      'Every note is timestamped in the shared timeline.',
    ],
  },
  {
    title: 'Verify and close',
    illustration: AllDoneIllustration,
    description:
      'The administrator reviews the resolution evidence. They can close the ticket or return it for additional work with a written reason.',
    points: [
      'Returning a ticket moves it back to In Progress.',
      'The reporter sees the final status and resolution.',
      'Closed work stays in the maintenance history for reporting.',
    ],
  },
]

export function HowItWorks() {
  const scope = useRef(null)

  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      gsap.utils.toArray('.journey-step').forEach((element) => {
        gsap.from(element, {
          y: 28,
          opacity: 0,
          duration: 0.55,
          ease: 'power2.out',
          scrollTrigger: { trigger: element, start: 'top 85%' },
        })
      })
      gsap.from('.page-hero-copy > *', {
        y: 16,
        opacity: 0,
        duration: 0.5,
        stagger: 0.08,
        ease: 'power2.out',
      })
    },
    { scope },
  )

  return (
    <div ref={scope}>
      <section className="page-hero">
        <div className="container page-hero-grid">
          <div className="page-hero-copy">
            <p className="breadcrumb">
              <Link to="/">Home</Link> / How it works
            </p>
            <span className="eyebrow">QR-based campus service</span>
            <h1>A concern becomes a tracked repair, one step at a time</h1>
            <p>
              CAMPUSTA connects reporters, administrators and maintenance personnel through a single
              ticket. Here is the exact journey implemented in this prototype.
            </p>
            <div className="hero-cta">
              <Link to="/login" className="btn btn-primary">
                Try the demo
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <Link to="/help" className="btn btn-secondary">
                Read common questions
              </Link>
            </div>
          </div>
          <div className="art-frame">
            <HowQRWorksIllustration />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="step-journey">
            {JOURNEY.map((step, index) => (
              <article className="journey-step" key={step.title}>
                <div className="journey-art">
                  <step.illustration />
                </div>
                <div>
                  <span className="eyebrow">Step {index + 1} of 4</span>
                  <h2 style={{ marginTop: 8, fontSize: 'var(--fs-xl)' }}>{step.title}</h2>
                  <p className="small muted" style={{ marginTop: 6 }}>
                    {step.description}
                  </p>
                  <ol>
                    {step.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ol>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ background: 'var(--white)', borderBlock: '1px solid var(--border)' }}>
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Status model</span>
            <h2>Every ticket follows the same state machine</h2>
            <p>
              Invalid transitions are disabled in the interface and rejected by the mock repository.
              A resolved ticket can move back to In Progress when the evidence is not sufficient.
            </p>
          </div>
          <div className="card card-pad">
            <div className="row" style={{ gap: 'var(--sp-2)' }}>
              {STATUS_ORDER.map((status, index) => (
                <span key={status} className="row" style={{ gap: 8 }}>
                  <StatusBadge status={status} />
                  {index < STATUS_ORDER.length - 1 ? (
                    <span aria-hidden="true" className="muted">
                      →
                    </span>
                  ) : null}
                </span>
              ))}
            </div>
            <hr className="divider" style={{ marginBlock: 'var(--sp-4)' }} />
            <div className="info-grid">
              <div className="callout">
                <ShieldCheck size={18} aria-hidden="true" />
                <div>
                  <strong>Admin verification is required.</strong> Personnel submit evidence;
                  administrators verify and close.
                </div>
              </div>
              <div className="callout warning">
                <BellRing size={18} aria-hidden="true" />
                <div>
                  <strong>Return for additional work.</strong> A resolved ticket can go back to In
                  Progress with a written reason.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container split">
          <div className="stack-md">
            <span className="eyebrow">QR basics</span>
            <h2>Location QR codes, not personal QR codes</h2>
            <p className="muted">
              A CAMPUSTA QR code identifies a campus location only. It does not prove someone was
              physically present, and it never contains student or employee information.
            </p>
            <ul className="stack-sm">
              {[
                { icon: QrCode, text: 'Each location has one stable code, for example USPF-LAB-201.' },
                { icon: CheckCircle2, text: 'The scanner accepts camera scans, pasted links or typed codes.' },
                { icon: ShieldCheck, text: 'External URLs and unknown locations are rejected, never followed.' },
              ].map((item) => (
                <li key={item.text} className="row" style={{ gap: 8 }}>
                  <item.icon size={17} aria-hidden="true" style={{ color: 'var(--blue)' }} />
                  <span className="small muted">{item.text}</span>
                </li>
              ))}
            </ul>
            <Link to="/help" className="btn btn-secondary" style={{ alignSelf: 'flex-start' }}>
              Troubleshoot a QR code
            </Link>
          </div>
          <div className="art-frame">
            <SuccessIllustration />
          </div>
        </div>
      </section>
    </div>
  )
}
