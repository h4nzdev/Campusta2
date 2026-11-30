import { priorityClass, statusClass } from '../../services/workflow'

export function StatusBadge({ status }) {
  return <span className={statusClass(status)}>{status}</span>
}

export function PriorityBadge({ priority }) {
  return <span className={priorityClass(priority)}>{priority}</span>
}

export function SoftBadge({ children, tone = 'soft' }) {
  return <span className={`badge badge-${tone} badge-no-dot`}>{children}</span>
}

export function RoleBadge({ role }) {
  const labels = {
    student: 'Student',
    faculty: 'Faculty',
    personnel: 'Personnel',
    admin: 'Administrator',
  }
  return <span className="badge badge-role badge-no-dot">{labels[role] ?? role}</span>
}
