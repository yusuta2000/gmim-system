// Visibility matrix (ADR-0002, docs/architecture/2026-11-30-gorunurluk-matrisi.md): every GET route ×
// every role in both departments × own and other department, plus signed out. The routes run against an
// in-memory database (src/test/apply-where.ts) whose rows carry every column, so a missing `select` or
// `where` shows up in the response. Allow lists come from ADR-0002 and the schema, not from the routes.
import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as XLSX from 'xlsx'
import { actors, contactOf, departmentOfId, secretValues, visibilityTables, type Actor } from '@/test/visibility-fixtures'

vi.mock('@/lib/db', async () => {
  const { createFakeDb } = await import('@/test/apply-where')
  const { visibilityTables: tables } = await import('@/test/visibility-fixtures')
  // No open period: the dönem kipi reads the AcademicPeriod table.
  return { db: createFakeDb({ ...tables, academicPeriod: [] }, { writes: [] }) }
})

const sessionState = vi.hoisted(() => ({ current: null as null | { id: string; name: string; role: string; department: string } }))
vi.mock('@/lib/auth/session', () => {
  class UnauthenticatedError extends Error {
    constructor() { super('UNAUTHENTICATED') }
  }
  return {
    UnauthenticatedError,
    getSessionUser: async () => sessionState.current,
    requireSession: async () => {
      if (!sessionState.current) throw new UnauthenticatedError()
      return sessionState.current
    },
  }
})

// The exam write routes send mail and use `after()`, which needs a live request; outside one it runs the callback at once.
vi.mock('@/lib/email', () => ({ sendEmail: vi.fn(async () => undefined) }))
vi.mock('next/server', async (importOriginal) => ({
  ...(await importOriginal<typeof import('next/server')>()),
  after: (callback: () => unknown) => { void callback() },
}))

// Only the fix plan owner check is replaced: the fixture has no real people's addresses.
vi.mock('@/features/reports/server/load-report', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/features/reports/server/load-report')>()),
  isFixPlanOwner: async (id: string) => id === 'admin-gmim',
}))

import { GET as absenceGET } from '@/app/api/absence-compensation/route'
import { GET as announcementsGET } from '@/app/api/announcements/route'
import { GET as approveTaskGET } from '@/app/api/approve-task/route'
import { GET as assistantsGET } from '@/app/api/assistants/route'
import { GET as categoriesGET } from '@/app/api/categories/route'
import { GET as dashboardGET } from '@/app/api/dashboard/route'
import { GET as examsGET } from '@/app/api/exams/route'
import { GET as calendarTasksGET } from '@/app/api/calendar/tasks/route'
import { GET as examRecordGET, PATCH as examPATCH } from '@/app/api/exams/[id]/route'
import { POST as examBaremPOST } from '@/app/api/exams/[id]/barem/route'
import { DELETE as examSupervisorsDELETE, PUT as examSupervisorsPUT } from '@/app/api/exam-supervisors/route'
import { GET as exportExcelGET } from '@/app/api/export-excel/route'
import { GET as notificationsGET } from '@/app/api/notifications/route'
import { GET as pendingDutyGET } from '@/app/api/pending-duty/route'
import { GET as peopleGET } from '@/app/api/people/route'
import { GET as personSummaryGET } from '@/app/api/people/[id]/summary/route'
import { GET as pointsGET } from '@/app/api/points/route'
import { GET as examSupervisionGET } from '@/app/api/reports/exam-supervision/route'
import { GET as fixPlanGET } from '@/app/api/reports/fix-plan/route'
import { GET as sessionGET } from '@/app/api/session/route'
import { GET as tasksGET } from '@/app/api/tasks/route'
import { GET as taskRecordGET } from '@/app/api/tasks/[id]/route'
import { GET as weeklyScheduleGET } from '@/app/api/weekly-schedule/route'

type Department = 'GMIM' | 'DUIM'
type Body = unknown
type Spec = { [key: string]: true | Spec }

// ---- Allowed fields: schema columns minus password/passwordHash; contact only where ADR-0002 allows it.
const fields = (...names: string[]): Spec => Object.fromEntries(names.map((name) => [name, true]))
const NAME_REF = fields('id', 'name')
const PERSON = fields('id', 'name', 'role', 'department', 'faculty', 'isActive', 'totalPoints', 'order', 'createdAt', 'updatedAt')
const CONTACT = fields('email', 'phone')
const TASK = fields('id', 'number', 'description', 'hoursWorked', 'date', 'points', 'status', 'source', 'assignedBy', 'notes', 'createdAt', 'updatedAt', 'assistantId', 'categoryId')
const CATEGORY = fields('id', 'name', 'points', 'description', 'isActive', 'createdAt', 'updatedAt')
const EXAM = fields('id', 'courseCode', 'courseName', 'instructor', 'date', 'day', 'timeSlot', 'department', 'classroom', 'requiredSupervisors', 'notes', 'createdAt', 'updatedAt')
const BAREM_IMPACT = {
  ...fields('impactToken', 'toId', 'toName', 'toPoints'),
  tasks: fields('taskId', 'assistantId', 'assistantName', 'status', 'fromCategoryName', 'fromPoints'),
}
const DUTY = fields('id', 'name', 'description', 'order', 'createdAt', 'updatedAt', 'assistantId')
const DUTY_CHANGE = fields('id', 'changeType', 'dutyName', 'description', 'status', 'createdAt', 'updatedAt', 'assistantId', 'dutyId', 'submittedBy')
const SCHEDULE = fields('id', 'dayOfWeek', 'timeSlot', 'description', 'createdAt', 'updatedAt', 'assistantId')
const NOTIFICATION = fields('id', 'title', 'message', 'type', 'isRead', 'relatedId', 'createdAt', 'assistantId')
const AUTHOR = fields('id', 'name', 'role')
const REPORT_TASK = fields('id', 'number', 'description', 'hoursWorked', 'points', 'status', 'fromCalendar', 'categoryName', 'date')
const REPORT_GROUP: Spec = { ...fields('assistantName', 'day', 'extraTaskIds', 'crossDate'), tasks: REPORT_TASK }

// ---- Who may call: `managers` = admin/baskan/dekan; `everyone` = any signed-in role; `personal` = own rows, department ignored.
type Access = 'everyone' | 'managers' | 'personal' | ((actor: Actor, department: Department) => number)

type Endpoint = {
  name: string
  access: Access
  // The department the response data must stay in: the requested one, or the caller's own for personal routes.
  dataDepartment: 'requested' | 'home'
  call: (department: Department, actor: Actor | null) => Promise<Response>
  allowed?: Spec
  excel?: true
  // Row-level ADR-0002 checks on a 200 response.
  check?: (body: any, actor: Actor, department: Department) => void
}

const prefix = (department: Department) => department.toLowerCase()
const other = (department: Department): Department => (department === 'GMIM' ? 'DUIM' : 'GMIM')
const isManager = (actor: Actor) => actor.user.role !== 'user'
const request = (path: string, department: Department, query = '') =>
  new Request(`http://localhost${path}?department=${department}${query ? `&${query}` : ''}`)
const taskRecord = (id: string) => taskRecordGET(new Request(`http://localhost/api/tasks/${id}`), { params: Promise.resolve({ id }) })
const personSummary = (id: string) => personSummaryGET(new Request(`http://localhost/api/people/${id}/summary`), { params: Promise.resolve({ id }) })
const examRecord = (id: string) => examRecordGET(new Request(`http://localhost/api/exams/${id}`), { params: Promise.resolve({ id }) })
const examParams = (id: string) => ({ params: Promise.resolve({ id }) })
const jsonRequest = (method: string, path: string, body?: unknown) =>
  new Request(`http://localhost${path}`, { method, ...(body === undefined ? {} : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }) })
// The exam fixtures' version (`updatedAt`) that the editor sends back.
const examVersion = '2025-01-01T00:00:00.000Z'
// The answer of a write route carries no contact detail of anyone (ADR-0002 madde 3), not even to a manager.
const noContact = (body: unknown) => {
  const contact = new Set(visibilityTables.researchAssistant.flatMap((row) => contactOf(row.id as string)))
  expect(strings(body).filter((value) => contact.has(value) || /^(email|phone)$/.test(value))).toEqual([])
}
// Records an Ar.Gör cannot see are 404 in any department (existence does not leak); a manager outside their
// department is 403, as on the lists; the Dekan sees both.
const recordAccess = (actor: Actor, d: Department) => (!isManager(actor) ? (d === actor.user.department ? 200 : 404) : actor.user.role === 'dekan' || d === actor.user.department ? 200 : 403)
// What anyone may know about a colleague (ADR-0002 madde 2): name, total, rank.
const PERSON_PUBLIC = ['id', 'name', 'rank', 'total', 'totalPoints']
// What anyone reads about an active, ranked colleague (E3, ADR-0023 madde 1): the public record plus the fairness facts.
const PERSON_FAIRNESS = [...PERSON_PUBLIC, 'deviation', 'lastTaskDate', 'periodTaskCount'].sort()

const endpoints: Endpoint[] = [
  {
    name: 'absence-compensation',
    access: 'managers',
    dataDepartment: 'requested',
    call: (d) => absenceGET(request('/api/absence-compensation', d, `assistantId=user-${prefix(d)}&start=2026-11-01&end=2026-11-30`)),
    allowed: { assistant: NAME_REF, ...fields('start', 'end', 'alreadyCompensated'), rows: fields('id', 'name', 'points', 'joinedDuringRange', 'absentDuringRange', 'excluded'), minimum: fields('id', 'name', 'points') },
  },
  {
    name: 'announcements',
    access: 'everyone',
    dataDepartment: 'requested',
    call: (d) => announcementsGET(request('/api/announcements', d)),
    allowed: { ...fields('id', 'title', 'content', 'department', 'createdAt', 'updatedAt', 'authorId'), author: AUTHOR, comments: { ...fields('id', 'content', 'createdAt', 'announcementId', 'authorId'), author: AUTHOR } },
    check: (body, _actor, d) => expect(body.map((item: { id: string }) => item.id)).toEqual([`ann-${prefix(d)}`]),
  },
  {
    name: 'approve-task',
    access: 'managers',
    dataDepartment: 'requested',
    call: (d) => approveTaskGET(request('/api/approve-task', d)),
    allowed: { ...TASK, assistant: NAME_REF, category: CATEGORY },
    check: (body, _actor, d) => expect(body.map((item: { id: string }) => item.id).sort()).toEqual([`task-peer-pending-${prefix(d)}`, `task-user-pending-${prefix(d)}`]),
  },
  {
    name: 'assistants',
    access: 'managers',
    dataDepartment: 'requested',
    call: (d) => assistantsGET(request('/api/assistants', d)),
    allowed: { ...PERSON, ...CONTACT, tasks: TASK, permanentDuties: DUTY, pendingDutyChanges: DUTY_CHANGE },
  },
  {
    name: 'categories',
    access: 'personal',
    dataDepartment: 'home',
    call: () => categoriesGET(),
    allowed: CATEGORY,
  },
  {
    name: 'dashboard',
    access: 'everyone',
    dataDepartment: 'requested',
    call: (d) => dashboardGET(request('/api/dashboard', d)),
    allowed: {
      ...fields('kind', 'moreCount'),
      focus: { ...fields('kind', 'id', 'description', 'points', 'category', 'date', 'timeSlot', 'place', 'courseCode', 'courseName', 'requiredSupervisors', 'supervisorCount', 'reviewerSetsPoints'), assistant: NAME_REF },
      recent: fields('id', 'description', 'status', 'origin', 'points', 'updatedAt', 'assistantName'),
      ranking: fields('id', 'name', 'totalPoints', 'rank'),
    },
    check: (body, actor) => {
      if (isManager(actor)) return
      // An Ar.Gör's inbox is their own jobs only: no ranking strip, no exam gap, no one else's report (ADR-0002).
      expect(body.kind).toBe('assistant')
      expect(body).not.toHaveProperty('ranking')
      expect(body.focus === null || !('kind' in body.focus)).toBe(true)
      expect(body.recent.map((task: { assistantName: string }) => task.assistantName)).toEqual(body.recent.map(() => actor.user.name))
    },
  },
  {
    // Tasks on the calendar (spec 2026-12-03 §1): no rejected task and no exam duty (the exam shows it). An Ar.Gör gets
    // only their own, even when asking for someone else's calendar.
    name: 'calendar/tasks',
    access: 'everyone',
    dataDepartment: 'requested',
    call: (d) => calendarTasksGET(request('/api/calendar/tasks', d, `from=2026-11-01&to=2026-11-30&assistantId=peer-${prefix(d)}`)),
    allowed: { ...fields('id', 'date', 'description', 'status', 'points', 'source'), assistant: NAME_REF, category: fields('id', 'name') },
    check: (body, actor, d) => {
      const p = prefix(d)
      const ids = body.map((task: { id: string }) => task.id).sort()
      if (isManager(actor)) expect(ids).toEqual([`task-peer-${p}`, `task-peer-pending-${p}`])
      else expect(ids).toEqual([`task-user-${p}`, `task-user-pending-${p}`])
    },
  },
  {
    name: 'calendar/tasks (whole department)',
    access: 'everyone',
    dataDepartment: 'requested',
    call: (d) => calendarTasksGET(request('/api/calendar/tasks', d, 'from=2026-11-01&to=2026-11-30')),
    allowed: { ...fields('id', 'date', 'description', 'status', 'points', 'source'), assistant: NAME_REF, category: fields('id', 'name') },
    check: (body, actor, d) => {
      const p = prefix(d)
      const ids = body.map((task: { id: string }) => task.id).sort()
      if (isManager(actor)) expect(ids).toEqual([`task-admin-${p}`, `task-passive-${p}`, `task-peer-${p}`, `task-peer-pending-${p}`, `task-user-${p}`, `task-user-pending-${p}`])
      else expect(ids).toEqual([`task-user-${p}`, `task-user-pending-${p}`])
    },
  },
  {
    name: 'exams',
    access: 'everyone',
    dataDepartment: 'requested',
    call: (d) => examsGET(request('/api/exams', d)),
    allowed: { ...EXAM, supervisors: { ...fields('id', 'examId', 'assistantId', 'status'), assistant: NAME_REF }, declined: NAME_REF, categoryId: true, coSupervisors: NAME_REF },
    check: (body, actor, d) => {
      const p = prefix(d)
      if (isManager(actor)) {
        expect(body.map((exam: { id: string }) => exam.id).sort()).toEqual([`exam-empty-${p}`, `exam-peer-${p}`, `exam-shared-${p}`])
        expect(body.find((exam: { id: string }) => exam.id === `exam-peer-${p}`).declined).toEqual([{ id: `passive-${p}`, name: `${d} Pasif Kişi` }])
        // A manager gets the exam's department (the dekan's form lists that department's people).
        for (const exam of body) expect(exam.department).toBe(d)
        return
      }
      // ADR-0002 madde 1: only the exams they supervise, only their own name and status, nobody who declined.
      expect(body.map((exam: { id: string }) => exam.id)).toEqual([`exam-shared-${p}`])
      expect(body[0].supervisors).toEqual([expect.objectContaining({ assistantId: actor.user.id, status: 'pending' })])
      // ADR-0002 madde 1a (2026-12-03): the other supervisors of their own exam, by name only, no status.
      expect(body[0].coSupervisors).toEqual([{ id: `peer-${p}`, name: `${d} Ar.Gör İki` }])
      expect(body[0].declined).toEqual([])
      expect(body[0].categoryId).toBeNull()
      // The department of an exam is for managers only.
      for (const exam of body) expect('department' in exam).toBe(false)
    },
  },
  {
    // Write routes of the exam editor (spec 3.1-3.4): what they answer a manager must stay as narrow as the GETs.
    name: 'exams/[id] PATCH (response)',
    access: 'managers',
    dataDepartment: 'requested',
    call: (d) => examPATCH(jsonRequest('PATCH', `/api/exams/exam-shared-${prefix(d)}`, { classroom: 'D-202', expectedUpdatedAt: examVersion }), examParams(`exam-shared-${prefix(d)}`)),
    allowed: { exam: { ...EXAM, supervisors: { ...fields('id', 'examId', 'assistantId', 'status'), assistant: NAME_REF }, declined: NAME_REF, categoryId: true }, notified: true, sameDay: true, barem: BAREM_IMPACT },
    check: (body) => noContact(body),
  },
  {
    name: 'exams/[id]/barem POST (response)',
    access: 'managers',
    dataDepartment: 'requested',
    call: async (d) => {
      const id = `exam-shared-${prefix(d)}`
      const confirm = (impactToken: string) => examBaremPOST(jsonRequest('POST', `/api/exams/${id}/barem`, {
        categoryId: 'cat-general', expectedUpdatedAt: examVersion, impactToken,
      }), examParams(id))
      const response = await confirm('a'.repeat(43))
      if (response.status !== 409) return response
      const body = await response.json()
      expect(body.error).toBe('BAREM_OFFER_CHANGED')
      expect(disallowedPaths(body, { ...fields('error', 'message'), barem: BAREM_IMPACT })).toEqual([])
      noContact(body)
      expect(body.barem.tasks.map((task: { assistantId: string }) => task.assistantId).sort()).toEqual([`peer-${prefix(d)}`, `user-${prefix(d)}`])
      return confirm(body.barem.impactToken)
    },
    allowed: { ...fields('applied', 'message'), skipped: fields('taskId', 'assistantName', 'reason') },
    check: (body) => noContact(body),
  },
  {
    name: 'exam-supervisors DELETE (response)',
    access: 'managers',
    dataDepartment: 'requested',
    call: (d) => examSupervisorsDELETE(jsonRequest('DELETE', `/api/exam-supervisors?examId=exam-shared-${prefix(d)}&assistantId=peer-${prefix(d)}`)),
    allowed: fields('message', 'pointsRemoved'),
    check: (body) => noContact(body),
  },
  {
    name: 'exam-supervisors PUT (response)',
    access: 'managers',
    dataDepartment: 'requested',
    call: (d) => examSupervisorsPUT(jsonRequest('PUT', '/api/exam-supervisors', { examId: `exam-shared-${prefix(d)}`, fromAssistantId: `peer-${prefix(d)}`, toAssistantId: `admin-${prefix(d)}`, confirm: true })),
    allowed: fields('message'),
    check: (body) => noContact(body),
  },
  {
    // One exam for the Peek (spec C6): an Ar.Gör only an exam they supervise, with only their own row on it.
    name: 'exams/[id]',
    access: recordAccess,
    dataDepartment: 'requested',
    call: (d) => examRecord(`exam-shared-${prefix(d)}`),
    allowed: { ...EXAM, supervisors: { ...fields('id', 'examId', 'assistantId', 'status'), assistant: NAME_REF }, declined: NAME_REF, categoryId: true, coSupervisors: NAME_REF },
    check: (body, actor, d) => {
      const p = prefix(d)
      expect(body.id).toBe(`exam-shared-${p}`)
      if (isManager(actor)) {
        expect(body.supervisors.map((row: { assistantId: string }) => row.assistantId).sort()).toEqual([`peer-${p}`, `user-${p}`])
        expect(body.department).toBe(d)
        return
      }
      expect(body.supervisors).toEqual([expect.objectContaining({ assistantId: actor.user.id, status: 'pending' })])
      expect(body.coSupervisors).toEqual([{ id: `peer-${p}`, name: `${d} Ar.Gör İki` }])
      expect(body.declined).toEqual([])
      expect(body.categoryId).toBeNull()
      expect('department' in body).toBe(false)
    },
  },
  ...(['ranking', 'tasks', 'exams'] as const).map((type): Endpoint => ({
    name: `export-excel type=${type}`,
    access: 'managers',
    dataDepartment: 'requested',
    excel: true,
    call: (d) => exportExcelGET(request('/api/export-excel', d, `type=${type}`)),
  })),
  {
    name: 'notifications',
    access: 'personal',
    dataDepartment: 'home',
    call: (d) => notificationsGET(request('/api/notifications', d)),
    allowed: { notifications: { ...NOTIFICATION, assistant: NAME_REF, taskDepartment: true, taskTitle: true }, unreadCount: true },
    check: (body, actor) => {
      expect(body.notifications.map((item: { assistantId: string }) => item.assistantId)).toEqual(body.notifications.map(() => actor.user.id))
      for (const item of body.notifications) {
        if (!isManager(actor)) {
          expect(item).not.toHaveProperty('taskDepartment')
          expect(item).not.toHaveProperty('taskTitle')
        }
        else if (item.taskDepartment && actor.user.role !== 'dekan') expect(item.taskDepartment).toBe(actor.user.department)
      }
    },
  },
  {
    name: 'pending-duty',
    access: 'managers',
    dataDepartment: 'requested',
    call: (d) => pendingDutyGET(request('/api/pending-duty', d)),
    allowed: { ...DUTY_CHANGE, assistant: NAME_REF },
  },
  {
    name: 'people',
    access: 'managers',
    dataDepartment: 'requested',
    call: (d) => peopleGET(request('/api/people', d)),
    allowed: { ...PERSON, ...CONTACT, permanentDuties: DUTY },
  },
  {
    // Name pickers: a name and whether the person can be chosen, nothing else.
    name: 'people mode=options',
    access: 'managers',
    dataDepartment: 'requested',
    call: (d) => peopleGET(request('/api/people', d, 'mode=options')),
    allowed: fields('id', 'name', 'role', 'isActive', 'department'),
  },
  {
    // The Peek and preview card of a colleague (spec C6). Ar.Gör: name, total and rank only; managers also the role,
    // contact, breakdown, last five tasks and upcoming supervisions.
    name: 'people/[id]/summary',
    access: recordAccess,
    dataDepartment: 'requested',
    call: (d) => personSummary(`peer-${prefix(d)}`),
    allowed: {
      ...fields('id', 'name', 'totalPoints', 'rank', 'total', 'role', 'isActive', 'department'),
      contact: CONTACT,
      breakdown: fields('name', 'points', 'count'),
      recentTasks: fields('id', 'description', 'status', 'date', 'points', 'source'),
      upcomingSupervisions: fields('id', 'courseCode', 'courseName', 'date', 'timeSlot', 'status'),
      ...fields('deviation', 'periodTaskCount', 'lastTaskDate'),
      permanentDuties: DUTY,
    },
    check: (body, actor, d) => {
      const p = prefix(d)
      expect(body).toEqual(expect.objectContaining({ id: `peer-${p}`, name: `${d} Ar.Gör İki`, totalPoints: 20, rank: 3, total: 3 }))
      if (!isManager(actor)) {
        expect(Object.keys(body).sort()).toEqual(PERSON_FAIRNESS)
        return
      }
      expect(body.permanentDuties).toEqual([{ id: `duty-peer-${p}`, name: 'Laboratuvar sorumlusu', description: 'Daimi görev' }])
      expect(body.contact).toEqual({ email: `peer-${p}@example.test`, phone: `555-peer-${p}` })
      expect(body.recentTasks.map((task: { id: string }) => task.id).sort()).toEqual([`task-peer-${p}`, `task-peer-pending-${p}`, `task-peer-sup-${p}`, `task-peer-sup2-${p}`])
      expect(body.upcomingSupervisions.map((exam: { id: string }) => exam.id).sort()).toEqual([`exam-peer-${p}`, `exam-shared-${p}`])
      expect(body.breakdown).toEqual([{ name: 'Genel görev', points: 4, count: 1 }, { name: 'Gözetmenlik (1 sınav)', points: 4, count: 1 }])
    },
  },
  {
    name: 'points',
    access: 'everyone',
    dataDepartment: 'requested',
    call: (d) => pointsGET(request('/api/points', d)),
    allowed: {
      ...fields('department', 'canViewDetails', 'rankedCount'),
      fairShare: fields('share', 'departmentPoints', 'count', 'periodStart'),
      people: {
        ...fields('id', 'name', 'totalPoints', 'isActive', 'role', 'isCurrentUser', 'rank', 'deviation', 'periodTaskCount', 'lastTaskDate'),
        details: { ...fields('approvedTaskCount', 'approvedPoints', 'averagePoints', 'lastTaskDate'), categories: fields('name', 'points', 'count') },
      },
    },
    check: (body, actor, d) => {
      const p = prefix(d)
      const ids = body.people.map((person: { id: string }) => person.id)
      // ADR-0023 madde 1 / ADR-0025: every reader gets the equal share of the department's active Ar.Gör and Temsilci
      // (10 + 20 + 15 over 3; the Başkan, the Dekan and the passive person are not counted) and each active deviation.
      expect(body.fairShare).toEqual({ share: 15, departmentPoints: 45, count: 3, periodStart: '2026-11-01' })
      const deviations = Object.fromEntries(body.people.filter((person: { isActive: boolean }) => person.isActive).map((person: { id: string; deviation: number }) => [person.id, person.deviation]))
      expect(deviations).toEqual({ [`user-${p}`]: -5, [`peer-${p}`]: 5, [`admin-${p}`]: 0 })
      // This period's approved tasks (pending, assigned and the other department's are not counted).
      const period = Object.fromEntries(body.people.filter((person: { isActive: boolean }) => person.isActive).map((person: { id: string; periodTaskCount: number; lastTaskDate: string | null }) => [person.id, [person.periodTaskCount, person.lastTaskDate]]))
      const day = '2026-11-10T00:00:00.000Z'
      expect(period).toEqual({ [`user-${p}`]: [1, day], [`peer-${p}`]: [2, day], [`admin-${p}`]: [1, day] })
      for (const person of body.people.filter((row: { isActive: boolean }) => !row.isActive)) {
        expect(person).not.toHaveProperty('deviation')
        expect(person).not.toHaveProperty('periodTaskCount')
        expect(person).not.toHaveProperty('lastTaskDate')
      }
      if (isManager(actor)) {
        expect(ids).toContain(`passive-${p}`)
        expect(body.people.every((person: { details?: unknown }) => person.details)).toBe(true)
        return
      }
      // ADR-0002 madde 2: active people's name, total and rank; own breakdown only.
      expect(ids.sort()).toEqual([`admin-${p}`, `peer-${p}`, `user-${p}`])
      expect(body.people.filter((person: { details?: unknown }) => person.details).map((person: { id: string }) => person.id)).toEqual([actor.user.id])
    },
  },
  {
    name: 'reports/exam-supervision',
    access: 'managers',
    dataDepartment: 'requested',
    call: (d) => examSupervisionGET(request('/api/reports/exam-supervision', d)),
    allowed: {
      checkedTasks: true,
      duplicates: REPORT_GROUP,
      sameDay: REPORT_GROUP,
      mismatches: { ...fields('assistantName', 'day'), task: REPORT_TASK, exam: fields('courseCode', 'courseName', 'day', 'timeSlot'), suggested: fields('id', 'name', 'points') },
    },
  },
  {
    // A personal page of one Temsilci; everyone else gets 404 as if it did not exist.
    name: 'reports/fix-plan',
    access: (actor) => (actor.user.id === 'admin-gmim' ? 200 : 404),
    dataDepartment: 'home',
    call: () => fixPlanGET(),
    allowed: {
      since: true,
      actions: { ...fields('taskId', 'impactToken', 'assistantName', 'day', 'kind', 'needsReview', 'problem', 'steps', 'pointChange'), fix: fields('type', 'expectedPoints', 'points', 'categoryId', 'categoryName') },
      people: fields('assistantName', 'pointChange', 'actions'),
    },
  },
  {
    name: 'session',
    access: 'personal',
    dataDepartment: 'home',
    call: () => sessionGET(),
    allowed: { user: fields('id', 'name', 'role', 'department') },
    check: (body, actor) => expect(body.user.id).toBe(actor.user.id),
  },
  {
    name: 'tasks',
    access: 'everyone',
    dataDepartment: 'requested',
    call: (d) => tasksGET(request('/api/tasks', d)),
    allowed: {
      items: { ...TASK, rejectionReason: true, assistant: fields('id', 'name', 'department', 'totalPoints', 'isActive'), category: fields('id', 'name', 'points') },
      ...fields('page', 'pageSize', 'total', 'totalPages'),
    },
    check: (body, actor, d) => {
      const owners = body.items.map((task: { assistantId: string }) => task.assistantId)
      if (isManager(actor)) expect(owners).toContain(`peer-${prefix(d)}`)
      else expect(owners).toEqual(owners.map(() => actor.user.id))
    },
  },
  // Dönem kipi (E1): a person's tasks in the period. An Ar.Gör naming a colleague still gets only their own.
  {
    // Kişi kipi (E3 bilet 04, ADR-0028): a person the caller may not see (an Ar.Gör asking for a colleague, another
    // department) is 404, so whether they exist does not leak; the Dekan reads both.
    name: 'tasks (donem=acik)',
    access: (actor, d) => (!isManager(actor) ? 404 : actor.user.role === 'dekan' || d === actor.user.department ? 200 : 404),
    dataDepartment: 'requested',
    call: (d) => tasksGET(request('/api/tasks', d, `donem=acik&assistantId=peer-${prefix(d)}`)),
    allowed: {
      items: { ...TASK, rejectionReason: true, benzer: true, assistant: fields('id', 'name', 'department', 'totalPoints', 'isActive'), category: fields('id', 'name', 'points') },
      ...fields('page', 'pageSize', 'total', 'totalPages', 'donemAcik', 'kip', 'onayliSayi'),
      aralik: fields('from', 'to'),
    },
    check: (body, actor, d) => {
      const owners = body.items.map((task: { assistantId: string }) => task.assistantId)
      expect(owners.length).toBeGreaterThan(0)
      expect(owners).toEqual(owners.map(() => `peer-${prefix(d)}`))
      expect(isManager(actor)).toBe(true)
    },
  },
  {
    // With a notice (`benzer`): the notice is read in the record's scope, so a task the caller may not see is 404
    // (existence does not leak), whatever department is asked; the Dekan sees both.
    name: 'tasks (donem=acik, benzer)',
    access: (actor, d) => (!isManager(actor) ? 404 : actor.user.role === 'dekan' || d === actor.user.department ? 200 : 404),
    dataDepartment: 'requested',
    call: (d) => tasksGET(request('/api/tasks', d, `donem=acik&benzer=task-peer-pending-${prefix(d)}`)),
    allowed: {
      items: { ...TASK, rejectionReason: true, benzer: true, assistant: fields('id', 'name', 'department', 'totalPoints', 'isActive'), category: fields('id', 'name', 'points') },
      ...fields('page', 'pageSize', 'total', 'totalPages', 'donemAcik', 'kip', 'onayliSayi'),
      aralik: fields('from', 'to'),
    },
    check: (body, _actor, d) => {
      const owners = body.items.map((task: { assistantId: string }) => task.assistantId)
      expect(owners.length).toBeGreaterThan(0)
      expect(owners).toEqual(owners.map(() => `peer-${prefix(d)}`))
      expect(body.items.map((task: { id: string }) => task.id)).not.toContain(`task-peer-pending-${prefix(d)}`)
    },
  },
  {
    // An Ar.Gör's request for a task that is not theirs is 404 (existence does not leak), whatever the department.
    name: 'tasks/[id]',
    access: (actor, d) => (!isManager(actor) ? (d === actor.user.department ? 200 : 404) : actor.user.role === 'dekan' || d === actor.user.department ? 200 : 403),
    dataDepartment: 'requested',
    call: (d) => taskRecord(`task-user-sup-${prefix(d)}`),
    allowed: {
      // source: how the task came (assigned or reported), so the record says "Kabul ettiniz" rather than "Onaylandı" (D2a).
      ...fields('id', 'description', 'status', 'points', 'date', 'hoursWorked', 'createdAt', 'source', 'notes', 'rejectionReason'),
      // department: the record's own (its person's), so the Onaylar queue can tell one of the other department (E1).
      department: true,
      category: fields('name'), assignedBy: NAME_REF, assistant: NAME_REF,
      exam: fields('id', 'courseCode', 'courseName', 'date', 'timeSlot', 'classroom'),
      // What answering does (D2b): accept on the reader's own waiting task, approve for a manager on a pending one.
      consequence: fields('kind', 'points', 'rankNow', 'rankAfter', 'total', 'totalAfter'),
    },
  },
  {
    name: 'weekly-schedule',
    access: 'everyone',
    dataDepartment: 'requested',
    call: (d) => weeklyScheduleGET(request('/api/weekly-schedule', d)),
    allowed: { ...SCHEDULE, assistant: NAME_REF },
    check: (body, actor, d) => {
      const owners = body.map((row: { assistantId: string }) => row.assistantId)
      if (isManager(actor)) expect(owners.sort()).toEqual([`peer-${prefix(d)}`, `user-${prefix(d)}`])
      else expect(owners).toEqual([actor.user.id])
    },
  },
]

function expectedStatus(endpoint: Endpoint, actor: Actor, department: Department) {
  const crossesDepartment = actor.user.role !== 'dekan' && department !== actor.user.department
  if (typeof endpoint.access === 'function') return endpoint.access(actor, department)
  if (endpoint.access === 'personal') return 200
  if (endpoint.access === 'managers' && !isManager(actor)) return 403
  return crossesDepartment ? 403 : 200
}

// ---- Deep checks over a whole response.
function disallowedPaths(value: unknown, spec: Spec | true, path = ''): string[] {
  if (Array.isArray(value)) return value.flatMap((item) => disallowedPaths(item, spec, `${path}[]`))
  if (value === null || typeof value !== 'object') return []
  if (spec === true) return [`${path} (object where a plain value is allowed)`]
  return Object.entries(value).flatMap(([key, inner]) => (key in spec ? disallowedPaths(inner, spec[key], `${path}.${key}`) : [`${path}.${key}`]))
}

function strings(value: unknown): string[] {
  if (Array.isArray(value)) return value.flatMap(strings)
  if (value && typeof value === 'object') return Object.entries(value).flatMap(([key, inner]) => [key, ...strings(inner)])
  return typeof value === 'string' ? [value] : []
}

const ownerTables = ['task', 'notification', 'weeklySchedule', 'permanentDuty', 'pendingDutyChange', 'examSupervisor'] as const

// Everything an Ar.Gör must not receive: others' contact details, others' tasks, supervisions, notifications,
// schedules and duties, exams they do not supervise, and passive colleagues.
function forbiddenForAssistant(actor: Actor): Set<string> {
  const self = actor.user.id
  const forbidden = new Set<string>()
  for (const person of visibilityTables.researchAssistant) {
    if (person.id === self) continue
    for (const value of contactOf(person.id as string)) forbidden.add(value)
    if (!person.isActive) { forbidden.add(person.id as string); forbidden.add(person.name as string) }
  }
  for (const table of ownerTables) {
    for (const row of visibilityTables[table]) if (row.assistantId !== self) forbidden.add(row.id as string)
  }
  const supervised = new Set(visibilityTables.examSupervisor.filter((row) => row.assistantId === self).map((row) => row.examId))
  for (const exam of visibilityTables.exam) if (!supervised.has(exam.id)) forbidden.add(exam.id as string)

  // Free text of others' rows and of exams they do not supervise: a route could send it without the row id.
  const own = new Set<string>()
  for (const [table, columns] of Object.entries(freeText)) {
    for (const row of visibilityTables[table]) {
      const mine = table === 'exam' ? supervised.has(row.id) : row.assistantId === self
      for (const value of columns.flatMap((column) => textParts(row[column]))) (mine ? own : forbidden).add(value)
    }
  }
  for (const value of own) forbidden.delete(value)
  return forbidden
}

const freeText: Record<string, string[]> = {
  task: ['description', 'notes'],
  exam: ['notes', 'courseName', 'instructor'],
  notification: ['message'],
  weeklySchedule: ['description'],
  permanentDuty: ['name', 'description'],
  pendingDutyChange: ['dutyName', 'description'],
}

// A text column as stored and as a route may split it: task notes carry an exam link and a rejection reason.
function textParts(value: unknown): string[] {
  if (typeof value !== 'string') return []
  const parts = value.split(/\n*\[RET_SEBEBI\]\n/).map((part) => part.replace(/\[SINAV\] \S+/, '').trim()).filter(Boolean)
  return [value, ...parts]
}

// Fixture ids and person names from the department the response must not reach.
function otherDepartmentValues(department: Department): Set<string> {
  const values = new Set<string>()
  for (const rows of Object.values(visibilityTables)) {
    for (const row of rows) {
      if (departmentOfId(row.id as string) !== other(department)) continue
      values.add(row.id as string)
      if (rows === visibilityTables.researchAssistant) values.add(row.name as string)
    }
  }
  return values
}

async function readBody(endpoint: Endpoint, response: Response): Promise<Body> {
  if (!endpoint.excel) return response.json()
  expect(response.headers.get('Content-Type')).toContain('spreadsheetml')
  const workbook = XLSX.read(Buffer.from(await response.arrayBuffer()))
  return workbook.SheetNames.map((name) => XLSX.utils.sheet_to_json(workbook.Sheets[name], { header: 1, raw: false }))
}

const departments: Department[] = ['GMIM', 'DUIM']

describe('visibility matrix: GET routes and the answers of the exam write routes (ADR-0002)', () => {
  beforeEach(() => { sessionState.current = null })

  describe.each(endpoints.map((endpoint) => [endpoint.name, endpoint] as const))('%s', (_name, endpoint) => {
    it('is 401 when signed out', async () => {
      const response = await endpoint.call('GMIM', null)
      expect(response.status).toBe(401)
    })

    const cells = actors.flatMap((actor) => departments.map((department) => [actor.key, department === actor.user.department ? 'own' : 'other', actor, department] as const))
    it.each(cells)('%s, %s department', async (_key, _scope, actor, department) => {
      sessionState.current = actor.user
      const response = await endpoint.call(department, actor)
      const status = expectedStatus(endpoint, actor, department)
      expect(response.status).toBe(status)
      if (status !== 200) return

      const body = await readBody(endpoint, response)
      const values = strings(body)
      expect(values.filter((value) => /^password(Hash)?$/.test(value) || secretValues.includes(value))).toEqual([])
      if (endpoint.allowed) expect(disallowedPaths(body, endpoint.allowed)).toEqual([])

      const dataDepartment = endpoint.dataDepartment === 'home' ? actor.user.department : department
      const outside = otherDepartmentValues(dataDepartment)
      expect(values.filter((value) => outside.has(value))).toEqual([])

      if (!isManager(actor)) {
        const forbidden = forbiddenForAssistant(actor)
        expect(values.filter((value) => forbidden.has(value))).toEqual([])
      }
      endpoint.check?.(body, actor, department)
    })
  })
})

describe('GET /api/calendar/tasks for a note shared by two task sources', () => {
  it('keeps the regular task and leaves the linked task to its exam', async () => {
    sessionState.current = actors.find((actor) => actor.key === 'user-gmim')!.user
    const task = visibilityTables.task.find((row) => row.id === 'task-user-gmim')!
    const oldNotes = task.notes
    task.notes = '[SINAV] exam-shared-gmim'
    try {
      const response = await calendarTasksGET(request('/api/calendar/tasks', 'GMIM', 'from=2026-11-10&to=2026-11-10'))
      expect(response.status).toBe(200)
      const tasks: { id: string }[] = await response.json()
      expect(tasks.map(({ id }) => id)).toEqual(['task-user-gmim', 'task-user-pending-gmim'])
      expect((await (await taskRecord('task-user-gmim')).json()).exam).toBeNull()
      expect((await (await taskRecord('task-user-sup-gmim')).json()).exam.id).toBe('exam-shared-gmim')
    } finally {
      task.notes = oldNotes
    }
  })
})

describe('GET /api/tasks/[id] for an Ar.Gör (ADR-0002 madde 4)', () => {
  beforeEach(() => { sessionState.current = actors.find((actor) => actor.key === 'user-gmim')!.user })

  it("is 404 for a colleague's task in the same department", async () => {
    expect((await taskRecord('task-peer-gmim')).status).toBe(404)
  })

  it('is 404 for the id of an exam they do not supervise', async () => {
    expect((await taskRecord('exam-peer-gmim')).status).toBe(404)
  })

  it('resolves the id of an exam they supervise to their own supervision task', async () => {
    const response = await taskRecord('exam-shared-gmim')
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual(expect.objectContaining({ id: 'task-user-sup-gmim', assistant: { id: 'user-gmim', name: 'GMIM Ar.Gör Bir' } }))
  })
})

describe('GET /api/tasks with several statuses (D3)', () => {
  it('returns only the tasks in the listed statuses, still only the Ar.Gör own', async () => {
    sessionState.current = actors.find((actor) => actor.key === 'user-gmim')!.user
    const body = await (await tasksGET(request('/api/tasks', 'GMIM', 'status=pending,assigned'))).json()
    expect(body.items.map((task: { id: string }) => task.id).sort()).toEqual(['task-user-pending-gmim', 'task-user-sup-gmim'])
    expect(body.total).toBe(2)
  })

  it('refuses an unknown status in the list', async () => {
    sessionState.current = actors.find((actor) => actor.key === 'admin-gmim')!.user
    expect((await tasksGET(request('/api/tasks', 'GMIM', 'status=approved,done'))).status).toBe(400)
  })
})

describe('authorized task history', () => {
  it('uses the same chronology in a five-task summary and the paged, filtered history', async () => {
    const count = visibilityTables.task.length
    const base = visibilityTables.task.find(({ id }) => id === 'task-peer-duim')!
    const history = Array.from({ length: 24 }, (_, i) => ({
      ...base,
      id: `history-${String(i + 1).padStart(2, '0')}`,
      description: i === 5 ? 'Eski tutanak' : 'Geçmiş görev',
      createdAt: new Date(Date.UTC(2026, 10, 10, 0, 24 - i)),
    }))
    // Two records share both timestamps, including a tie across the page boundary.
    history[20].createdAt = history[19].createdAt
    visibilityTables.task.push(...history, {
      ...history[5], id: 'another-tutanak', assistantId: 'user-duim',
    })
    const filters = 'assistantId=peer-duim&status=approved&categoryId=cat-general&dateFrom=2026-11-10&dateTo=2026-11-10'
    const list = async (query: string) => (await tasksGET(request('/api/tasks', 'DUIM', query))).json()
    const ids = (rows: { id: string }[]) => rows.map(({ id }) => id)

    try {
      sessionState.current = actors.find(({ key }) => key === 'dekan')!.user
      const summary = await (await personSummary('peer-duim')).json()
      expect(summary.department).toBe('DUIM')
      expect(ids(summary.recentTasks)).toEqual(['history-01', 'history-02', 'history-03', 'history-04', 'history-05'])
      const first = await list(filters)
      const second = await list(`${filters}&page=2`)
      expect(ids(first.items).slice(0, 5)).toEqual(ids(summary.recentTasks))
      expect(first.total).toBe(25)
      expect(ids(first.items).at(-1)).toBe('history-21')
      expect(ids(second.items)).toEqual(['history-20', 'history-22', 'history-23', 'history-24', 'task-peer-duim'])
      expect(new Set([...ids(first.items), ...ids(second.items)]).size).toBe(25)
      const found = await list(`${filters}&search=TUTANAK`)
      expect(ids(found.items)).toEqual(['history-06'])
      expect(found.total).toBe(1)

      sessionState.current = actors.find(({ key }) => key === 'user-duim')!.user
      const own = await list(`${filters}&search=TUTANAK`)
      expect(ids(own.items)).toEqual(['another-tutanak'])
      expect(own.total).toBe(1)
      sessionState.current = actors.find(({ key }) => key === 'admin-gmim')!.user
      expect((await personSummary('peer-duim')).status).toBe(403)
      expect((await tasksGET(request('/api/tasks', 'DUIM', filters))).status).toBe(403)
    } finally {
      visibilityTables.task.length = count
    }
  })
})

describe('GET /api/tasks/[id] consequence (D2b)', () => {
  const as = (key: string) => { sessionState.current = actors.find((actor) => actor.key === key)!.user }
  const consequenceOf = async (id: string) => (await (await taskRecord(id)).json()).consequence

  it("consequence fields appear only on the user's own waiting task and for managers", async () => {
    as('user-gmim')
    expect(await consequenceOf('task-user-sup-gmim')).toEqual(expect.objectContaining({ kind: 'accept', points: 4 }))
    expect(await consequenceOf('task-user-pending-gmim')).toBeNull()
    expect(await consequenceOf('task-user-gmim')).toBeNull()
    for (const manager of ['admin-gmim', 'baskan-gmim', 'dekan']) {
      as(manager)
      expect(await consequenceOf('task-peer-pending-gmim')).toEqual({ kind: 'approve', points: 4, totalAfter: 24 })
      expect(await consequenceOf('task-user-sup-gmim')).toEqual({ kind: 'accept_on_behalf', points: 4, totalAfter: 14 })
      expect(await consequenceOf('task-peer-gmim')).toBeNull()
    }
  })
})

describe('GET /api/people/[id]/summary (ADR-0002, spec C6)', () => {
  const as = (key: string) => { sessionState.current = actors.find((actor) => actor.key === key)!.user }
  beforeEach(() => as('user-gmim'))

  it('gives an Ar.Gör their own breakdown and nothing a manager sees', async () => {
    const response = await personSummary('user-gmim')
    expect(response.status).toBe(200)
    const body = await response.json()
    expect(Object.keys(body).sort()).toEqual([...PERSON_FAIRNESS, 'breakdown'].sort())
    expect(body).toEqual(expect.objectContaining({ totalPoints: 10, rank: 1, total: 3 }))
    expect(body.breakdown).toEqual([{ name: 'Genel görev', points: 4, count: 1 }])
  })

  // E3 bilet 02 (ADR-0023 madde 1): a colleague's record carries the Görevlendirme sırası's fairness facts, the same values
  // as the points table for that person; the last task is a date only, never which task.
  it('gives an Ar.Gör a colleague\'s deviation, period task count and last task date, as the points table does', async () => {
    const body = await (await personSummary('peer-gmim')).json()
    expect(Object.keys(body).sort()).toEqual(PERSON_FAIRNESS)
    const table = await (await pointsGET(request('/api/points', 'GMIM'))).json()
    const row = table.people.find((person: { id: string }) => person.id === 'peer-gmim')
    expect({ deviation: body.deviation, periodTaskCount: body.periodTaskCount, lastTaskDate: body.lastTaskDate })
      .toEqual({ deviation: row.deviation, periodTaskCount: row.periodTaskCount, lastTaskDate: row.lastTaskDate })
    expect(body.periodTaskCount).toBeGreaterThan(0)
    expect(typeof body.lastTaskDate).toBe('string')
  })

  it('gives no fairness facts about a Bölüm Başkanı or the Dekan: they are not in the order', async () => {
    as('admin-gmim')
    for (const id of ['baskan-gmim', 'dekan']) {
      const body = await (await personSummary(id)).json()
      expect(body.role).toBeDefined()
      expect(body).not.toHaveProperty('deviation')
      expect(body).not.toHaveProperty('periodTaskCount')
      expect(body).not.toHaveProperty('lastTaskDate')
    }
  })

  it('reads the Dekan\'s view of another department with that department\'s fairness facts', async () => {
    as('dekan')
    const body = await (await personSummary('peer-duim')).json()
    const table = await (await pointsGET(request('/api/points', 'DUIM'))).json()
    const row = table.people.find((person: { id: string }) => person.id === 'peer-duim')
    expect(body.department).toBe('DUIM')
    expect([body.deviation, body.periodTaskCount, body.lastTaskDate]).toEqual([row.deviation, row.periodTaskCount, row.lastTaskDate])
  })

  it('is 404 for an Ar.Gör asking about a passive colleague', async () => {
    expect((await personSummary('passive-gmim')).status).toBe(404)
  })

  it('gives an Ar.Gör only the name of a Bölüm Başkanı or the Dekan (they are not ranked)', async () => {
    expect(await (await personSummary('baskan-gmim')).json()).toEqual({ id: 'baskan-gmim', name: 'GMIM Başkan' })
    as('user-duim')
    expect(await (await personSummary('dekan')).json()).toEqual({ id: 'dekan', name: 'Fakülte Dekanı' })
  })

  it('never names a passive co-supervisor', async () => {
    visibilityTables.examSupervisor.push({ id: 'sup-passive-gmim', examId: 'exam-shared-gmim', assistantId: 'passive-gmim', createdAt: new Date() })
    try {
      const body = await (await examRecord('exam-shared-gmim')).json()
      expect(body.coSupervisors.map((person: { id: string }) => person.id)).toEqual(['peer-gmim'])
    } finally {
      visibilityTables.examSupervisor.pop()
    }
  })

  it('is 404 for an id that does not exist, for every role', async () => {
    for (const actor of actors) {
      sessionState.current = actor.user
      expect((await personSummary('nobody')).status).toBe(404)
    }
  })

  it('shows a manager a passive person without a rank', async () => {
    as('admin-gmim')
    const body = await (await personSummary('passive-gmim')).json()
    expect(body).toEqual(expect.objectContaining({ id: 'passive-gmim', isActive: false, rank: null, total: 3 }))
  })

  it('agrees with the exam records on accepted, pending and older supervision assignments', async () => {
    as('admin-gmim')
    visibilityTables.examSupervisor.push({ id: 'sup-old-gmim', examId: 'exam-empty-gmim', assistantId: 'peer-gmim', createdAt: new Date() })
    try {
      const response = await personSummary('peer-gmim')
      expect(response.status).toBe(200)
      const { upcomingSupervisions } = await response.json()
      const expectedStatuses = { 'exam-shared-gmim': 'accepted', 'exam-peer-gmim': 'pending', 'exam-empty-gmim': 'accepted' }
      expect(Object.fromEntries(upcomingSupervisions.map(({ id, status }: { id: string; status: string }) => [id, status]))).toEqual(expectedStatuses)
      for (const [id, status] of Object.entries(expectedStatuses)) {
        const exam = await examRecord(id)
        expect(exam.status).toBe(200)
        expect((await exam.json()).supervisors).toContainEqual(expect.objectContaining({ assistantId: 'peer-gmim', status }))
      }
    } finally {
      visibilityTables.examSupervisor.pop()
    }
  })
})

// One in-department rule for every manager (review C6): the Dekan works in both departments, so every manager may open
// the Dekan's record; anyone else is opened only from their own department (the Dekan opens all).
describe('GET /api/people/[id]/summary for managers × targets', () => {
  const managers = actors.filter(isManager)
  const targets = (['peer', 'baskan', 'admin'] as const).flatMap((who) => departments.map((d) => `${who}-${prefix(d)}`)).concat('dekan')
  const cells = managers.flatMap((actor) => targets.map((target) => [actor.key, target, actor] as const))
  it.each(cells)('%s → %s', async (_key, target, actor) => {
    sessionState.current = actor.user
    const response = await personSummary(target)
    const inDepartment = target === 'dekan' || actor.user.role === 'dekan' || departmentOfId(target) === actor.user.department
    expect(response.status).toBe(inDepartment ? 200 : 403)
    if (!inDepartment) return
    const body = await response.json()
    expect(body.id).toBe(target)
    // Only Ar.Gör and Temsilci are in the order (rank.ts); a Bölüm Başkanı and the Dekan have no rank.
    if (target === 'dekan' || target.startsWith('baskan')) expect(body.rank).toBeNull()
    expect(strings(body).filter((value) => secretValues.includes(value) || /^password(Hash)?$/.test(value))).toEqual([])
  })
})

describe('GET /api/exams/[id] for an Ar.Gör (ADR-0002 madde 1)', () => {
  beforeEach(() => { sessionState.current = actors.find((actor) => actor.key === 'user-gmim')!.user })

  it('is 404 for an exam they do not supervise', async () => {
    expect((await examRecord('exam-peer-gmim')).status).toBe(404)
    expect((await examRecord('exam-empty-gmim')).status).toBe(404)
  })

  it('never names a passive co-supervisor', async () => {
    visibilityTables.examSupervisor.push({ id: 'sup-passive-gmim', examId: 'exam-shared-gmim', assistantId: 'passive-gmim', createdAt: new Date() })
    try {
      const body = await (await examRecord('exam-shared-gmim')).json()
      expect(body.coSupervisors.map((person: { id: string }) => person.id)).toEqual(['peer-gmim'])
    } finally {
      visibilityTables.examSupervisor.pop()
    }
  })

  it('is 404 for an id that does not exist, for every role', async () => {
    for (const actor of actors) {
      sessionState.current = actor.user
      expect((await examRecord('nothing')).status).toBe(404)
    }
  })
})
