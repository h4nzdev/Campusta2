import {
  ACTIONS,
  STATUS,
  canPerform,
  canTransition,
  validateResolution,
} from './workflow.js'

export function createWorkflow(state) {
  function commit(mutator) { return mutator(state) }
const nowIso = () => new Date().toISOString()
const uid = (prefix) => `${prefix}-${Math.random().toString(36).slice(2, 9)}`
const pad4 = (n) => String(n).padStart(4, '0')

function currentUser(actorId) {
  const user = state.users.find((u) => u.id === actorId)
  if (!user) throw new Error('Demo account not found. Please choose a demo role again.')
  return user
}

function requireRole(actorId, action) {
  const user = currentUser(actorId)
  if (!canPerform(action, user.role)) {
    throw new Error('Your demo role is not allowed to perform this action.')
  }
  return user
}

function findTicket(ticketId) {
  const ticket = state.tickets.find((t) => t.id === ticketId)
  if (!ticket) throw new Error('Ticket not found. It may have been removed by a demo reset.')
  return ticket
}

function activeAssignment(ticketId) {
  return state.assignments.find((a) => a.ticketId === ticketId && a.active)
}

function pushUpdate(draft, { ticketId, actorId, previousStatus, newStatus, notes, at }) {
  const update = {
    id: uid('upd'),
    ticketId,
    actorId,
    previousStatus,
    newStatus,
    notes: notes ?? '',
    createdAt: at ?? nowIso(),
  }
  draft.updates.push(update)
  return update
}

function pushNotification(draft, { recipientId, ticketId, title, message }) {
  if (!draft.settings.notificationsEnabled) return
  draft.notifications.unshift({
    id: uid('nt'),
    recipientId,
    ticketId,
    title,
    message,
    read: false,
    createdAt: nowIso(),
  })
}

function touchTicket(ticket, status) {
  ticket.status = status
  ticket.updatedAt = nowIso()
}

return { getState: () => state,
  async updateSettings(patch) {
    return commit((draft) => {
      draft.settings = { ...draft.settings, ...patch }
      return draft.settings
    })
  },
  // ---------- Reporter ----------
  async submitReport({ reporterId, locationId, categoryId, title, description, attachment }) {
    const reporter = currentUser(reporterId)
    if (reporter.role !== 'student' && reporter.role !== 'faculty') {
      throw new Error('Only student and faculty demo accounts can submit reports.')
    }
    if (!title || title.trim().length < 8) throw new Error('Add a title with at least 8 characters.')
    if (!description || description.trim().length < 20) {
      throw new Error('Add a description with at least 20 characters.')
    }
    const location = state.locations.find((l) => l.id === locationId)
    if (!location) throw new Error('Choose a valid campus location.')
    if (!location.active) throw new Error('This location is inactive and cannot receive new reports.')
    const category = state.categories.find((c) => c.id === categoryId)
    if (!category || !category.active) throw new Error('Choose an active issue category.')

    return commit((draft) => {
      draft.counter.ticket += 1
      const at = nowIso()
      const ticket = {
        id: uid('tk'),
        ticketNumber: `CMP-2026-${pad4(draft.counter.ticket)}`,
        reporterId,
        locationId,
        categoryId,
        title: title.trim(),
        description: description.trim(),
        priority: 'Medium',
        status: STATUS.SUBMITTED,
        createdAt: at,
        updatedAt: at,
        resolvedAt: null,
        closedAt: null,
        isDemo: true,
      }
      draft.tickets.push(ticket)
      const update = pushUpdate(draft, {
        ticketId: ticket.id,
        actorId: reporterId,
        previousStatus: null,
        newStatus: STATUS.SUBMITTED,
        notes: 'Concern submitted through CAMPUSTA.',
        at,
      })
      if (attachment) {
        draft.attachments.push({
          id: uid('att'),
          ticketId: ticket.id,
          updateId: update.id,
          name: attachment.name,
          type: attachment.type,
          previewUrl: attachment.previewUrl,
          kind: 'report',
          createdAt: at,
        })
      }
      pushNotification(draft, {
        recipientId: 'u-admin',
        ticketId: ticket.id,
        title: 'New concern submitted',
        message: `${ticket.ticketNumber} — ${ticket.title}`,
      })
      pushNotification(draft, {
        recipientId: reporterId,
        ticketId: ticket.id,
        title: 'Report received',
        message: `${ticket.ticketNumber} was received and queued for review.`,
      })
      return ticket
    })
  },

  // ---------- Administrator ----------
  async reviewTicket(ticketId, { actorId, priority, notes }) {
    requireRole(actorId, ACTIONS.startReview)
    const ticket = findTicket(ticketId)
    if (!canTransition(ticket.status, STATUS.UNDER_REVIEW)) {
      throw new Error('This ticket is no longer waiting for review.')
    }
    return commit((draft) => {
      const target = draft.tickets.find((t) => t.id === ticketId)
      const previous = target.status
      touchTicket(target, STATUS.UNDER_REVIEW)
      if (priority) target.priority = priority
      pushUpdate(draft, {
        ticketId,
        actorId,
        previousStatus: previous,
        newStatus: STATUS.UNDER_REVIEW,
        notes: notes?.trim() || `Concern reviewed. Priority set to ${target.priority}.`,
      })
      pushNotification(draft, {
        recipientId: target.reporterId,
        ticketId,
        title: 'Concern under review',
        message: `${target.ticketNumber} is now being reviewed by the admin team.`,
      })
      return target
    })
  },

  async assignTicket(ticketId, { actorId, personnelId, notes }) {
    requireRole(actorId, ACTIONS.assign)
    const ticket = findTicket(ticketId)
    if (![STATUS.SUBMITTED, STATUS.UNDER_REVIEW, STATUS.ASSIGNED].includes(ticket.status)) {
      throw new Error('Only submitted, under-review or assigned tickets can be assigned.')
    }
    const personnel = currentUser(personnelId)
    if (personnel.role !== 'personnel') throw new Error('Choose a service personnel account.')

    return commit((draft) => {
      const target = draft.tickets.find((t) => t.id === ticketId)
      if (target.status === STATUS.SUBMITTED) {
        const from = target.status
        touchTicket(target, STATUS.UNDER_REVIEW)
        pushUpdate(draft, {
          ticketId,
          actorId,
          previousStatus: from,
          newStatus: STATUS.UNDER_REVIEW,
          notes: 'Concern reviewed as part of assignment.',
        })
      }
      draft.assignments
        .filter((a) => a.ticketId === ticketId && a.active)
        .forEach((a) => {
          a.active = false
        })
      draft.assignments.push({
        id: uid('asg'),
        ticketId,
        personnelId,
        assignedBy: actorId,
        assignedAt: nowIso(),
        active: true,
      })
      const from = target.status
      touchTicket(target, STATUS.ASSIGNED)
      pushUpdate(draft, {
        ticketId,
        actorId,
        previousStatus: from,
        newStatus: STATUS.ASSIGNED,
        notes: notes?.trim() || `Assigned to ${personnel.name}.`,
      })
      pushNotification(draft, {
        recipientId: personnelId,
        ticketId,
        title: 'New task assigned',
        message: `${target.ticketNumber} — ${target.title}`,
      })
      pushNotification(draft, {
        recipientId: target.reporterId,
        ticketId,
        title: 'Ticket assigned',
        message: `${target.ticketNumber} was assigned to ${personnel.name}.`,
      })
      return target
    })
  },

  async returnForWork(ticketId, { actorId, reason }) {
    requireRole(actorId, ACTIONS.returnForWork)
    const ticket = findTicket(ticketId)
    if (ticket.status !== STATUS.RESOLVED) {
      throw new Error('Only resolved tickets can be returned for additional work.')
    }
    if (!reason || reason.trim().length < 10) {
      throw new Error('Add a return reason with at least 10 characters.')
    }
    return commit((draft) => {
      const target = draft.tickets.find((t) => t.id === ticketId)
      touchTicket(target, STATUS.IN_PROGRESS)
      target.resolvedAt = null
      pushUpdate(draft, {
        ticketId,
        actorId,
        previousStatus: STATUS.RESOLVED,
        newStatus: STATUS.IN_PROGRESS,
        notes: `Returned for additional work: ${reason.trim()}`,
      })
      const assignment = draft.assignments.find((a) => a.ticketId === ticketId && a.active)
      if (assignment) {
        pushNotification(draft, {
          recipientId: assignment.personnelId,
          ticketId,
          title: 'Resolution returned',
          message: `${target.ticketNumber} needs additional work: ${reason.trim()}`,
        })
      }
      pushNotification(draft, {
        recipientId: target.reporterId,
        ticketId,
        title: 'More work needed',
        message: `${target.ticketNumber} was returned for additional work.`,
      })
      return target
    })
  },

  async closeTicket(ticketId, { actorId }) {
    requireRole(actorId, ACTIONS.close)
    const ticket = findTicket(ticketId)
    if (!canTransition(ticket.status, STATUS.CLOSED)) {
      throw new Error('Only resolved tickets can be verified and closed.')
    }
    const resolution = state.attachments.find((a) => a.ticketId === ticketId && a.kind === 'resolution')
    if (!resolution) throw new Error('A completion photo is required before this ticket can be closed.')

    return commit((draft) => {
      const target = draft.tickets.find((t) => t.id === ticketId)
      touchTicket(target, STATUS.CLOSED)
      target.closedAt = nowIso()
      pushUpdate(draft, {
        ticketId,
        actorId,
        previousStatus: STATUS.RESOLVED,
        newStatus: STATUS.CLOSED,
        notes: 'Resolution verified. Ticket closed.',
      })
      draft.assignments
        .filter((a) => a.ticketId === ticketId && a.active)
        .forEach((a) => {
          a.active = false
        })
      const assignment = state.assignments.find((a) => a.ticketId === ticketId && a.active)
      if (assignment) {
        pushNotification(draft, {
          recipientId: assignment.personnelId,
          ticketId,
          title: 'Task closed',
          message: `${target.ticketNumber} was verified and closed.`,
        })
      }
      pushNotification(draft, {
        recipientId: target.reporterId,
        ticketId,
        title: 'Ticket closed',
        message: `${target.ticketNumber} was verified and closed. Thank you for reporting.`,
      })
      return target
    })
  },

  async updatePriority(ticketId, { actorId, priority }) {
    requireRole(actorId, ACTIONS.startReview)
    const ticket = findTicket(ticketId)
    if (ticket.status === STATUS.CLOSED) throw new Error('Closed tickets cannot be reprioritised.')
    return commit((draft) => {
      const target = draft.tickets.find((t) => t.id === ticketId)
      target.priority = priority
      target.updatedAt = nowIso()
      pushUpdate(draft, {
        ticketId,
        actorId,
        previousStatus: target.status,
        newStatus: target.status,
        notes: `Priority changed to ${priority}.`,
      })
      return target
    })
  },

  // ---------- Personnel ----------
  async startWork(ticketId, { actorId }) {
    requireRole(actorId, ACTIONS.startWork)
    const ticket = findTicket(ticketId)
    if (ticket.status !== STATUS.ASSIGNED) {
      throw new Error('This task cannot be started in its current state.')
    }
    const assignment = activeAssignment(ticketId)
    if (!assignment || assignment.personnelId !== actorId) {
      throw new Error('You are not the active assignee for this task.')
    }
    return commit((draft) => {
      const target = draft.tickets.find((t) => t.id === ticketId)
      touchTicket(target, STATUS.IN_PROGRESS)
      pushUpdate(draft, {
        ticketId,
        actorId,
        previousStatus: STATUS.ASSIGNED,
        newStatus: STATUS.IN_PROGRESS,
        notes: 'Work started by service personnel.',
      })
      pushNotification(draft, {
        recipientId: target.reporterId,
        ticketId,
        title: 'Work started',
        message: `Service personnel started work on ${target.ticketNumber}.`,
      })
      return target
    })
  },

  async addWorkNote(ticketId, { actorId, notes }) {
    requireRole(actorId, ACTIONS.addNote)
    if (findTicket(ticketId).status !== STATUS.IN_PROGRESS) throw new Error('Start work before recording a note.')
    if (!notes || notes.trim().length < 5) throw new Error('Write a short work note first.')
    const assignment = activeAssignment(ticketId)
    if (!assignment || assignment.personnelId !== actorId) {
      throw new Error('You are not the active assignee for this task.')
    }
    return commit((draft) => {
      const target = draft.tickets.find((t) => t.id === ticketId)
      target.updatedAt = nowIso()
      pushUpdate(draft, {
        ticketId,
        actorId,
        previousStatus: target.status,
        newStatus: target.status,
        notes: notes.trim(),
      })
      pushNotification(draft, {
        recipientId: target.reporterId,
        ticketId,
        title: 'Work update',
        message: `New work note on ${target.ticketNumber}.`,
      })
      return target
    })
  },

  async submitResolution(ticketId, { actorId, notes, attachment }) {
    requireRole(actorId, ACTIONS.submitResolution)
    const ticket = findTicket(ticketId)
    if (!canTransition(ticket.status, STATUS.RESOLVED)) {
      throw new Error('Only in-progress tasks can be submitted for resolution.')
    }
    const assignment = activeAssignment(ticketId)
    if (!assignment || assignment.personnelId !== actorId) {
      throw new Error('You are not the active assignee for this task.')
    }
    const { valid, errors } = validateResolution({ notes, attachment })
    if (!valid) {
      const error = new Error('Resolution is incomplete.')
      error.fieldErrors = errors
      throw error
    }
    return commit((draft) => {
      const target = draft.tickets.find((t) => t.id === ticketId)
      const at = nowIso()
      touchTicket(target, STATUS.RESOLVED)
      target.resolvedAt = at
      const update = pushUpdate(draft, {
        ticketId,
        actorId,
        previousStatus: STATUS.IN_PROGRESS,
        newStatus: STATUS.RESOLVED,
        notes: notes.trim(),
        at,
      })
      draft.attachments.push({
        id: uid('att'),
        ticketId,
        updateId: update.id,
        name: attachment.name,
        type: attachment.type,
        previewUrl: attachment.previewUrl,
        kind: 'resolution',
        createdAt: at,
      })
      pushNotification(draft, {
        recipientId: 'u-admin',
        ticketId,
        title: 'Resolution awaiting verification',
        message: `${target.ticketNumber} was submitted as resolved.`,
      })
      pushNotification(draft, {
        recipientId: target.reporterId,
        ticketId,
        title: 'Resolution submitted',
        message: `${target.ticketNumber} is resolved and waiting for verification.`,
      })
      return target
    })
  },

  // ---------- Locations ----------
  async saveLocation({ id, code, building, floor, room, facilityName, active = true }) {
    const cleanedCode = String(code ?? '').trim().toUpperCase()
    if (!/^[A-Z0-9][A-Z0-9-]{2,32}$/.test(cleanedCode)) {
      throw new Error('Use a code like USPF-LAB-201 (letters, numbers and dashes only).')
    }
    if (!building?.trim() || !floor?.trim() || !room?.trim() || !facilityName?.trim()) {
      throw new Error('Building, floor, room and facility name are all required.')
    }
    const existing = state.locations.find(l => l.id === id)
    if (existing && existing.code !== cleanedCode) throw new Error('Printed location codes cannot change.')
    if (existing?.active && !active && state.tickets.some(t => t.locationId === id && t.status !== STATUS.CLOSED)) throw new Error('Close open tickets before deactivating this location.')
    const duplicate = state.locations.find(
      (l) => l.code.toUpperCase() === cleanedCode && l.id !== id,
    )
    if (duplicate) throw new Error('That location code is already in use.')
    return commit((draft) => {
      if (id) {
        const target = draft.locations.find((l) => l.id === id)
        if (!target) throw new Error('Location not found.')
        Object.assign(target, {
          code: cleanedCode,
          building: building.trim(),
          floor: floor.trim(),
          room: room.trim(),
          facilityName: facilityName.trim(),
          active,
        })
        return target
      }
      const location = {
        id: uid('loc'),
        code: cleanedCode,
        building: building.trim(),
        floor: floor.trim(),
        room: room.trim(),
        facilityName: facilityName.trim(),
        active,
      }
      draft.locations.push(location)
      return location
    })
  },

  async setLocationActive(id, active) {
    return commit((draft) => {
      const target = draft.locations.find((l) => l.id === id)
      if (!target) throw new Error('Location not found.')
      if (!active) {
        const openTickets = draft.tickets.filter(
          (t) => t.locationId === id && t.status !== STATUS.CLOSED,
        )
        if (openTickets.length) {
          throw new Error(
            `This location still has ${openTickets.length} open ticket(s). Close them before deactivating.`,
          )
        }
      }
      target.active = active
      return target
    })
  },

  async deleteLocation(id) {
    const target = state.locations.find((l) => l.id === id)
    if (!target) throw new Error('Location not found.')
    const references = state.tickets.filter((t) => t.locationId === id).length
    if (references) {
      throw new Error(
        `${references} ticket(s) still reference this location, so it cannot be deleted. Deactivate it instead.`,
      )
    }
    return commit((draft) => {
      draft.locations = draft.locations.filter((l) => l.id !== id)
      return { id }
    })
  },

  // ---------- Categories ----------
  async saveCategory({ id, name, description, responsibleDepartment, active = true }) {
    if (!name?.trim() || !description?.trim() || !responsibleDepartment?.trim()) {
      throw new Error('Name, description and responsible department are required.')
    }
    const duplicate = state.categories.find(
      (c) => c.name.toLowerCase() === name.trim().toLowerCase() && c.id !== id,
    )
    if (duplicate) throw new Error('A category with that name already exists.')
    return commit((draft) => {
      if (id) {
        const target = draft.categories.find((c) => c.id === id)
        if (!target) throw new Error('Category not found.')
        Object.assign(target, {
          name: name.trim(),
          description: description.trim(),
          responsibleDepartment: responsibleDepartment.trim(),
          active,
        })
        return target
      }
      const category = {
        id: uid('cat'),
        name: name.trim(),
        description: description.trim(),
        responsibleDepartment: responsibleDepartment.trim(),
        active,
      }
      draft.categories.push(category)
      return category
    })
  },

  async setCategoryActive(id, active) {
    return commit((draft) => {
      const target = draft.categories.find((c) => c.id === id)
      if (!target) throw new Error('Category not found.')
      target.active = active
      return target
    })
  },

  // ---------- Personnel ----------
  async savePersonnel({ id, name, email, department, contact }) {
    if (!name?.trim() || !email?.trim() || !department?.trim()) {
      throw new Error('Name, email and department are required.')
    }
    return commit((draft) => {
      if (id) {
        const target = draft.users.find((u) => u.id === id)
        if (!target) throw new Error('Personnel record not found.')
        Object.assign(target, {
          name: name.trim(),
          email: email.trim(),
          courseOrDepartment: department.trim(),
          contact: contact?.trim() ?? target.contact,
          avatar: name
            .trim()
            .split(' ')
            .map((part) => part[0])
            .slice(0, 2)
            .join('')
            .toUpperCase(),
        })
        return target
      }
      const person = {
        id: uid('usr'),
        name: name.trim(),
        schoolOrEmployeeId: `EMP-${Math.floor(3000 + Math.random() * 6000)}`,
        email: email.trim(),
        role: 'personnel',
        courseOrDepartment: department.trim(),
        yearLevel: '—',
        contact: contact?.trim() ?? '',
        avatar: name
          .trim()
          .split(' ')
          .map((part) => part[0])
          .slice(0, 2)
          .join('')
          .toUpperCase(),
      }
      draft.users.push(person)
      return person
    })
  },

  // ---------- Notifications ----------
  async markNotificationRead(id) {
    return commit((draft) => {
      const target = draft.notifications.find((n) => n.id === id)
      if (target) target.read = true
      return target
    })
  },

  async markAllNotificationsRead(recipientId) {
    return commit((draft) => {
      draft.notifications.forEach((n) => {
        if (n.recipientId === recipientId) n.read = true
      })
      return true
    })
  },
}

}
