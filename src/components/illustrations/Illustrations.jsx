/**
 * Original CAMPUSTA illustration family.
 * Blue outlines, soft blue fills, yellow highlights, minimal white details.
 * All artwork is drawn with simple geometric SVG shapes for this demo.
 */
const P = {
  outline: '#142B55',
  sky: '#D7E6FF',
  soft: '#EDF3FF',
  blue: '#2458C6',
  yellow: '#F5C542',
  pale: '#FFF2C9',
  white: '#FFFFFF',
  muted: '#8FB0E8',
}

const baseProps = {
  role: 'img',
  focusable: 'false',
  style: { width: '100%', height: 'auto', display: 'block' },
}

export function BrandMark({ size = 38 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" focusable="false">
      <rect width="40" height="40" rx="11" fill={P.blue} />
      <rect x="9" y="9" width="9" height="9" rx="2" fill={P.white} />
      <rect x="22" y="9" width="4" height="4" rx="1" fill={P.yellow} />
      <rect x="22" y="17" width="9" height="4" rx="2" fill={P.sky} />
      <rect x="9" y="22" width="4" height="9" rx="2" fill={P.sky} />
      <rect x="17" y="22" width="14" height="9" rx="2" fill={P.white} />
      <rect x="20" y="25" width="8" height="3" rx="1.5" fill={P.blue} />
    </svg>
  )
}

export function CampusHeroIllustration({ className = '' }) {
  return (
    <svg viewBox="0 0 400 320" className={className} {...baseProps} aria-label="Illustration of a campus building, a QR sign and a student reporting a concern">
      <title>Campus reporting hero illustration</title>
      <path d="M38 236c-18-56 8-120 60-150 54-31 121-24 170 8 49 32 78 92 60 142-18 51-84 74-149 68-65-6-123-17-141-68Z" fill={P.pale} />
      <circle cx="330" cy="72" r="26" fill={P.yellow} opacity="0.85" />
      <circle cx="70" cy="86" r="12" fill={P.sky} />
      <circle cx="96" cy="56" r="6" fill={P.muted} />
      <path d="M120 250h240" stroke={P.outline} strokeWidth="3" strokeLinecap="round" />

      {/* Campus building */}
      <rect x="150" y="104" width="186" height="146" rx="10" fill={P.white} stroke={P.outline} strokeWidth="3" />
      <path d="M142 104h202l-16-30c-3-6-9-10-16-10H174c-7 0-13 4-16 10Z" fill={P.blue} stroke={P.outline} strokeWidth="3" strokeLinejoin="round" />
      <rect x="238" y="196" width="42" height="54" rx="4" fill={P.yellow} stroke={P.outline} strokeWidth="3" />
      <circle cx="270" cy="224" r="3" fill={P.navy ?? P.outline} />
      {[0, 1, 2].map((col) =>
        [0, 1].map((row) => (
          <rect
            key={`${col}-${row}`}
            x={168 + col * 42}
            y={126 + row * 40}
            width="28"
            height="26"
            rx="4"
            fill={P.sky}
            stroke={P.outline}
            strokeWidth="2.5"
          />
        )),
      )}
      <rect x="300" y="126" width="22" height="26" rx="4" fill={P.sky} stroke={P.outline} strokeWidth="2.5" />
      <rect x="300" y="166" width="22" height="26" rx="4" fill={P.sky} stroke={P.outline} strokeWidth="2.5" />
      <path d="M162 250v-16h162v16" fill={P.soft} stroke={P.outline} strokeWidth="3" strokeLinejoin="round" />

      {/* QR sign */}
      <path d="M70 250v-56" stroke={P.outline} strokeWidth="4" strokeLinecap="round" />
      <rect x="38" y="136" width="76" height="86" rx="10" fill={P.white} stroke={P.outline} strokeWidth="3" />
      <rect x="50" y="148" width="20" height="20" rx="3" fill={P.outline} />
      <rect x="82" y="148" width="20" height="20" rx="3" fill={P.blue} />
      <rect x="50" y="180" width="20" height="20" rx="3" fill={P.blue} />
      <rect x="82" y="180" width="8" height="8" rx="2" fill={P.outline} />
      <rect x="94" y="192" width="8" height="8" rx="2" fill={P.yellow} />
      <rect x="82" y="202" width="20" height="6" rx="3" fill={P.outline} opacity="0.4" />

      {/* Student */}
      <circle cx="322" cy="176" r="17" fill={P.pale} stroke={P.outline} strokeWidth="3" />
      <path d="M300 250v-36c0-14 10-24 22-24s22 10 22 24v36" fill={P.blue} stroke={P.outline} strokeWidth="3" strokeLinejoin="round" />
      <rect x="330" y="206" width="18" height="26" rx="4" fill={P.white} stroke={P.outline} strokeWidth="3" transform="rotate(-8 339 219)" />
      <rect x="334" y="211" width="10" height="16" rx="2" fill={P.sky} />
      <path d="M292 222c-10 2-16 10-16 20" stroke={P.outline} strokeWidth="3" strokeLinecap="round" fill="none" />

      {/* Check badge */}
      <circle cx="236" cy="74" r="21" fill={P.yellow} stroke={P.outline} strokeWidth="3" />
      <path d="m227 74 7 7 12-14" stroke={P.outline} strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M96 118c-8-10-4-22 6-26" stroke={P.outline} strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.5" />
      <circle cx="362" cy="150" r="5" fill={P.yellow} />
      <circle cx="52" cy="112" r="4" fill={P.blue} />
    </svg>
  )
}

export function HowQRWorksIllustration({ className = '' }) {
  return (
    <svg viewBox="0 0 320 220" className={className} {...baseProps} aria-label="A phone scanning a QR code posted on a campus wall">
      <title>How QR reporting works</title>
      <rect x="16" y="20" width="288" height="180" rx="20" fill={P.soft} />
      <rect x="196" y="44" width="86" height="112" rx="10" fill={P.white} stroke={P.outline} strokeWidth="3" />
      <rect x="210" y="58" width="26" height="26" rx="4" fill={P.outline} />
      <rect x="244" y="58" width="26" height="26" rx="4" fill={P.blue} />
      <rect x="210" y="94" width="26" height="26" rx="4" fill={P.blue} />
      <rect x="244" y="94" width="10" height="10" rx="2" fill={P.outline} />
      <rect x="258" y="108" width="12" height="12" rx="2" fill={P.yellow} />
      <rect x="244" y="124" width="26" height="8" rx="4" fill={P.sky} />
      <rect x="214" y="132" width="16" height="10" rx="3" fill={P.yellow} />
      <path d="M216 44V26h20" stroke={P.outline} strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M262 156v14h-20" stroke={P.outline} strokeWidth="3" fill="none" strokeLinecap="round" />

      {/* Phone */}
      <rect x="72" y="42" width="86" height="146" rx="16" fill={P.white} stroke={P.outline} strokeWidth="3" />
      <rect x="84" y="60" width="62" height="104" rx="8" fill={P.navy ?? P.outline} />
      <rect x="92" y="72" width="46" height="46" rx="6" fill={P.blue} opacity="0.55" />
      <path d="M104 88h8v8h-8zm14 0h8v8h-8zm0 14h8v8h-8z" fill={P.white} opacity="0.9" />
      <path d="M88 126h52" stroke={P.yellow} strokeWidth="4" strokeLinecap="round" />
      <rect x="100" y="140" width="30" height="6" rx="3" fill={P.sky} />
      <rect x="104" y="171" width="22" height="5" rx="2.5" fill={P.sky} />

      {/* scan beam */}
      <path d="M158 96h30" stroke={P.blue} strokeWidth="3" strokeDasharray="6 6" strokeLinecap="round" />
      <path d="m180 88 10 8-10 8" stroke={P.blue} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />

      <circle cx="262" cy="188" r="18" fill={P.yellow} stroke={P.outline} strokeWidth="3" />
      <path d="m254 188 6 6 10-12" stroke={P.outline} strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="46" cy="66" r="6" fill={P.yellow} />
      <circle cx="56" cy="180" r="4" fill={P.muted} />
    </svg>
  )
}

export function RepairIllustration({ className = '' }) {
  return (
    <svg viewBox="0 0 320 220" className={className} {...baseProps} aria-label="A maintenance worker repairing a wall-mounted air conditioner">
      <title>Maintenance worker repairing equipment</title>
      <rect x="18" y="18" width="284" height="184" rx="20" fill={P.soft} />
      <rect x="36" y="46" width="112" height="62" rx="10" fill={P.white} stroke={P.outline} strokeWidth="3" />
      <rect x="48" y="60" width="88" height="12" rx="6" fill={P.sky} />
      <rect x="48" y="80" width="60" height="8" rx="4" fill={P.sky} />
      <circle cx="130" cy="94" r="5" fill={P.yellow} stroke={P.outline} strokeWidth="2" />
      <path d="M84 108c0 8 8 8 8 16" stroke={P.outline} strokeWidth="3" strokeLinecap="round" fill="none" strokeDasharray="4 5" />

      {/* Worker */}
      <circle cx="238" cy="84" r="19" fill={P.pale} stroke={P.outline} strokeWidth="3" />
      <path d="M219 78c2-12 12-20 24-18 9 2 14 8 15 16-14 4-26 4-39 2Z" fill={P.yellow} stroke={P.outline} strokeWidth="3" strokeLinejoin="round" />
      <path d="M216 200v-52c0-16 10-28 24-28s24 12 24 28v52" fill={P.blue} stroke={P.outline} strokeWidth="3" strokeLinejoin="round" />
      <rect x="216" y="150" width="48" height="12" rx="4" fill={P.white} stroke={P.outline} strokeWidth="2.5" />
      <path d="M216 120c-12 6-20 18-20 32v18" stroke={P.outline} strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d="M196 146c-6 10-4 22 6 28" stroke={P.outline} strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d="m190 168 12 14 12-8" stroke={P.yellow} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M268 138c10 2 16 10 16 20v42" stroke={P.outline} strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d="m276 152 14-18" stroke={P.outline} strokeWidth="5" strokeLinecap="round" />
      <path d="m286 130 10-6 8 10-8 8Z" fill={P.yellow} stroke={P.outline} strokeWidth="3" strokeLinejoin="round" />

      <circle cx="58" cy="156" r="16" fill={P.white} stroke={P.outline} strokeWidth="3" />
      <path d="m52 156 4 4 8-9" stroke={P.blue} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M48 196h44" stroke={P.muted} strokeWidth="4" strokeLinecap="round" />
      <path d="M64 196v-24" stroke={P.muted} strokeWidth="4" strokeLinecap="round" />
      <circle cx="278" cy="54" r="5" fill={P.yellow} />
      <circle cx="34" cy="120" r="4" fill={P.muted} />
    </svg>
  )
}

export function EmptyReportsIllustration({ className = '' }) {
  return (
    <svg viewBox="0 0 260 180" className={className} {...baseProps} aria-label="Empty reports clipboard illustration">
      <title>No reports yet</title>
      <ellipse cx="130" cy="156" rx="82" ry="12" fill={P.sky} opacity="0.6" />
      <rect x="66" y="30" width="128" height="122" rx="12" fill={P.white} stroke={P.outline} strokeWidth="3" />
      <rect x="100" y="20" width="60" height="22" rx="8" fill={P.yellow} stroke={P.outline} strokeWidth="3" />
      <rect x="86" y="58" width="88" height="8" rx="4" fill={P.sky} />
      <rect x="86" y="76" width="66" height="8" rx="4" fill={P.sky} />
      <rect x="86" y="94" width="78" height="8" rx="4" fill={P.sky} />
      <rect x="86" y="112" width="46" height="8" rx="4" fill={P.sky} />
      <circle cx="196" cy="126" r="26" fill={P.pale} stroke={P.outline} strokeWidth="3" />
      <path d="m214 144 14 14" stroke={P.outline} strokeWidth="5" strokeLinecap="round" />
      <path d="M188 126h16M196 118v16" stroke={P.outline} strokeWidth="3" strokeLinecap="round" />
      <circle cx="48" cy="58" r="5" fill={P.yellow} />
      <circle cx="212" cy="48" r="4" fill={P.muted} />
    </svg>
  )
}

export function EmptyTasksIllustration({ className = '' }) {
  return (
    <svg viewBox="0 0 260 180" className={className} {...baseProps} aria-label="Empty task list with a toolbox illustration">
      <title>No tasks</title>
      <ellipse cx="130" cy="156" rx="82" ry="12" fill={P.sky} opacity="0.6" />
      <rect x="52" y="44" width="104" height="104" rx="10" fill={P.white} stroke={P.outline} strokeWidth="3" />
      <rect x="66" y="60" width="14" height="14" rx="3" fill={P.sky} stroke={P.outline} strokeWidth="2.5" />
      <rect x="66" y="86" width="14" height="14" rx="3" fill={P.sky} stroke={P.outline} strokeWidth="2.5" />
      <rect x="66" y="112" width="14" height="14" rx="3" fill={P.sky} stroke={P.outline} strokeWidth="2.5" />
      <rect x="88" y="64" width="52" height="6" rx="3" fill={P.sky} />
      <rect x="88" y="90" width="40" height="6" rx="3" fill={P.sky} />
      <rect x="88" y="116" width="46" height="6" rx="3" fill={P.sky} />
      <rect x="152" y="102" width="60" height="42" rx="8" fill={P.yellow} stroke={P.outline} strokeWidth="3" />
      <path d="M170 102V92c0-5 4-8 8-8h8c4 0 8 3 8 8v10" fill="none" stroke={P.outline} strokeWidth="3" />
      <path d="M160 122h44" stroke={P.outline} strokeWidth="2.5" />
      <path d="M176 60v22m-6-6h12" stroke={P.blue} strokeWidth="4" strokeLinecap="round" />
      <circle cx="210" cy="54" r="5" fill={P.blue} />
      <circle cx="40" cy="80" r="4" fill={P.muted} />
    </svg>
  )
}

export function EmptyNotificationsIllustration({ className = '' }) {
  return (
    <svg viewBox="0 0 260 180" className={className} {...baseProps} aria-label="Quiet bell illustration for no notifications">
      <title>No notifications</title>
      <circle cx="130" cy="94" r="66" fill={P.soft} />
      <path d="M94 116c2-8 6-12 6-26 0-18 12-30 30-30s30 12 30 30c0 14 4 18 6 26Z" fill={P.white} stroke={P.outline} strokeWidth="3" strokeLinejoin="round" />
      <path d="M106 116h48" stroke={P.outline} strokeWidth="3" strokeLinecap="round" />
      <path d="M122 126c0 6 4 10 8 10s8-4 8-10" fill={P.yellow} stroke={P.outline} strokeWidth="3" strokeLinejoin="round" />
      <path d="M130 54V44" stroke={P.outline} strokeWidth="3" strokeLinecap="round" />
      <path d="M188 52h18m-22 14 16 8" stroke={P.muted} strokeWidth="3" strokeLinecap="round" />
      <path d="M62 120c-8 2-14 8-16 16" stroke={P.muted} strokeWidth="3" strokeLinecap="round" />
      <circle cx="204" cy="104" r="5" fill={P.yellow} />
      <circle cx="56" cy="62" r="4" fill={P.sky} />
    </svg>
  )
}

export function SuccessIllustration({ className = '' }) {
  return (
    <svg viewBox="0 0 260 200" className={className} {...baseProps} aria-label="Report submitted successfully">
      <title>Report submitted</title>
      <circle cx="130" cy="100" r="62" fill={P.pale} />
      <circle cx="130" cy="100" r="44" fill={P.white} stroke={P.outline} strokeWidth="3" />
      <path d="m110 100 14 14 26-30" fill="none" stroke={P.blue} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="84" y="30" width="30" height="10" rx="4" fill={P.yellow} transform="rotate(-24 84 30)" />
      <rect x="164" y="40" width="26" height="8" rx="4" fill={P.blue} transform="rotate(22 164 40)" />
      <circle cx="196" cy="140" r="7" fill={P.yellow} />
      <circle cx="62" cy="148" r="5" fill={P.muted} />
      <path d="M40 74l12 4M212 92l12-6" stroke={P.muted} strokeWidth="3" strokeLinecap="round" />
      <rect x="174" y="152" width="34" height="22" rx="6" fill={P.white} stroke={P.outline} strokeWidth="2.5" />
      <path d="M180 158h22M180 164h14" stroke={P.sky} strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  )
}

export function AllDoneIllustration({ className = '' }) {
  return (
    <svg viewBox="0 0 260 180" className={className} {...baseProps} aria-label="All tasks completed">
      <title>All tasks completed</title>
      <ellipse cx="130" cy="158" rx="78" ry="11" fill={P.sky} opacity="0.6" />
      <rect x="62" y="34" width="92" height="112" rx="10" fill={P.white} stroke={P.outline} strokeWidth="3" />
      <rect x="92" y="24" width="32" height="18" rx="6" fill={P.yellow} stroke={P.outline} strokeWidth="2.5" />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <circle cx="80" cy={64 + i * 26} r="7" fill={P.blue} />
          <path d={`m77 ${64 + i * 26} 2.5 2.5 5-6`} stroke={P.white} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="94" y={60 + i * 26} width="46" height="6" rx="3" fill={P.sky} />
        </g>
      ))}
      <circle cx="182" cy="94" r="22" fill={P.pale} stroke={P.outline} strokeWidth="3" />
      <path d="M172 92c2-6 6-9 10-9s8 3 10 9" stroke={P.yellow} strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d="M168 132v-18c0-8 6-14 14-14s14 6 14 14v18" fill={P.blue} stroke={P.outline} strokeWidth="3" strokeLinejoin="round" />
      <path d="M196 116c8 0 12 6 12 14v22" stroke={P.outline} strokeWidth="3" strokeLinecap="round" fill="none" />
      <circle cx="212" cy="58" r="5" fill={P.yellow} />
      <circle cx="44" cy="88" r="4" fill={P.muted} />
    </svg>
  )
}

export function NoResultsIllustration({ className = '' }) {
  return (
    <svg viewBox="0 0 260 180" className={className} {...baseProps} aria-label="Search returned no results">
      <title>No search results</title>
      <circle cx="118" cy="84" r="54" fill={P.soft} />
      <path d="m158 124 30 30" stroke={P.outline} strokeWidth="10" strokeLinecap="round" />
      <circle cx="118" cy="84" r="40" fill={P.white} stroke={P.outline} strokeWidth="3" />
      <path d="M98 74h40M98 90h28" stroke={P.sky} strokeWidth="6" strokeLinecap="round" />
      <path d="M96 106h24" stroke={P.sky} strokeWidth="6" strokeLinecap="round" />
      <path d="m60 44 12 4M74 30l2 12" stroke={P.yellow} strokeWidth="3" strokeLinecap="round" />
      <circle cx="212" cy="52" r="6" fill={P.yellow} />
      <circle cx="48" cy="132" r="4" fill={P.muted} />
    </svg>
  )
}

export function HelpIllustration({ className = '' }) {
  return (
    <svg viewBox="0 0 320 220" className={className} {...baseProps} aria-label="Help and FAQ illustration with a question sign and books">
      <title>Help and frequently asked questions</title>
      <rect x="18" y="20" width="284" height="180" rx="20" fill={P.soft} />
      <rect x="42" y="112" width="150" height="58" rx="8" fill={P.white} stroke={P.outline} strokeWidth="3" />
      <path d="M42 130h150M42 150h150" stroke={P.border ?? P.sky} strokeWidth="10" strokeLinecap="round" />
      <rect x="40" y="96" width="154" height="20" rx="8" fill={P.blue} stroke={P.outline} strokeWidth="2.5" />
      <rect x="70" y="140" width="24" height="16" rx="4" fill={P.yellow} stroke={P.outline} strokeWidth="2" />
      <rect x="148" y="140" width="20" height="18" rx="4" fill={P.sky} stroke={P.outline} strokeWidth="2" />

      <rect x="202" y="46" width="72" height="128" rx="12" fill={P.white} stroke={P.outline} strokeWidth="3" transform="rotate(4 238 110)" />
      <circle cx="238" cy="92" r="18" fill={P.pale} stroke={P.outline} strokeWidth="2.5" />
      <text x="238" y="101" textAnchor="middle" fontSize="26" fontWeight="800" fill={P.outline} fontFamily="Segoe UI, sans-serif">
        ?
      </text>
      <rect x="218" y="122" width="40" height="7" rx="3.5" fill={P.sky} />
      <rect x="218" y="136" width="28" height="7" rx="3.5" fill={P.sky} />
      <rect x="218" y="150" width="34" height="7" rx="3.5" fill={P.sky} />

      <circle cx="292" cy="52" r="7" fill={P.yellow} />
      <circle cx="46" cy="52" r="5" fill={P.muted} />
      <path d="M162 70c6-12 20-14 28-4" stroke={P.blue} strokeWidth="3" strokeLinecap="round" fill="none" strokeDasharray="5 6" />
    </svg>
  )
}

export function AboutIllustration({ className = '' }) {
  return (
    <svg viewBox="0 0 320 220" className={className} {...baseProps} aria-label="Campus map with buildings and people illustration">
      <title>About CAMPUSTA</title>
      <rect x="18" y="20" width="284" height="180" rx="20" fill={P.soft} />
      <path d="M48 168c22-30 8-64 40-76 30-11 50 10 78 4 32-7 46-34 74-24 22 8 24 36 24 36" stroke={P.sky} strokeWidth="10" fill="none" strokeLinecap="round" />
      <rect x="66" y="70" width="58" height="76" rx="6" fill={P.white} stroke={P.outline} strokeWidth="3" />
      <rect x="80" y="86" width="12" height="12" rx="3" fill={P.sky} />
      <rect x="100" y="86" width="12" height="12" rx="3" fill={P.sky} />
      <rect x="80" y="108" width="12" height="12" rx="3" fill={P.sky} />
      <rect x="100" y="108" width="12" height="12" rx="3" fill={P.sky} />
      <rect x="88" y="126" width="16" height="20" rx="3" fill={P.yellow} stroke={P.outline} strokeWidth="2" />

      <rect x="150" y="52" width="76" height="94" rx="6" fill={P.white} stroke={P.outline} strokeWidth="3" />
      <path d="M146 52h84l-8-16c-2-4-5-6-9-6h-50c-4 0-7 2-9 6Z" fill={P.blue} stroke={P.outline} strokeWidth="3" strokeLinejoin="round" />
      {[0, 1].map((col) =>
        [0, 1].map((row) => (
          <rect key={`${col}-${row}`} x={162 + col * 30} y={64 + row * 28} width="20" height="18" rx="3" fill={P.sky} />
        )),
      )}
      <rect x="178" y="120" width="20" height="26" rx="3" fill={P.yellow} stroke={P.outline} strokeWidth="2" />

      <path d="M250 168v-34" stroke={P.outline} strokeWidth="3" strokeLinecap="round" />
      <path d="M250 78c12 0 22 9 22 20 0 15-22 34-22 34s-22-19-22-34c0-11 10-20 22-20Z" fill={P.yellow} stroke={P.outline} strokeWidth="3" strokeLinejoin="round" />
      <circle cx="250" cy="98" r="8" fill={P.white} stroke={P.outline} strokeWidth="2.5" />
      <circle cx="56" cy="168" r="10" fill={P.pale} stroke={P.outline} strokeWidth="2.5" />
      <path d="M44 196v-14c0-6 5-10 12-10s12 4 12 10v14" fill={P.blue} stroke={P.outline} strokeWidth="2.5" />
      <circle cx="118" cy="176" r="9" fill={P.pale} stroke={P.outline} strokeWidth="2.5" />
      <path d="M108 202v-12c0-6 4-10 10-10s10 4 10 10v12" fill={P.yellow} stroke={P.outline} strokeWidth="2.5" />
      <circle cx="268" cy="46" r="5" fill={P.yellow} />
    </svg>
  )
}

export function CameraUnavailableIllustration({ className = '' }) {
  return (
    <svg viewBox="0 0 260 180" className={className} {...baseProps} aria-label="Camera permission unavailable">
      <title>Camera unavailable</title>
      <circle cx="130" cy="90" r="64" fill={P.soft} />
      <rect x="62" y="66" width="136" height="86" rx="14" fill={P.white} stroke={P.outline} strokeWidth="3" />
      <path d="M106 66l8-14h32l8 14" fill={P.sky} stroke={P.outline} strokeWidth="3" strokeLinejoin="round" />
      <circle cx="130" cy="108" r="26" fill={P.sky} stroke={P.outline} strokeWidth="3" />
      <circle cx="130" cy="108" r="13" fill={P.white} stroke={P.outline} strokeWidth="2.5" />
      <circle cx="176" cy="84" r="4" fill={P.yellow} />
      <path d="M70 40 194 148" stroke="#B3261E" strokeWidth="6" strokeLinecap="round" />
      <circle cx="70" cy="40" r="12" fill="#B3261E" opacity="0.12" />
      <circle cx="194" cy="148" r="12" fill="#B3261E" opacity="0.12" />
      <path d="M46 116c-8 4-12 10-12 18" stroke={P.muted} strokeWidth="3" strokeLinecap="round" />
      <circle cx="216" cy="140" r="5" fill={P.yellow} />
    </svg>
  )
}

export function NotFoundIllustration({ className = '' }) {
  return (
    <svg viewBox="0 0 300 200" className={className} {...baseProps} aria-label="Page not found on campus">
      <title>Page not found</title>
      <rect x="24" y="24" width="252" height="152" rx="20" fill={P.soft} />
      <rect x="86" y="58" width="128" height="88" rx="10" fill={P.white} stroke={P.outline} strokeWidth="3" />
      <text x="150" y="118" textAnchor="middle" fontSize="44" fontWeight="800" fill={P.blue} fontFamily="Segoe UI, sans-serif">
        404
      </text>
      <rect x="112" y="132" width="76" height="7" rx="3.5" fill={P.sky} />
      <path d="M60 150c-10-18-4-40 12-52" stroke={P.yellow} strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d="M236 62c10 16 6 36-8 48" stroke={P.muted} strokeWidth="4" strokeLinecap="round" fill="none" />
      <circle cx="248" cy="146" r="8" fill={P.yellow} />
      <circle cx="54" cy="62" r="5" fill={P.blue} />
    </svg>
  )
}
