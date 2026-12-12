import { describe, expect, it } from 'vitest'
import { buildScanUrl, resolveLocationInput } from '../src/features/qr/qr'

const locations = [
  {
    id: 'loc-lab201',
    code: 'USPF-LAB-201',
    building: 'Main Building',
    floor: '2nd Floor',
    room: 'Room 201',
    facilityName: 'Computer Laboratory 201',
    active: true,
  },
  {
    id: 'loc-office',
    code: 'USPF-OFF-02',
    building: 'Main Building',
    floor: '2nd Floor',
    room: 'Room 208',
    facilityName: 'Faculty Office',
    active: false,
  },
  {
    id: 'loc-unflagged',
    code: 'USPF-NEW-01',
    building: 'Main Building',
    floor: '1st Floor',
    room: 'Room 101',
    facilityName: 'Unflagged Room',
  },
]
const origin = 'https://campusta.example'

/** Small in-memory starting point so the workflow can be tested without demo data. */
const emptyState = () => ({
  version: 1,
  counter: { ticket: 0 },
  users: [
    { id: 'u-student', name: 'Test Student', role: 'student', courseOrDepartment: 'BS IT', yearLevel: '3rd Year', avatar: 'TS' },
    { id: 'u-admin', name: 'Test Admin', role: 'admin', courseOrDepartment: 'Administration', yearLevel: '—', avatar: 'TA' },
    { id: 'u-personnel', name: 'Test Personnel', role: 'personnel', courseOrDepartment: 'Facilities', yearLevel: '—', avatar: 'TP' },
    { id: 'u-p2', name: 'Other Personnel', role: 'personnel', courseOrDepartment: 'Facilities', yearLevel: '—', avatar: 'OP' },
  ],
  locations,
  categories: [
    { id: 'cat-it', name: 'IT & Connectivity', description: 'Network and computer concerns.', responsibleDepartment: 'IT Services', active: true },
  ],
  tickets: [],
  assignments: [],
  updates: [],
  attachments: [],
  notifications: [],
  settings: { notificationsEnabled: true, reducedMotion: false },
})

describe('location QR', () => {
  it.each([
    [buildScanUrl('USPF-LAB-201', origin), 'ok'],
    ['uspf-lab-201', 'ok'],
    ['https://elsewhere.example/app/report?location=USPF-LAB-201', 'external'],
    [origin + '/other?location=USPF-LAB-201', 'invalid'],
    ['USPF-OFF-02', 'inactive'],
    ['USPF-NEW-01', 'inactive'],
    ['missing', 'unknown'],
    ['', 'empty'],
  ])('%s → %s', (value, status) =>
    expect(resolveLocationInput(value, { origin, locations }).status).toBe(status),
  )
})

it('persists the full reviewed, assigned, returned and verified repair with ownership and evidence checks', async () => {
  const { createWorkflow } = await import('../src/services/ticketWorkflow.js')
  const r = createWorkflow(emptyState())
  const { id } = await r.submitReport({
    reporterId: 'u-student',
    locationId: locations[0].id,
    categoryId: 'cat-it',
    title: 'Projector not responding',
    description: 'The classroom projector does not turn on.',
  })
  const admin = { actorId: 'u-admin' }
  const staff = { actorId: 'u-personnel' }
  await r.reviewTicket(id, { ...admin, priority: 'High' })
  await r.assignTicket(id, { ...admin, personnelId: staff.actorId })
  await expect(r.returnForWork(id, { ...admin, reason: 'Something missing' })).rejects.toThrow()
  await expect(r.startWork(id, { actorId: 'u-p2' })).rejects.toThrow()
  await r.startWork(id, staff)
  await r.addWorkNote(id, { ...staff, notes: 'Checking power supply.' })
  const resolution = {
    ...staff,
    notes: 'Power supply replaced and image confirmed.',
    attachment: { name: 'proof.png', type: 'image/png', previewUrl: 'data:image/png;base64,iVBORw0KGgo=' },
  }
  await expect(r.submitResolution(id, { ...resolution, attachment: null })).rejects.toThrow()
  await r.submitResolution(id, resolution)
  await expect(r.startWork(id, staff)).rejects.toThrow()
  await expect(r.closeTicket(id, staff)).rejects.toThrow()
  await expect(r.returnForWork(id, { ...admin, reason: '' })).rejects.toThrow()
  await r.returnForWork(id, { ...admin, reason: 'Please verify with a second laptop.' })
  await r.submitResolution(id, resolution)
  await r.closeTicket(id, admin)
  const saved = r.getState()
  expect(saved.tickets.find((t) => t.id === id).status).toBe('Closed')
  expect(saved.updates.filter((u) => u.ticketId === id).length).toBe(9)
  expect(
    saved.notifications.some(
      (n) => n.ticketId === id && n.recipientId === 'u-student' && n.title === 'Ticket closed',
    ),
  ).toBe(true)
})

it('enforces a 5 MB upload limit and formats MB sizes', async () => {
  const { MAX_UPLOAD_MB, MAX_UPLOAD_BYTES, formatFileSize, readImageFile } = await import(
    '../src/lib/format.js'
  )
  expect(MAX_UPLOAD_MB).toBe(5)
  expect(MAX_UPLOAD_BYTES).toBe(5 * 1024 * 1024)
  expect(formatFileSize(512)).toBe('512 B')
  expect(formatFileSize(256 * 1024)).toBe('256 KB')
  expect(formatFileSize(2.5 * 1024 * 1024)).toBe('2.5 MB')
  await expect(
    readImageFile({ name: 'big.png', type: 'image/png', size: MAX_UPLOAD_BYTES + 1 }),
  ).rejects.toThrow('Images must be 5 MB or smaller.')
})

it('restricts WebRTC calls to admin <-> personnel and formats call duration', async () => {
  const { canCallRole, getCallContacts, formatCallDuration } = await import(
    '../src/features/calls/callRules.js'
  )
  expect(canCallRole('admin', 'personnel')).toBe(true)
  expect(canCallRole('personnel', 'admin')).toBe(true)
  expect(canCallRole('admin', 'student')).toBe(false)
  expect(canCallRole('personnel', 'faculty')).toBe(false)
  expect(canCallRole('student', 'admin')).toBe(false)

  const users = [
    { id: 'u-admin', role: 'admin', name: 'Admin' },
    { id: 'u-p1', role: 'personnel', name: 'Staff 1' },
    { id: 'u-s1', role: 'student', name: 'Student 1' },
  ]
  expect(getCallContacts(users, users[0]).map((u) => u.id)).toEqual(['u-p1'])
  expect(getCallContacts(users, users[1]).map((u) => u.id)).toEqual(['u-admin'])
  expect(getCallContacts(users, users[2])).toEqual([])

  expect(formatCallDuration(0)).toBe('00:00')
  expect(formatCallDuration(65)).toBe('01:05')
})
