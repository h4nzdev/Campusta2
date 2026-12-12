import {
  Bell,
  ClipboardList,
  FolderTree,
  History,
  LayoutDashboard,
  MapPin,
  Phone,
  PlusCircle,
  ScanLine,
  Settings,
  Ticket,
  Users,
  Wrench,
} from 'lucide-react'

const notifications = (base) => ({
  to: `${base}/notifications`,
  label: 'Notifications',
  icon: Bell,
  badge: true,
})
const settings = (base) => ({ to: `${base}/settings`, label: 'Settings', icon: Settings })

const REPORTER_NAV = [
  { section: 'Report' },
  { to: '/app', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/app/scan', label: 'Scan QR', icon: ScanLine },
  { to: '/app/report', label: 'Report a concern', icon: PlusCircle },
  { to: '/app/reports', label: 'My reports', icon: ClipboardList },
  { section: 'Account' },
  notifications('/app'),
  settings('/app'),
]

const PERSONNEL_NAV = [
  { section: 'Work' },
  { to: '/personnel', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/personnel/tasks', label: 'My tasks', icon: Wrench },
  { to: '/personnel/calls', label: 'Calls', icon: Phone },
  { section: 'Account' },
  notifications('/personnel'),
  settings('/personnel'),
]

const ADMIN_NAV = [
  { section: 'Operations' },
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/tickets', label: 'All tickets', icon: Ticket },
  { to: '/admin/calls', label: 'Calls', icon: Phone },
  { to: '/admin/reports', label: 'History & export', icon: History },
  { section: 'Manage' },
  { to: '/admin/locations', label: 'Locations & QR', icon: MapPin },
  { to: '/admin/categories', label: 'Categories', icon: FolderTree },
  { to: '/admin/personnel', label: 'Personnel', icon: Wrench },
  { to: '/admin/users', label: 'Demo users', icon: Users },
  { section: 'Account' },
  notifications('/admin'),
  settings('/admin'),
]

export function navForRole(role) {
  if (role === 'admin') return ADMIN_NAV
  if (role === 'personnel') return PERSONNEL_NAV
  return REPORTER_NAV
}

export function bottomNavForRole(role) {
  if (role === 'admin') {
    return [
      { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
      { to: '/admin/tickets', label: 'Tickets', icon: Ticket },
      { to: '/admin/locations', label: 'Locations', icon: MapPin },
      { to: '/admin/reports', label: 'History', icon: History },
    ]
  }
  if (role === 'personnel') {
    return [
      { to: '/personnel', label: 'Overview', icon: LayoutDashboard, end: true },
      { to: '/personnel/tasks', label: 'Tasks', icon: Wrench },
      { to: '/personnel/notifications', label: 'Alerts', icon: Bell, badge: true },
      { to: '/personnel/settings', label: 'Settings', icon: Settings },
    ]
  }
  return [
    { to: '/app', label: 'Home', icon: LayoutDashboard, end: true },
    { to: '/app/scan', label: 'Scan', icon: ScanLine },
    { to: '/app/report', label: 'Report', icon: PlusCircle },
    { to: '/app/reports', label: 'Reports', icon: ClipboardList },
  ]
}
