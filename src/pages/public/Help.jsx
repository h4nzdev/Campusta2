import { Link } from 'react-router-dom'
import { Camera, Info, MapPin, QrCode, ShieldQuestion } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { HelpIllustration, CameraUnavailableIllustration } from '../../components/illustrations/Illustrations'

const FAQS = [
  {
    q: 'What accounts can I use?',
    a: 'Every account is fictional sample data. The project owner provides the sample email addresses and their shared password. No real school ID or USPF credential is collected or verified.',
  },
  {
    q: 'Where is my report saved?',
    a: 'Tickets are saved in the shared Supabase database. Refresh to see changes from other reviewers.',
  },
  {
    q: 'How does the QR code know my location?',
    a: 'Each campus location has a stable code such as USPF-LAB-201. The QR sticker encodes a CAMPUSTA report link with that code, and the form automatically resolves the building, floor and room.',
  },
  {
    q: 'Can I report without scanning?',
    a: 'Yes. Use the Scan QR page to paste a link or type a location code, or choose a location manually in the report form. The sample QR buttons also work without a camera.',
  },
  {
    q: 'Why is a completed photo required?',
    a: 'In this demo a resolution must include notes and a completion photo so administrators can verify the work. The administrator still decides whether to close the ticket or return it for additional work.',
  },
  {
    q: 'Can personnel close their own tickets?',
    a: 'No. Service personnel submit the resolution and evidence. Only an administrator can verify the resolution, close the ticket, or return it for additional work with a reason.',
  },
]

const ISSUE_GUIDANCE = {
  'Facilities & Repairs': 'Plumbing, air-conditioning, lighting, doors, ceilings and other building repairs.',
  'Cleanliness & Sanitation': 'Waste, spills, restroom cleanliness and pest concerns.',
  'IT & Connectivity': 'Wi-Fi, network ports, computer units, projectors and laboratory software.',
  'Equipment & Furniture': 'Chairs, desks, fixtures and laboratory equipment.',
  'Safety & Security': 'Exposed wiring, blocked exits, broken locks and other hazards.',
  'Other Campus Concerns': 'Anything that does not fit the categories above.',
}

export function Help() {
  const { state } = useApp()
  const categories = state.categories.filter((c) => c.active)

  return (
    <div>
      <section className="page-hero">
        <div className="container page-hero-grid">
          <div>
            <p className="breadcrumb">
              <Link to="/">Home</Link> / Help
            </p>
            <span className="eyebrow">Help centre</span>
            <h1>Questions, QR tips and category guidance</h1>
            <p>
              Everything you need to explore the CAMPUSTA prototype confidently. For official campus
              concerns, always follow your university&apos;s current procedures.
            </p>
          </div>
          <div className="art-frame">
            <HelpIllustration />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="info-grid" style={{ alignItems: 'start' }}>
            <div>
              <div className="section-head">
                <h2>Frequently asked questions</h2>
              </div>
              <div className="faq-list">
                {FAQS.map((faq) => (
                  <details key={faq.q}>
                    <summary>{faq.q}</summary>
                    <p>{faq.a}</p>
                  </details>
                ))}
              </div>
            </div>

            <div className="stack-md">
              <div className="card card-pad">
                <h3>
                  <QrCode size={18} aria-hidden="true" style={{ verticalAlign: -3, color: 'var(--blue)' }} />{' '}
                  QR troubleshooting
                </h3>
                <ul className="stack-sm" style={{ marginTop: 10 }}>
                  {[
                    'Camera access needs a secure context (HTTPS or localhost) and browser permission.',
                    'If the camera is unavailable, paste the QR link or type the location code instead.',
                    'The app rejects links from other origins and unknown or inactive location codes.',
                    'A localhost URL will not open from a separate phone unless the app is exposed on a reachable host.',
                  ].map((tip) => (
                    <li key={tip} className="small muted row" style={{ gap: 8, alignItems: 'flex-start' }}>
                      <Info size={14} aria-hidden="true" style={{ flexShrink: 0, marginTop: 4 }} />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
                <div className="callout warning" style={{ marginTop: 'var(--sp-3)' }}>
                  <Camera size={17} aria-hidden="true" />
                  <span>
                    Camera permission denied? Use the paste or manual location options — they are
                    fully functional.
                  </span>
                </div>
                <div className="art-frame" style={{ marginTop: 'var(--sp-3)', padding: 8 }}>
                  <CameraUnavailableIllustration />
                </div>
              </div>

              <div className="card card-pad">
                <h3>Report against the right category</h3>
                <p className="small muted" style={{ marginTop: 4 }}>
                  Choosing the right category routes your concern to the responsible office.
                </p>
                <div className="stack-sm" style={{ marginTop: 12 }}>
                  {categories.map((category) => (
                    <div key={category.id} className="ticket-list-item" style={{ padding: '10px 0' }}>
                      <MapPin size={16} aria-hidden="true" style={{ color: 'var(--blue)', flexShrink: 0, marginTop: 3 }} />
                      <div>
                        <div className="small strong">{category.name}</div>
                        <div className="xs muted">
                          {ISSUE_GUIDANCE[category.name] ?? category.description} ·{' '}
                          {category.responsibleDepartment}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card card-pad">
                <h3>
                  <ShieldQuestion size={18} aria-hidden="true" style={{ verticalAlign: -3, color: 'var(--blue)' }} />{' '}
                  Contact guidance
                </h3>
                <p className="small muted" style={{ marginTop: 8 }}>
                  This prototype does not publish real offices, phone numbers or email addresses. For
                  urgent safety concerns on an actual campus, contact the university&apos;s official
                  security or facilities office using the details published by the school.
                </p>
                <p className="xs muted" style={{ marginTop: 8 }}>
                  Demo support is limited to the in-app Help and About pages.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
