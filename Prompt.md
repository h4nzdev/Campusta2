CAMPUSTA — Frontend Development Prompt
1. Your role and objective
Act as a senior React frontend engineer and UI/UX designer. Build CAMPUSTA (A Smart Campus Maintenance and Service Management System for USPF), a polished, responsive, interactive frontend prototype for the University of Southern Philippines Foundation — College of Computer Studies, Web Systems and Technologies 2.

The main purpose is QR-based campus concern reporting and maintenance ticket management. Students and faculty report concerns; administrators prioritize and assign tickets; maintenance personnel perform work and submit resolution evidence; administrators verify and close tickets; reporters track progress.

This phase is frontend only. Build a fully explorable application with realistic mock data and functional local interactions. Do not build a backend, Laravel API, real authentication, or a production database. Do not require Supabase credentials to run. Do not implement digital queue management, AI, IoT, or other future modules in this phase.
2. Technology stack
- React with JavaScript and JSX (not TypeScript), using Vite.
- React Router DOM for navigation and role-specific layouts.
- Supabase (@supabase/supabase-js) as the intended future backend, authentication, database and storage provider. Keep an optional client module and .env.example; do not make network requests in mock mode. Never use a service-role key in frontend code.
- GSAP (gsap, @gsap/react) for purposeful motion; use ScrollTrigger for public information pages where appropriate.
- qrcode for generating actual QR images and html5-qrcode for camera-based scanning. Provide pasted-code and manual location selection alternatives.
- Lucide React for consistent interface icons.
- CSS or CSS Modules with reusable design tokens; avoid unnecessary UI frameworks. Use Recharts if useful for accessible dashboard charts.
- React Context and localStorage for demo session, tickets, locations, notifications and settings. Use a mock repository layer with asynchronous methods so a future Supabase repository can replace it without rewriting UI.
Suggested setup:
npm create vite@latest campusta -- --template react
cd campusta
npm install
npm install react-router-dom @supabase/supabase-js gsap @gsap/react qrcode html5-qrcode lucide-react recharts
npm run dev
If an existing project is provided, inspect it first and adapt rather than recreating it unnecessarily.
3. Visual identity — soft UI meets campus illustrations
Design a distinct, professional campus service platform, not a generic AI-generated SaaS dashboard. Use a soft, approachable interface with subtle depth, readable typography, and a strong campus identity.
Color direction
Interpret the requested blue/yellow/10% white combination as an approximate 60/30/10 visual balance: 60% blue family (including pale blue surfaces), 30% yellow family (including pale yellow accents and illustrations), 10% pure white. This is a visual target, not a pixel quota. Keep dense work screens calm and readable; use pale tones rather than large saturated yellow panels.
Token	Color	Usage
Primary blue	#2458C6	Primary actions, selected navigation
Deep navy	#142B55	Headings, text, sidebar accents
Soft blue	#EDF3FF	Main backgrounds, quiet surfaces
Sky blue	#D7E6FF	Illustration fills, secondary panels
Golden yellow	#F5C542	Highlights, attention, illustrated details
Pale yellow	#FFF2C9	Warm callouts and supporting surfaces
White	#FFFFFF	Selected cards, inputs and dialogs
Muted text	#52647D	Supporting text
Border	#D6E1F0	Subtle boundaries


Use navy text on yellow; do not use white text on bright yellow. Give ticket statuses semantic colors with text labels, not color alone. Use a clean sans-serif font such as Plus Jakarta Sans or a locally available equivalent. Use 8px spacing increments, moderate 12–20px radii, restrained shadows and visible focus states. Avoid excessive pill shapes, excessive gradients, glassmorphism, low-contrast neumorphism, and repetitive card grids.
Illustrative design — approximately 40% of eligible visual storytelling
Dedicate roughly 40% of the visual composition of onboarding, information pages and empty states to custom campus-themed illustrations. This does not mean filling 40% of every admin or table screen with artwork.

Create a consistent original SVG illustration family using blue outlines, soft blue fills, yellow highlights and minimal white details. Use simple geometric shapes, campus buildings, desks, tools, QR signage, clipboards and friendly non-photorealistic people. Illustrations must support the task, not replace information.

Required illustrations: campus reporting hero; how QR reporting works; maintenance worker repairing equipment; empty My Reports; no assigned tasks; empty notifications; successful ticket submission; all tasks completed; no search results; help and about pages; camera permission unavailable. Use SVG components and avoid broken external assets or generic stock photos. Do not invent an official university logo or claim university endorsement; use a CAMPUSTA wordmark and clearly labeled demo identity.
Layout and responsive behavior
Public pages: editorial layout, asymmetrical hero, short text, clear calls to action, illustrated workflow. Authenticated pages: desktop sidebar + top bar, tablet collapsible sidebar, mobile drawer or role-aware bottom navigation. Use mobile-friendly ticket cards instead of squeezing wide tables. Preserve visible primary actions and logical reading order at 360px, 768px, 1024px and 1440px.
4. Motion design with GSAP
Make the application feel modern without slowing users down.
- Landing hero: stagger headline, description and CTA; gently reveal the campus illustration with layered movement.
- How-it-works page: ScrollTrigger reveals a four-step reporting journey; no forced scroll hijacking.
- Route changes: subtle fade and 8–16px translation, about 180–300ms.
- Dashboard: stagger initial metric cards and chart reveals; animate numbers only on meaningful changes.
- Ticket timeline: animate the progress line and the newly active step.
- QR scan success: brief checkmark and location confirmation animation.
- Dialogs and drawers: smooth entrance and exit, focus management and Escape support.
- Empty-state illustrations: gentle optional motion, no distracting endless animation.
- Buttons: restrained hover/press feedback, avoid bounce on every interaction.
Use useGSAP, scoped refs and cleanup on unmount. Prefer transform and opacity; respect prefers-reduced-motion by disabling nonessential motion. Never delay form access, scanning, navigation or status feedback for animation. Avoid animating large tables row-by-row on every update.
5. Application routes and role experiences
Public and demo access
- / — landing page with CAMPUSTA identity, problem/solution, QR reporting preview, four-step workflow and demo CTA.
- /how-it-works — illustrated guide to reporting, assignment, repair and closure.
- /about — project purpose, user roles, scope and demo disclaimer.
- /help — FAQ, category guidance, QR troubleshooting and contact guidance (no invented official contact details).
- /login — mock sign-in and one-click demo accounts for Student, Faculty, Personnel and Administrator. Clearly label the demo session. Never collect real passwords or school credentials.
Student / Faculty
- /app — welcome, quick Report Concern and Scan QR actions, report counts, recent updates.
- /app/scan — camera scanner, sample QR/code input and manual location selection.
- /app/report — location, category, title, description, optional photo/file, review and submit.
- /app/reports — searchable/filterable My Reports with status chips and empty states.
- /app/reports/:id — ticket details, location, attachments, status timeline, resolution evidence and notifications.
Maintenance / Service Personnel
- /personnel — assigned, in-progress, resolved counts and today's tasks.
- /personnel/tasks — assigned tasks only, with priority, location and status filters.
- /personnel/tasks/:id — task details, Start Work action, work notes, evidence upload and Submit Resolution action.
Administrator
- /admin — counts by status, urgent tickets, workload by personnel, category/location trends and recent activity.
- /admin/tickets — searchable ticket table with status, priority, category, location and personnel filters; mobile card view.
- /admin/tickets/:id — review concern, set priority, assign/reassign personnel, see audit timeline, verify resolution, close or return for additional work.
- /admin/locations — create/edit/deactivate buildings, floors, rooms and facilities; search and preview locations.
- /admin/locations/:id/qr — generate, preview, download and print location QR signage.
- /admin/categories — manage issue categories and responsible departments.
- /admin/personnel — manage mock personnel, department and workload.
- /admin/users — browse demo users and roles; no real account management.
- /admin/reports — maintenance history, category and location trends, date filters and CSV export.
All authenticated roles get notifications and profile/settings pages within their respective layouts. Include a friendly 404 and unauthorized page. Provide a clearly labeled demo role switcher so reviewers can experience the full workflow without signing out repeatedly. Mock route guards are for demonstration only, not actual security.
6. Functional ticket workflow
Implement the following state machine in the mock repository:
Submitted → Under Review → Assigned → In Progress → Resolved → Closed
                                              ↑          │
                                              └──────────┘ Return for additional work
- Student/faculty: submit a report, receive a generated ticket ID (e.g. CMP-2026-0001), view their own tickets and updates.
- Admin: review a submitted report, set priority (Low, Medium, High, Urgent), assign an active personnel member, reassign if needed, verify resolved evidence and close the request. A returned resolution must include a reason and move back to In Progress.
- Personnel: see only assigned tasks, start work, add notes, upload completion evidence, submit resolution. Personnel cannot close tickets.
- Create timestamped history records and appropriate in-system notifications after each meaningful transition. Keep all role dashboards synchronized with the same mock data store.
- Confirm destructive or irreversible actions. Disable invalid transitions and repeated submits. Prevent blank reports and invalid assignments. A resolved ticket needs resolution notes and a completion photo for this demo.
- Optional initial report photo; provide preview, remove and validation for supported file type and size. Use small demo files (e.g. 1 MB maximum each) and handle localStorage quota errors with understandable feedback. Never silently pretend an upload succeeded.
- Add accessible success/error messages, loading skeletons, empty states and error recovery.
7. QR reporting implementation
Generate a real QR code encoding a URL such as ${window.location.origin}/app/report?location=USPF-LAB-201. The location code must be stable and unique. Resolve it against the mock location repository and display the matched building, floor and room automatically. Preserve the destination when a user needs to sign in first.

Administrator: generate QR, preview printable signage with location name and instructions, download PNG, print using a print-friendly layout. Use the current deployment origin so links work on the deployed prototype. A local localhost URL is not usable from a separate phone unless the app is exposed through an appropriate reachable host.

Reporter: scan with camera, paste a QR URL or location code, or select a location manually. Handle invalid, unknown and inactive locations without creating a false match. Validate scanned URLs against the app origin and expected path; never navigate automatically to arbitrary external URLs. Stop camera streams when leaving the scanner. Camera access requires permission and a secure context (HTTPS or supported localhost); provide a functional fallback.

Provide sample QR codes directly in demo mode so the entire workflow can be explored even without a camera or printed sticker. QR identifies a location, not proof of physical presence.
8. Mock data and frontend architecture
Use fictional demo records clearly labeled as sample data. Do not present fabricated maintenance records, floor plans or real identities as official USPF data.

Seed at least 4 demo accounts (one per role), additional mock reporters and 5 service personnel, 12 locations, 6 issue categories, 24 tickets across all statuses, assignments, timeline records and notifications. Include facility repair, cleanliness, IT/connectivity, equipment, safety and other services. Example locations may include Demo Computer Laboratory 201, Demo Classroom 102, Demo Library and Demo Corridor. Include recent and older tickets, urgent cases and unresolved requests.

Suggested model fields:
- User: id, name, schoolOrEmployeeId, email, role, courseOrDepartment, yearLevel, contact, avatar.
- Location: id, code, building, floor, room, facilityName, active.
- Category: id, name, description, responsibleDepartment, active.
- Ticket: id, ticketNumber, reporterId, locationId, categoryId, title, description, priority, status, createdAt, updatedAt, resolvedAt, closedAt.
- Assignment: id, ticketId, personnelId, assignedBy, assignedAt, active.
- TicketUpdate: id, ticketId, actorId, previousStatus, newStatus, notes, createdAt.
- Attachment: id, ticketId, updateId, name, type, previewUrl, createdAt.
- Notification: id, recipientId, ticketId, title, message, read, createdAt.
Persist changes across refresh using versioned localStorage keys, with a confirmed Reset Demo Data action. Derive statistics and charts from actual mock records rather than hardcoded numbers. Store dates consistently and display in Philippine local time. Keep mock identity and local files out of any external service.

Suggested structure:
src/
  app/              # Router and providers
  assets/           # Local assets
  components/       # Reusable controls, layouts, illustrations
  features/         # auth, tickets, qr, locations, notifications, reports
  pages/            # public, reporter, personnel, admin
  hooks/            # Reusable React hooks
  context/          # Demo session and application state
  data/             # Mock seed data
  services/         # Repository interfaces by convention and mock implementations
  lib/              # Optional Supabase client, utilities
  styles/           # Tokens, global CSS, responsive styles
Keep components focused and reusable. Do not put the entire app in App.jsx. Avoid duplicate state, inline mock data scattered across pages, hardcoded dashboard totals, and unnecessary dependencies. Include .env.example with optional VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY. Set mock mode as the default; the Supabase client must be initialized only when explicitly needed in a future integration phase.
9. Implementation sequence
1. Set up routing, design tokens, responsive layouts, reusable controls and the illustration system.
2. Build mock repository, seeded data, demo role access and persistent state.
3. Implement public pages and reporter workflow, including QR generation/scanning integration.
4. Implement admin review, priority, assignment and location/category management.
5. Implement personnel tasks and resolution flow; connect closure and notifications.
6. Add dashboards, derived charts, search, filters, history and CSV export.
7. Refine motion, illustrations, responsive behavior and accessibility.
8. Run lint/build and verify the full role-to-role workflow. Fix problems rather than leaving placeholder screens.
10. Acceptance checklist
- [ ] App starts without Supabase credentials or a backend.
- [ ] All four demo roles are accessible with appropriate navigation and mock permissions.
- [ ] QR generation creates a valid scannable code that resolves the correct location; fallback input also works.
- [ ] Student can submit a ticket and see it in My Reports.
- [ ] Admin can review, prioritize and assign that same ticket.
- [ ] Assigned personnel can start work, add notes and submit resolution evidence.
- [ ] Admin can return a resolution or verify and close it.
- [ ] Reporter sees the updated timeline and notifications.
- [ ] All relevant dashboards reflect the same data and persist after refresh.
- [ ] Filters, search, CSV export, QR download/print and demo reset work.
- [ ] Empty states and informational pages feature consistent custom illustrations.
- [ ] GSAP animations are smooth, cleaned up and reduced-motion friendly.
- [ ] Keyboard navigation, form labels, contrast and dialog focus are usable.
- [ ] Mobile layouts have no unintended horizontal overflow.
- [ ] npm run lint and npm run build pass; document any remaining limitations honestly.
11. Deliverables and final instruction
Deliver working React JSX source code, local SVG illustrations, mock data, .env.example, and a beginner-friendly README explaining installation, demo roles, QR testing, local data reset and future Supabase integration. Include test coverage for ticket transitions and QR location validation where practical.

Do not merely describe the design or produce static screenshots. Implement the actual navigable frontend and ensure its controls work with mock data. Do not add unrelated modules, real backend calls, production authentication, or payment features. Prioritize the full maintenance ticket journey over decorative features. Keep the result cohesive, distinctive, friendly and appropriate for a university project.