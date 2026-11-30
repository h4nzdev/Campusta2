/**
 * Seed data for the CAMPUSTA demo.
 * Every record here is fictional sample data for a university project prototype.
 */

const HOUR = 60 * 60 * 1000

const hoursAgo = (hours) => new Date(Date.now() - hours * HOUR).toISOString()

/** Small generated SVG used as demo resolution evidence (keeps localStorage tiny). */
function evidenceSvg(label) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="320" viewBox="0 0 480 320">
  <rect width="480" height="320" fill="#EDF3FF"/>
  <rect x="24" y="24" width="432" height="272" rx="18" fill="#D7E6FF"/>
  <circle cx="240" cy="132" r="54" fill="#FFFFFF"/>
  <path d="M214 132l18 18 36-40" fill="none" stroke="#1F7A5C" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="240" y="228" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="20" font-weight="700" fill="#142B55">${label}</text>
  <text x="240" y="256" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="14" fill="#52647D">Demo evidence image — not a real photo</text>
</svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

export const DEMO_ROLE_LABELS = {
  student: 'Student',
  faculty: 'Faculty',
  personnel: 'Service Personnel',
  admin: 'Administrator',
}

export function buildSeedUsers() {
  return [
    {
      id: 'u-admin',
      name: 'Alyssa Cordero',
      schoolOrEmployeeId: 'EMP-1001',
      email: 'alyssa.cordero@campusta.demo',
      role: 'admin',
      courseOrDepartment: 'CCS Administration',
      yearLevel: '—',
      contact: '0917 000 0001',
      avatar: 'AC',
    },
    {
      id: 'u-student',
      name: 'Maria Santos',
      schoolOrEmployeeId: '2023-00412',
      email: 'maria.santos@campusta.demo',
      role: 'student',
      courseOrDepartment: 'BS Information Technology',
      yearLevel: '3rd Year',
      contact: '0917 000 0002',
      avatar: 'MS',
    },
    {
      id: 'u-faculty',
      name: 'Daniel Reyes',
      schoolOrEmployeeId: 'EMP-1042',
      email: 'daniel.reyes@campusta.demo',
      role: 'faculty',
      courseOrDepartment: 'College of Computer Studies',
      yearLevel: '—',
      contact: '0917 000 0003',
      avatar: 'DR',
    },
    {
      id: 'u-personnel',
      name: 'Joel Marquez',
      schoolOrEmployeeId: 'EMP-2071',
      email: 'joel.marquez@campusta.demo',
      role: 'personnel',
      courseOrDepartment: 'Physical Facilities',
      yearLevel: '—',
      contact: '0917 000 0004',
      avatar: 'JM',
    },
    {
      id: 'u-student-2',
      name: 'Kyle Navarro',
      schoolOrEmployeeId: '2022-01188',
      email: 'kyle.navarro@campusta.demo',
      role: 'student',
      courseOrDepartment: 'BS Information Systems',
      yearLevel: '4th Year',
      contact: '0917 000 0005',
      avatar: 'KN',
    },
    {
      id: 'u-student-3',
      name: 'Ana Villamor',
      schoolOrEmployeeId: '2024-00207',
      email: 'ana.villamor@campusta.demo',
      role: 'student',
      courseOrDepartment: 'BS Computer Science',
      yearLevel: '2nd Year',
      contact: '0917 000 0006',
      avatar: 'AV',
    },
    {
      id: 'u-faculty-2',
      name: 'Grace Lim',
      schoolOrEmployeeId: 'EMP-1105',
      email: 'grace.lim@campusta.demo',
      role: 'faculty',
      courseOrDepartment: 'College of Computer Studies',
      yearLevel: '—',
      contact: '0917 000 0007',
      avatar: 'GL',
    },
    {
      id: 'u-p2',
      name: 'Ramon dela Cruz',
      schoolOrEmployeeId: 'EMP-2088',
      email: 'ramon.delacruz@campusta.demo',
      role: 'personnel',
      courseOrDepartment: 'IT Services',
      yearLevel: '—',
      contact: '0917 000 0008',
      avatar: 'RC',
    },
    {
      id: 'u-p3',
      name: 'Berto Sanchez',
      schoolOrEmployeeId: 'EMP-2092',
      email: 'berto.sanchez@campusta.demo',
      role: 'personnel',
      courseOrDepartment: 'Electrical & Safety',
      yearLevel: '—',
      contact: '0917 000 0009',
      avatar: 'BS',
    },
    {
      id: 'u-p4',
      name: 'Niko Aguilar',
      schoolOrEmployeeId: 'EMP-2103',
      email: 'niko.aguilar@campusta.demo',
      role: 'personnel',
      courseOrDepartment: 'Property & Equipment',
      yearLevel: '—',
      contact: '0917 000 0010',
      avatar: 'NA',
    },
    {
      id: 'u-p5',
      name: 'Lito Bautista',
      schoolOrEmployeeId: 'EMP-2110',
      email: 'lito.bautista@campusta.demo',
      role: 'personnel',
      courseOrDepartment: 'Housekeeping',
      yearLevel: '—',
      contact: '0917 000 0011',
      avatar: 'LB',
    },
  ]
}

export function buildSeedLocations() {
  return [
    { id: 'loc-lab201', code: 'USPF-LAB-201', building: 'Demo Main Building', floor: '2nd Floor', room: 'Room 201', facilityName: 'Demo Computer Laboratory 201', active: true },
    { id: 'loc-cr102', code: 'USPF-CR-102', building: 'Demo Main Building', floor: '1st Floor', room: 'Room 102', facilityName: 'Demo Classroom 102', active: true },
    { id: 'loc-lib', code: 'USPF-LIB-01', building: 'Learning Resource Center', floor: '2nd Floor', room: 'Reading Area', facilityName: 'Demo Library', active: true },
    { id: 'loc-cor', code: 'USPF-COR-01', building: 'Demo Main Building', floor: '1st Floor', room: 'Wing A', facilityName: 'Demo Main Corridor', active: true },
    { id: 'loc-canteen', code: 'USPF-CAN-01', building: 'Student Center', floor: '1st Floor', room: 'Dining Area', facilityName: 'Demo Canteen', active: true },
    { id: 'loc-avr', code: 'USPF-AVR-01', building: 'Demo Main Building', floor: '3rd Floor', room: 'AVR', facilityName: 'Demo Audio-Visual Room', active: true },
    { id: 'loc-wash', code: 'USPF-WCR-02', building: 'Demo Main Building', floor: '2nd Floor', room: 'Wing B', facilityName: 'Restrooms — 2F Wing B', active: true },
    { id: 'loc-itlab', code: 'USPF-ITL-305', building: 'Demo IT Building', floor: '3rd Floor', room: 'Room 305', facilityName: 'Demo IT Laboratory 305', active: true },
    { id: 'loc-gym', code: 'USPF-GYM-01', building: 'Sports Complex', floor: 'Ground Floor', room: 'Court', facilityName: 'Demo Gymnasium', active: true },
    { id: 'loc-chapel', code: 'USPF-CHP-01', building: 'Campus Grounds', floor: 'Ground Floor', room: 'Main Hall', facilityName: 'Demo Chapel', active: true },
    { id: 'loc-park', code: 'USPF-PRK-01', building: 'Campus Grounds', floor: 'Ground Level', room: 'Lot B', facilityName: 'Demo Parking Area', active: true },
    { id: 'loc-office', code: 'USPF-OFF-02', building: 'Demo Main Building', floor: '2nd Floor', room: 'Room 208', facilityName: 'CCS Faculty Office', active: false },
  ]
}

export function buildSeedCategories() {
  return [
    { id: 'cat-facility', name: 'Facilities & Repairs', description: 'Plumbing, air-conditioning, lights, doors and general building repairs.', responsibleDepartment: 'Physical Facilities Office', active: true },
    { id: 'cat-cleanliness', name: 'Cleanliness & Sanitation', description: 'Waste disposal, spills, restroom cleanliness and pest concerns.', responsibleDepartment: 'Housekeeping Services', active: true },
    { id: 'cat-it', name: 'IT & Connectivity', description: 'Network, Wi-Fi, computer units, projectors and laboratory software.', responsibleDepartment: 'IT Services', active: true },
    { id: 'cat-equipment', name: 'Equipment & Furniture', description: 'Chairs, desks, fixtures, laboratory tools and other campus equipment.', responsibleDepartment: 'Property & Equipment Office', active: true },
    { id: 'cat-safety', name: 'Safety & Security', description: 'Blocked exits, exposed wires, broken locks and other hazards.', responsibleDepartment: 'Safety & Security Office', active: true },
    { id: 'cat-other', name: 'Other Campus Concerns', description: 'Concerns that do not fit the categories above. The admin team will route them.', responsibleDepartment: 'Student Affairs', active: true },
  ]
}

const RAW_TICKETS = [
  {
    n: 1, reporterId: 'u-student', locationId: 'loc-lab201', categoryId: 'cat-facility',
    title: 'Leaking faucet in the laboratory sink', status: 'Closed', priority: 'Low', personnelId: 'u-personnel', createdHoursAgo: 706,
    description: 'The faucet in the wash area of Computer Laboratory 201 keeps dripping even when closed. Water pools on the counter and drips onto the floor near the network cabinet.',
    resolutionNotes: 'Replaced the worn faucet washer and tightened the supply line. Tested the sink for 10 minutes with no leaks.',
  },
  {
    n: 2, reporterId: 'u-student-2', locationId: 'loc-cr102', categoryId: 'cat-facility',
    title: 'Flickering lights in Classroom 102', status: 'Closed', priority: 'Medium', personnelId: 'u-p3', createdHoursAgo: 664,
    description: 'Two fluorescent lights above the front row flicker constantly. It is distracting during morning lectures and makes the room dim near the board.',
    resolutionNotes: 'Replaced both defective ballasts and installed new tubes. Lighting is now stable.',
  },
  {
    n: 3, reporterId: 'u-student-3', locationId: 'loc-lib', categoryId: 'cat-it',
    title: 'Unstable Wi-Fi connection in the Library', status: 'Closed', priority: 'High', personnelId: 'u-p2', createdHoursAgo: 620,
    description: 'The library Wi-Fi disconnects every few minutes on the second floor. Students cannot finish online quizzes during peak hours.',
    resolutionNotes: 'Reset the floor access point and moved it away from the metal shelving. Signal strength is stable in the reading area.',
  },
  {
    n: 4, reporterId: 'u-faculty', locationId: 'loc-office', categoryId: 'cat-equipment',
    title: 'Broken armchair in the Faculty Office', status: 'Closed', priority: 'Low', personnelId: 'u-p4', createdHoursAgo: 590,
    description: 'One armchair in the shared faculty desk area has a loose backrest. It wobbles when someone leans on it.',
    resolutionNotes: 'Replaced the mounting screws and reinforced the backrest bracket. Chair is stable.',
  },
  {
    n: 5, reporterId: 'u-faculty-2', locationId: 'loc-avr', categoryId: 'cat-facility',
    title: 'Air-conditioning not cooling in the AVR', status: 'Resolved', priority: 'High', personnelId: 'u-personnel', createdHoursAgo: 98,
    description: 'The AVR air-conditioning unit runs but does not cool the room. It was used for a seminar yesterday and the room stayed warm for the whole session.',
    resolutionNotes: 'Cleaned the clogged air filter and refilled the refrigerant line. Room temperature dropped to 23°C after 30 minutes.',
  },
  {
    n: 6, reporterId: 'u-student', locationId: 'loc-wash', categoryId: 'cat-cleanliness',
    title: 'Clogged sink in the 2F restroom', status: 'Resolved', priority: 'Medium', personnelId: 'u-p5', createdHoursAgo: 74,
    description: 'The left sink in the 2nd floor Wing B restroom drains very slowly and leaves standing water.',
    resolutionNotes: 'Removed the blockage from the drain trap and disinfected the sink area.',
    returned: true,
    returnReason: 'The evidence photo did not show the drained sink. Please re-check and submit a clear completion photo.',
  },
  {
    n: 7, reporterId: 'u-faculty', locationId: 'loc-itlab', categoryId: 'cat-equipment',
    title: 'Projector HDMI port damaged', status: 'Resolved', priority: 'Medium', personnelId: 'u-p2', createdHoursAgo: 60,
    description: 'The HDMI port on the ceiling projector in IT Laboratory 305 is loose. The display flickers when the cable moves.',
    resolutionNotes: 'Installed a replacement HDMI input board and tested with two cables. Display is steady.',
  },
  {
    n: 8, reporterId: 'u-student-2', locationId: 'loc-canteen', categoryId: 'cat-equipment',
    title: 'Wobbly table near the canteen counter', status: 'Resolved', priority: 'Low', personnelId: 'u-p4', createdHoursAgo: 48,
    description: 'The long table closest to the canteen counter wobbles badly. Drinks spill when someone leans on it.',
    resolutionNotes: 'Added a stabilising shim to the short leg and tightened the table frame.',
  },
  {
    n: 9, reporterId: 'u-student-3', locationId: 'loc-itlab', categoryId: 'cat-it',
    title: 'No internet in IT Laboratory 305', status: 'In Progress', priority: 'Urgent', personnelId: 'u-p2', createdHoursAgo: 30,
    description: 'None of the laboratory units can reach the internet since this morning. The instructor moved the class to another room.',
    workNote: 'Checked the uplink and found a faulty patch cable in the rack. Replacement scheduled this afternoon.',
  },
  {
    n: 10, reporterId: 'u-faculty', locationId: 'loc-cor', categoryId: 'cat-facility',
    title: 'Water leak near the main corridor ceiling', status: 'In Progress', priority: 'Urgent', personnelId: 'u-personnel', createdHoursAgo: 26,
    description: 'Water is dripping from a ceiling panel near the stairwell. A bucket has been placed below it but the floor stays wet.',
    workNote: 'Shut off the riser valve and opened the ceiling panel. Waiting for the pipe coupling replacement.',
  },
  {
    n: 11, reporterId: 'u-student', locationId: 'loc-gym', categoryId: 'cat-cleanliness',
    title: 'Scattered trash near the gymnasium entrance', status: 'In Progress', priority: 'Low', personnelId: 'u-p5', createdHoursAgo: 22,
    description: 'Trash from an event was left near the gym entrance. Bottles and food wrappers are scattered on the steps.',
    workNote: 'Started clearing the area and requested an extra waste bin for the entrance.',
  },
  {
    n: 12, reporterId: 'u-faculty-2', locationId: 'loc-chapel', categoryId: 'cat-safety',
    title: 'Broken door lock in the chapel storage room', status: 'In Progress', priority: 'Medium', personnelId: 'u-p3', createdHoursAgo: 18,
    description: 'The storage room at the back of the chapel cannot be locked. The latch does not catch and the door swings open.',
    workNote: 'Inspected the latch; the strike plate is misaligned. Repair is ongoing.',
  },
  {
    n: 13, reporterId: 'u-student-2', locationId: 'loc-lab201', categoryId: 'cat-safety',
    title: 'Loose electrical outlet in Computer Laboratory 201', status: 'In Progress', priority: 'High', personnelId: 'u-p3', createdHoursAgo: 14,
    description: 'The wall outlet near the printer is loose and sparks slightly when a plug is inserted. Students are avoiding that corner.',
    workNote: 'Isolated the circuit and removed the old outlet. Installing a new grounded outlet today.',
  },
  {
    n: 14, reporterId: 'u-student-3', locationId: 'loc-avr', categoryId: 'cat-equipment',
    title: 'Faulty microphone in the AVR', status: 'Assigned', priority: 'Medium', personnelId: 'u-p4', createdHoursAgo: 10,
    description: 'The wireless microphone produces static and cuts out during presentations. Fresh batteries did not help.',
  },
  {
    n: 15, reporterId: 'u-faculty', locationId: 'loc-park', categoryId: 'cat-facility',
    title: 'Parking area lights not working', status: 'Assigned', priority: 'High', personnelId: 'u-p3', createdHoursAgo: 8,
    description: 'Three lamp posts in Parking Lot B do not turn on at night. The area is very dark when faculty leave after evening classes.',
  },
  {
    n: 16, reporterId: 'u-faculty-2', locationId: 'loc-office', categoryId: 'cat-it',
    title: 'Slow network switch in the Faculty Office', status: 'Assigned', priority: 'Medium', personnelId: 'u-p2', createdHoursAgo: 6,
    description: 'Wired connections in the faculty office are extremely slow in the afternoon. Restarting the switch fixes it for an hour.',
  },
  {
    n: 17, reporterId: 'u-student', locationId: 'loc-canteen', categoryId: 'cat-safety',
    title: 'Slippery floor near the canteen entrance', status: 'Assigned', priority: 'High', personnelId: 'u-p5', createdHoursAgo: 5,
    description: 'A drink spilled near the entrance and the floor stays slippery. Several students nearly slipped this lunch break.',
  },
  {
    n: 18, reporterId: 'u-student-2', locationId: 'loc-cr102', categoryId: 'cat-facility',
    title: 'Broken window pane in Classroom 102', status: 'Under Review', priority: 'Medium', createdHoursAgo: 4,
    description: 'A corner of the window pane is cracked and the frame does not close fully. Rainwater enters during heavy downpours.',
  },
  {
    n: 19, reporterId: 'u-student-3', locationId: 'loc-canteen', categoryId: 'cat-facility',
    title: 'Canteen exhaust fan is very noisy', status: 'Under Review', priority: 'Low', createdHoursAgo: 3.5,
    description: 'The exhaust fan above the cooking area rattles loudly. The noise makes it hard to talk at the nearby tables.',
  },
  {
    n: 20, reporterId: 'u-student', locationId: 'loc-lib', categoryId: 'cat-equipment',
    title: 'Missing chairs in the library reading area', status: 'Under Review', priority: 'Medium', createdHoursAgo: 3,
    description: 'Only three chairs remain at the long reading table. Students are standing while waiting for a seat.',
  },
  {
    n: 21, reporterId: 'u-faculty-2', locationId: 'loc-office', categoryId: 'cat-facility',
    title: 'Water dispenser is not heating', status: 'Submitted', priority: 'High', createdHoursAgo: 2,
    description: 'The hot water indicator stays off. The dispenser was working yesterday afternoon and now only dispenses cold water.',
  },
  {
    n: 22, reporterId: 'u-student-3', locationId: 'loc-wash', categoryId: 'cat-facility',
    title: 'Restroom door hinge is broken', status: 'Submitted', priority: 'Medium', createdHoursAgo: 1.5,
    description: 'The second cubicle door in the 2F Wing B restroom hangs from a single hinge and cannot close properly.',
  },
  {
    n: 23, reporterId: 'u-student-2', locationId: 'loc-chapel', categoryId: 'cat-cleanliness',
    title: 'Trash bins overflowing near the chapel', status: 'Submitted', priority: 'Low', createdHoursAgo: 1,
    description: 'Both bins beside the chapel entrance are full and trash is piling beside them. There is also a smell in the area.',
  },
  {
    n: 24, reporterId: 'u-faculty', locationId: 'loc-cor', categoryId: 'cat-safety',
    title: 'Unsecured cables across the corridor', status: 'Submitted', priority: 'Urgent', createdHoursAgo: 0.5,
    description: 'A bundle of network cables crosses the corridor floor near Room 105 without a cover. It is a tripping hazard.',
  },
]

const STATUS_LADDER = ['Submitted', 'Under Review', 'Assigned', 'In Progress', 'Resolved', 'Closed']

const stageNotes = {
  Submitted: 'Concern submitted through CAMPUSTA.',
  'Under Review': 'Administrator reviewed the concern and set its priority.',
  Assigned: 'Ticket assigned to a service personnel.',
  'In Progress': 'Service personnel started work on the ticket.',
  Resolved: 'Resolution submitted with completion evidence.',
  Closed: 'Resolution verified by the administrator. Ticket closed.',
}

function isoBetween(start, end, ratio) {
  const t = start + (end - start) * ratio
  return new Date(Math.min(t, end)).toISOString()
}

export function buildSeedState() {
  const users = buildSeedUsers()
  const locations = buildSeedLocations()
  const categories = buildSeedCategories()
  const now = Date.now()

  const tickets = []
  const assignments = []
  const updates = []
  const attachments = []
  const notifications = []

  let updateSeq = 1
  let assignmentSeq = 1
  let attachmentSeq = 1
  let notificationSeq = 1

  RAW_TICKETS.forEach((raw) => {
    const ticketId = `tk-${String(raw.n).padStart(3, '0')}`
    const ticketNumber = `CMP-2026-${String(raw.n).padStart(4, '0')}`
    const createdAt = hoursAgo(raw.createdHoursAgo)
    const start = new Date(createdAt).getTime()
    const reporter = users.find((u) => u.id === raw.reporterId)
    const personnel = raw.personnelId ? users.find((u) => u.id === raw.personnelId) : null


    const ladder = STATUS_LADDER.slice(0, STATUS_LADDER.indexOf(raw.status) + 1)
    const ticketUpdates = []

    const steps = ladder.length
    ladder.forEach((status, index) => {
      if (status === 'Assigned' && !personnel) return
      if (status === 'Resolved' && !raw.resolutionNotes) return
      const actorId = status === 'Submitted'
        ? raw.reporterId
        : ['In Progress', 'Resolved'].includes(status)
          ? raw.personnelId
          : 'u-admin'
      const ratio = (index + 1) / (steps + 1)
      const at = status === 'Submitted' ? createdAt : isoBetween(start, now, ratio)
      ticketUpdates.push({
        id: `upd-${String(updateSeq++).padStart(4, '0')}`,
        ticketId,
        actorId,
        previousStatus: index === 0 ? null : ladder[index - 1],
        newStatus: status,
        notes: status === 'Resolved' ? raw.resolutionNotes : status === 'In Progress' && raw.workNote ? raw.workNote : stageNotes[status],
        createdAt: at,
      })

      if (status === 'Resolved') {
        attachments.push({
          id: `att-${String(attachmentSeq++).padStart(4, '0')}`,
          ticketId,
          updateId: `upd-${String(updateSeq - 1).padStart(4, '0')}`,
          name: `${ticketNumber}-completion.svg`,
          type: 'image/svg+xml',
          previewUrl: evidenceSvg(`${ticketNumber} completion evidence`),
          kind: 'resolution',
          createdAt: at,
        })
      }
    })

    // Demo ticket with a returned resolution: insert return + second resolution before closure.
    if (raw.returned) {
      const resolvedUpdate = ticketUpdates.find((u) => u.newStatus === 'Resolved')
      const extra = [
        { status: 'In Progress', actorId: 'u-admin', notes: `Returned for additional work: ${raw.returnReason}` },
        { status: 'Resolved', actorId: raw.personnelId, notes: 'Re-checked the drain and photographed the fully drained sink as requested.' },
      ]
      extra.forEach((item, i) => {
        const at = isoBetween(start, now, 0.86 + i * 0.05)
        ticketUpdates.push({
          id: `upd-${String(updateSeq++).padStart(4, '0')}`,
          ticketId,
          actorId: item.actorId,
          previousStatus: 'Resolved',
          newStatus: item.status,
          notes: item.notes,
          createdAt: at,
        })
        if (item.status === 'Resolved') {
          attachments.push({
            id: `att-${String(attachmentSeq++).padStart(4, '0')}`,
            ticketId,
            updateId: `upd-${String(updateSeq - 1).padStart(4, '0')}`,
            name: `${ticketNumber}-completion-v2.svg`,
            type: 'image/svg+xml',
            previewUrl: evidenceSvg(`${ticketNumber} verified drain`),
            kind: 'resolution',
            createdAt: at,
          })
        }
      })
      if (resolvedUpdate) resolvedUpdate.notes = 'First resolution submitted. Awaiting admin verification.'
    }

    ticketUpdates.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))

    const assignedUpdate = ticketUpdates.find((u) => u.newStatus === 'Assigned')
    if (personnel && assignedUpdate) {
      assignments.push({
        id: `asg-${String(assignmentSeq++).padStart(4, '0')}`,
        ticketId,
        personnelId: personnel.id,
        assignedBy: 'u-admin',
        assignedAt: assignedUpdate.createdAt,
        active: raw.status !== 'Closed',
      })
    }

    const existingAttachmentIds = new Set(attachments.map((a) => a.id))
    if (!existingAttachmentIds.has(`att-${String(attachmentSeq).padStart(4, '0')}`)) {
      // no-op: keeps sequence logic explicit for readers
    }

    const lastUpdate = ticketUpdates[ticketUpdates.length - 1]
    const resolvedAt = ticketUpdates.find((u) => u.newStatus === 'Resolved')?.createdAt ?? null
    const closedAt = ticketUpdates.find((u) => u.newStatus === 'Closed')?.createdAt ?? null

    tickets.push({
      id: ticketId,
      ticketNumber,
      reporterId: raw.reporterId,
      locationId: raw.locationId,
      categoryId: raw.categoryId,
      title: raw.title,
      description: raw.description,
      priority: raw.priority,
      status: raw.status,
      createdAt,
      updatedAt: lastUpdate ? lastUpdate.createdAt : createdAt,
      resolvedAt,
      closedAt,
      isDemo: true,
    })

    ticketUpdates.forEach((u) => updates.push(u))

    // Notifications per meaningful transition
    const notify = (recipientId, title, message, at, read) => {
      if (!recipientId) return
      notifications.push({
        id: `nt-${String(notificationSeq++).padStart(4, '0')}`,
        recipientId,
        ticketId,
        title,
        message,
        read,
        createdAt: at,
      })
    }

    notify(
      raw.reporterId,
      'Report received',
      `${ticketNumber} was received and queued for review.`,
      createdAt,
      true,
    )

    if (personnel) {
      notify(personnel.id, 'New task assigned', `${ticketNumber} — ${raw.title}`, assignedUpdate?.createdAt ?? createdAt, raw.status !== 'Assigned')
    }
    if (raw.status === 'Submitted') {
      notify('u-admin', 'New concern submitted', `${ticketNumber} — ${raw.title} (${raw.priority} priority)`, createdAt, false)
    }
    if (raw.resolutionNotes) {
      notify('u-admin', 'Resolution awaiting verification', `${ticketNumber} — ${reporter?.name ?? 'Reporter'} reported this as resolved.`, resolvedAt ?? createdAt, raw.status === 'Closed')
      notify(raw.reporterId, 'Resolution submitted', `${ticketNumber} is resolved and waiting for administrator verification.`, resolvedAt ?? createdAt, raw.status === 'Closed')
    }
    if (raw.status === 'Closed') {
      notify(raw.reporterId, 'Ticket closed', `${ticketNumber} was verified and closed. Thank you for reporting.`, closedAt ?? createdAt, true)
    }
  })

  return {
    version: 1,
    seededAt: new Date().toISOString(),
    counter: { ticket: RAW_TICKETS.length },
    users,
    locations,
    categories,
    tickets,
    assignments,
    updates,
    attachments,
    notifications,
    settings: { notificationsEnabled: true, reducedMotion: false },
  }
}

export const DEMO_TICKET_COUNT = RAW_TICKETS.length
