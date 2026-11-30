/** Ticket workflow rules shared by the mock repository, UI guards and tests. */

export const STATUS = {
  SUBMITTED: 'Submitted',
  UNDER_REVIEW: 'Under Review',
  ASSIGNED: 'Assigned',
  IN_PROGRESS: 'In Progress',
  RESOLVED: 'Resolved',
  CLOSED: 'Closed',
}

export const STATUS_ORDER = [
  STATUS.SUBMITTED,
  STATUS.UNDER_REVIEW,
  STATUS.ASSIGNED,
  STATUS.IN_PROGRESS,
  STATUS.RESOLVED,
  STATUS.CLOSED,
]

export const PRIORITIES = ['Low', 'Medium', 'High', 'Urgent']

export const PRIORITY_WEIGHT = { Low: 1, Medium: 2, High: 3, Urgent: 4 }

const ALLOWED_TRANSITIONS = {
  [STATUS.SUBMITTED]: [STATUS.UNDER_REVIEW, STATUS.ASSIGNED],
  [STATUS.UNDER_REVIEW]: [STATUS.ASSIGNED],
  [STATUS.ASSIGNED]: [STATUS.IN_PROGRESS],
  [STATUS.IN_PROGRESS]: [STATUS.RESOLVED],
  [STATUS.RESOLVED]: [STATUS.CLOSED, STATUS.IN_PROGRESS],
  [STATUS.CLOSED]: [],
}

export function canTransition(from, to) {
  return Boolean(ALLOWED_TRANSITIONS[from]?.includes(to))
}

export function allowedTransitions(from) {
  return ALLOWED_TRANSITIONS[from] ?? []
}

/** Actions a role may perform on a ticket in its current state (UI + repo guard). */
export const ACTIONS = {
  startReview: 'startReview',
  assign: 'assign',
  startWork: 'startWork',
  addNote: 'addNote',
  submitResolution: 'submitResolution',
  returnForWork: 'returnForWork',
  close: 'close',
}

const ACTION_ROLES = {
  [ACTIONS.startReview]: ['admin'],
  [ACTIONS.assign]: ['admin'],
  [ACTIONS.startWork]: ['personnel'],
  [ACTIONS.addNote]: ['personnel'],
  [ACTIONS.submitResolution]: ['personnel'],
  [ACTIONS.returnForWork]: ['admin'],
  [ACTIONS.close]: ['admin'],
}

export function canPerform(action, role) {
  return (ACTION_ROLES[action] ?? []).includes(role)
}

/**
 * Validates a resolution payload for this demo:
 * notes are required and a completion photo is mandatory.
 */
export function validateResolution({ notes, attachment }) {
  const errors = {}
  if (!notes || notes.trim().length < 15) {
    errors.notes = 'Describe the work completed in at least 15 characters.'
  }
  if (!attachment) {
    errors.attachment = 'Attach one completion photo for verification.'
  }
  return { valid: Object.keys(errors).length === 0, errors }
}

const toSlug = (value) => value.toLowerCase().replace(/\s+/g, '-')

/** Tailwind-free class helper for semantic badges. */
export const statusClass = (status) => `badge badge-status-${toSlug(status)}`
export const priorityClass = (priority) => `badge badge-priority-${toSlug(priority)}`
