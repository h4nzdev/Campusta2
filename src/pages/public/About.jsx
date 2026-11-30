import { Link } from 'react-router-dom'
import {
  BookOpenCheck,
  Boxes,
  Building2,
  GraduationCap,
  ShieldCheck,
  Users,
  Wrench,
} from 'lucide-react'
import { AboutIllustration } from '../../components/illustrations/Illustrations'
import { StatusBadge } from '../../components/ui/Badge'
import { STATUS_ORDER } from '../../services/workflow'

const ROLES = [
  {
    icon: GraduationCap,
    title: 'Student',
    text: 'Reports concerns, tracks their own tickets and receives updates.',
  },
  {
    icon: BookOpenCheck,
    title: 'Faculty',
    text: 'Reports concerns for classrooms, offices and shared facilities.',
  },
  {
    icon: Wrench,
    title: 'Service personnel',
    text: 'Sees assigned tasks, starts work, records notes and submits resolution evidence.',
  },
  {
    icon: ShieldCheck,
    title: 'Administrator',
    text: 'Reviews, prioritises, assigns, verifies resolutions and manages campus reference data.',
  },
]

export function About() {
  return (
    <div>
      <section className="page-hero">
        <div className="container page-hero-grid">
          <div>
            <p className="breadcrumb">
              <Link to="/">Home</Link> / About
            </p>
            <span className="eyebrow">The project</span>
            <h1>A smarter way to care for the campus</h1>
            <p>
              CAMPUSTA stands for <strong>Campus Maintenance and Service Management System</strong>.
              It was designed as a frontend prototype for the University of Southern Philippines
              Foundation, College of Computer Studies, under Web Systems and Technologies 2.
            </p>
            <div className="hero-cta">
              <Link to="/login" className="btn btn-primary">
                Explore the demo
              </Link>
              <Link to="/how-it-works" className="btn btn-secondary">
                How it works
              </Link>
            </div>
          </div>
          <div className="art-frame">
            <AboutIllustration />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="info-grid">
            <article className="info-card">
              <span className="eyebrow">Purpose</span>
              <h3 style={{ marginTop: 8 }}>Make campus concerns visible and accountable</h3>
              <p>
                The project focuses on the full maintenance concern journey: reporting with an exact
                location, triaging by administrators, repairing with evidence, verifying the work
                and keeping the reporter informed.
              </p>
              <ul>
                <li>
                  <ShieldCheck size={16} aria-hidden="true" />
                  QR codes remove location ambiguity.
                </li>
                <li>
                  <Users size={16} aria-hidden="true" />
                  One shared record across three user groups.
                </li>
                <li>
                  <Boxes size={16} aria-hidden="true" />
                  Evidence-based closure instead of verbal confirmation.
                </li>
              </ul>
            </article>
            <article className="info-card">
              <span className="eyebrow">Scope of this phase</span>
              <h3 style={{ marginTop: 8 }}>Campus maintenance demo</h3>
              <p>
                This demo uses fictional campus records stored in Supabase so reviewers can follow the same ticket across roles.
              </p>
              <ul>
                <li>
                  <Building2 size={16} aria-hidden="true" />
                  No real USPF accounts, floor plans or maintenance records.
                </li>
                <li>
                  <ShieldCheck size={16} aria-hidden="true" />
                  Fictional sample accounts, not production authentication.
                </li>
                <li>
                  <Boxes size={16} aria-hidden="true" />
                  No AI, IoT, digital queueing or payment modules.
                </li>
              </ul>
            </article>
          </div>

          <div className="section-head" style={{ marginTop: 'var(--sp-6)' }}>
            <span className="eyebrow">User roles</span>
            <h2>Four demo experiences, one shared ticket store</h2>
          </div>
          <div className="role-grid">
            {ROLES.map((role) => (
              <article className="role-card" key={role.title}>
                <h4>
                  <span className="role-icon">
                    <role.icon size={16} aria-hidden="true" />
                  </span>
                  {role.title}
                </h4>
                <p>{role.text}</p>
              </article>
            ))}
          </div>

          <div className="split" style={{ marginTop: 'var(--sp-7)' }}>
            <div className="stack-md">
              <span className="eyebrow">Ticket lifecycle</span>
              <h2>Built around a clear state machine</h2>
              <p className="muted">
                Tickets move from submission to review, assignment, work in progress, resolution and
                closure. Returning a resolution sends the ticket back to In Progress with a written
                reason, keeping the history intact.
              </p>
              <div className="row">
                {STATUS_ORDER.map((status, index) => (
                  <span key={status} className="row" style={{ gap: 6 }}>
                    <StatusBadge status={status} />
                    {index < STATUS_ORDER.length - 1 ? (
                      <span className="muted" aria-hidden="true">
                        →
                      </span>
                    ) : null}
                  </span>
                ))}
              </div>
            </div>
            <div className="panel">
              <h3>Built with</h3>
              <p className="small muted" style={{ marginTop: 6 }}>
                React and Vite (JavaScript + JSX), React Router, GSAP and ScrollTrigger, Lucide
                icons, Recharts, qrcode and html5-qrcode. The browser saves workflow changes directly to Supabase.
              </p>
              <hr className="divider" style={{ marginBlock: 'var(--sp-4)' }} />
              <h3>Demo disclaimer</h3>
              <p className="small muted" style={{ marginTop: 6 }}>
                CAMPUSTA is not an official USPF system and is not endorsed by the university. All
                names, locations, ticket numbers and records are fictional. No real password or
                school credential is ever requested.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
