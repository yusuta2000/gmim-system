// @vitest-environment node
// Authorization matrix for the routes that write (ADR-0002, AGENTS.md "Roller"): every POST/PUT/PATCH/DELETE
// route × every role in both departments × own and other department, plus signed out. The routes run against
// the in-memory database of the visibility matrix with a recording write layer (src/test/apply-where.ts):
// a rejected request must leave the write log empty, an allowed one may write only inside the target department.
// Expected status codes come from the rules: managers (admin/baskan/dekan) manage their own department, dekan
// both; an Ar.Gör acts only on their own records; barem/points additions are admin and above.
// Exempt: `login` and `logout` (their own route tests) and `ai-classify` (on the E4 removal list, writes nothing to the database).
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createHash } from 'node:crypto'
import type { Write } from '@/test/apply-where'
import { actors, departmentOfId, visibilityTables, type Actor } from '@/test/visibility-fixtures'

const writes = vi.hoisted(() => [] as Write[])

vi.mock('@/lib/db', async () => {
  const { createFakeDb } = await import('@/test/apply-where')
  const { visibilityTables: tables } = await import('@/test/visibility-fixtures')
  return { db: createFakeDb({ ...tables, academicPeriod: [], importLog: [] }, { writes }) }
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

// The fixture stores `hash-<id>` as each person's hash, so the current password of an account is its id.
vi.mock('@/lib/auth/password', () => ({
  hashPassword: async () => 'hashed',
  verifyPassword: async (hash: string, password: string) => hash === `hash-${password}`,
}))
vi.mock('@/lib/email', () => ({ sendEmail: vi.fn(async () => undefined) }))
// `after()` needs a live request; outside one it runs the callback at once.
vi.mock('next/server', async (importOriginal) => ({
  ...(await importOriginal<typeof import('next/server')>()),
  after: (callback: () => unknown) => { void callback() },
}))
vi.mock('@/features/reports/server/load-report', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/features/reports/server/load-report')>()),
  isFixPlanOwner: async (id: string) => id === 'admin-gmim',
}))
// Workbook parsing has its own tests; here the service calls stand in for the writes they make.
vi.mock('@/features/import-export/server/workbook-sync', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/features/import-export/server/workbook-sync')>()),
  previewWorkbookSync: async (input: { department: string }) => {
    writes.push({ model: 'workbook', method: 'preview', args: { data: { department: input.department } } })
    return { rows: [] }
  },
  commitWorkbookSync: async (input: { department: string }) => {
    writes.push({ model: 'workbook', method: 'commit', args: { data: { department: input.department } } })
    return { deleted: 0, inserted: 0 }
  },
}))

import { POST as absencePOST } from '@/app/api/absence-compensation/route'
import { POST as addAssistantPOST } from '@/app/api/add-assistant/route'
import { DELETE as announcementsDELETE, POST as announcementsPOST, PUT as announcementsPUT } from '@/app/api/announcements/route'
import { PUT as approveTaskPUT } from '@/app/api/approve-task/route'
import { POST as categoriesPOST } from '@/app/api/categories/route'
import { PUT as changePasswordPUT } from '@/app/api/change-password/route'
import { DELETE as deleteTaskDELETE } from '@/app/api/delete-task/route'
import { DELETE as examSupervisorsDELETE, POST as examSupervisorsPOST, PUT as examSupervisorsPUT } from '@/app/api/exam-supervisors/route'
import { PATCH as examPATCH } from '@/app/api/exams/[id]/route'
import { POST as examBaremPOST } from '@/app/api/exams/[id]/barem/route'
import { DELETE as examsDELETE, POST as examsPOST } from '@/app/api/exams/route'
import { POST as notificationsPOST, PUT as notificationsPUT } from '@/app/api/notifications/route'
import { POST as pendingDutyPOST, PUT as pendingDutyPUT } from '@/app/api/pending-duty/route'
import { DELETE as removeAssistantDELETE } from '@/app/api/remove-assistant/route'
import { POST as fixPlanApplyPOST } from '@/app/api/reports/fix-plan/apply/route'
import { PUT as resetPasswordPUT } from '@/app/api/reset-password/route'
import { POST as resetPeriodPOST } from '@/app/api/reset-period/route'
import { PUT as respondTaskPUT } from '@/app/api/respond-task/route'
import { POST as supervisorAssignPOST } from '@/app/api/supervisor-assign/route'
import { POST as syncWorkbookPOST } from '@/app/api/sync-workbook/route'
import { POST as tasksPOST } from '@/app/api/tasks/route'
import { PUT as toggleActivePUT } from '@/app/api/toggle-active/route'
import { PUT as toggleRolePUT } from '@/app/api/toggle-role/route'
import { DELETE as weeklyScheduleDELETE, POST as weeklySchedulePOST } from '@/app/api/weekly-schedule/route'

type Department = 'GMIM' | 'DUIM'
type Row = Record<string, unknown>

// Who may write:
// - managers: admin/baskan/dekan, in their own department (dekan in both); an Ar.Gör gets 403.
// - members: any signed-in role, in their own department (dekan in both).
// - owner: only the Ar.Gör the record belongs to (`user-<department>`); everyone else gets 403.
// - anyManager: admin/baskan/dekan, department-free (barem is shared).
// - self: any signed-in role, acting on their own account only.
type Access = 'managers' | 'members' | 'owner' | 'anyManager' | 'self' | ((actor: Actor, department: Department) => number)

type Endpoint = {
  name: string
  access: Access
  ok: 200 | 201
  // The department every write must stay in: the target record's, or the caller's own for self-service routes.
  writesIn: 'target' | 'home'
  // false where a successful call legitimately writes nothing.
  writes?: false
  call: (department: Department, actor: Actor | null) => Promise<Response>
}

const p = (department: Department) => department.toLowerCase()
const other = (department: Department): Department => (department === 'GMIM' ? 'DUIM' : 'GMIM')
const isManager = (actor: Actor) => actor.user.role !== 'user'

const send = (method: string, path: string, body?: unknown) =>
  new Request(`http://localhost${path}`, { method, ...(body === undefined ? {} : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }) })

// The fixture exams' version (`updatedAt`), which the exam editor sends back as `expectedUpdatedAt`.
const examVersion = '2025-01-01T00:00:00.000Z'
const examParams = (id: string) => ({ params: Promise.resolve({ id }) })

const workbook = Buffer.from('workbook bytes')
function syncForm(department: Department, mode: 'preview' | 'commit') {
  const form = new FormData()
  form.append('file', new File([workbook], 'takip.xlsx'))
  form.append('mode', mode)
  form.append('department', department)
  if (mode === 'commit') form.append('previewHash', createHash('sha256').update(workbook).digest('hex'))
  return new Request('http://localhost/api/sync-workbook', { method: 'POST', body: form })
}

const endpoints: Endpoint[] = [
  {
    // The fixture's lowest colleague total in November is the Temsilci's single approved 4-point task.
    name: 'absence-compensation POST',
    access: 'managers', ok: 201, writesIn: 'target',
    call: (d) => absencePOST(send('POST', '/api/absence-compensation', { assistantId: `user-${p(d)}`, start: '2026-11-01', end: '2026-11-30', excludedIds: [], expectedPoints: 4 })),
  },
  {
    name: 'add-assistant POST',
    access: 'managers', ok: 201, writesIn: 'target',
    call: (d) => addAssistantPOST(send('POST', '/api/add-assistant', { name: 'Yeni Kişi', email: 'yeni@example.test', department: d })),
  },
  {
    name: 'announcements POST',
    access: 'managers', ok: 201, writesIn: 'target',
    call: (d) => announcementsPOST(send('POST', '/api/announcements', { title: 'Duyuru', content: 'İçerik', department: d })),
  },
  {
    // A comment on a department's announcement: anyone in that department.
    name: 'announcements PUT (comment)',
    access: 'members', ok: 201, writesIn: 'target',
    call: (d) => announcementsPUT(send('PUT', '/api/announcements', { announcementId: `ann-${p(d)}`, content: 'Yorum' })),
  },
  {
    name: 'announcements DELETE',
    access: 'managers', ok: 200, writesIn: 'target',
    call: (d) => announcementsDELETE(send('DELETE', `/api/announcements?id=ann-${p(d)}`)),
  },
  {
    name: 'approve-task PUT',
    access: 'managers', ok: 200, writesIn: 'target',
    call: (d) => approveTaskPUT(send('PUT', '/api/approve-task', { taskId: `task-user-pending-${p(d)}`, action: 'approve' })),
  },
  {
    // Onaylar's batch (D4): both pending tasks of a department in one request.
    name: 'approve-task PUT (batch)',
    access: 'managers', ok: 200, writesIn: 'target',
    call: (d) => approveTaskPUT(send('PUT', '/api/approve-task', { taskIds: [`task-user-pending-${p(d)}`, `task-peer-pending-${p(d)}`], action: 'approve' })),
  },
  {
    name: 'approve-task PUT (batch reject with reason)',
    access: 'managers', ok: 200, writesIn: 'target',
    call: (d) => approveTaskPUT(send('PUT', '/api/approve-task', { taskIds: [`task-user-pending-${p(d)}`, `task-peer-pending-${p(d)}`], action: 'reject', rejectionReason: 'Barem dışı' })),
  },
  {
    name: 'categories POST',
    access: 'anyManager', ok: 201, writesIn: 'home',
    call: () => categoriesPOST(send('POST', '/api/categories', { name: 'Yeni barem', points: 3 })),
  },
  {
    name: 'change-password PUT',
    access: 'self', ok: 200, writesIn: 'home',
    call: (_d, actor) => changePasswordPUT(send('PUT', '/api/change-password', { currentPassword: actor?.user.id ?? 'x', newPassword: 'yeni-parola' })),
  },
  {
    name: 'delete-task DELETE',
    access: 'managers', ok: 200, writesIn: 'target',
    call: (d) => deleteTaskDELETE(send('DELETE', `/api/delete-task?id=task-peer-${p(d)}`)),
  },
  {
    name: 'exam-supervisors POST',
    access: 'managers', ok: 201, writesIn: 'target',
    call: (d) => examSupervisorsPOST(send('POST', '/api/exam-supervisors', { examId: `exam-empty-${p(d)}`, assistantId: `user-${p(d)}`, confirm: true })),
  },
  {
    name: 'exam-supervisors DELETE',
    access: 'managers', ok: 200, writesIn: 'target',
    call: (d) => examSupervisorsDELETE(send('DELETE', `/api/exam-supervisors?examId=exam-shared-${p(d)}&assistantId=peer-${p(d)}`)),
  },
  {
    // Swap: peer-<d> is on the exam, the Temsilci admin-<d> is an eligible replacement of the same department.
    name: 'exam-supervisors PUT',
    access: 'managers', ok: 200, writesIn: 'target',
    call: (d) => examSupervisorsPUT(send('PUT', '/api/exam-supervisors', { examId: `exam-shared-${p(d)}`, fromAssistantId: `peer-${p(d)}`, toAssistantId: `admin-${p(d)}`, confirm: true })),
  },
  {
    name: 'exams PATCH',
    access: 'managers', ok: 200, writesIn: 'target',
    call: (d) => examPATCH(send('PATCH', `/api/exams/exam-shared-${p(d)}`, { classroom: 'D-202', expectedUpdatedAt: examVersion }), examParams(`exam-shared-${p(d)}`)),
  },
  {
    name: 'exams/[id]/barem POST',
    access: 'managers', ok: 200, writesIn: 'target',
    call: async (d) => {
      const id = `exam-shared-${p(d)}`
      const confirm = (impactToken: string) => examBaremPOST(send('POST', `/api/exams/${id}/barem`, {
        categoryId: 'cat-general', expectedUpdatedAt: examVersion, impactToken,
      }), examParams(id))
      const response = await confirm('a'.repeat(43))
      if (response.status !== 409) return response
      expect(writes).toEqual([])
      const body = await response.json()
      expect(body.error).toBe('BAREM_OFFER_CHANGED')
      return confirm(body.barem.impactToken)
    },
  },
  {
    name: 'exams POST',
    access: 'managers', ok: 201, writesIn: 'target',
    call: (d) => examsPOST(send('POST', '/api/exams', { courseCode: 'DEN 201', courseName: 'Yeni ders', date: '2099-02-01', day: 'Pazartesi', timeSlot: '09:00-11:00', department: d })),
  },
  {
    name: 'exams DELETE',
    access: 'managers', ok: 200, writesIn: 'target',
    call: (d) => examsDELETE(send('DELETE', `/api/exams?id=exam-shared-${p(d)}`)),
  },
  {
    name: 'notifications POST',
    access: 'managers', ok: 201, writesIn: 'target',
    call: (d) => notificationsPOST(send('POST', '/api/notifications', { title: 'Başlık', message: 'Mesaj', assistantId: `user-${p(d)}` })),
  },
  {
    // Marking a notification read: only the person it was sent to.
    name: 'notifications PUT',
    access: 'owner', ok: 200, writesIn: 'target',
    call: (d) => notificationsPUT(send('PUT', '/api/notifications', { notificationId: `note-user-${p(d)}` })),
  },
  {
    // An Ar.Gör asks for a change to their own permanent duties.
    name: 'pending-duty POST (request)',
    access: 'owner', ok: 200, writesIn: 'target',
    call: (d) => pendingDutyPOST(send('POST', '/api/pending-duty', { assistantId: `user-${p(d)}`, changeType: 'add', dutyName: 'Web sitesi' })),
  },
  {
    // A manager edits someone's permanent duty directly.
    name: 'pending-duty POST (direct)',
    access: 'managers', ok: 200, writesIn: 'target',
    call: (d) => pendingDutyPOST(send('POST', '/api/pending-duty', { assistantId: `peer-${p(d)}`, changeType: 'edit', dutyName: 'Yeni ad', dutyId: `duty-peer-${p(d)}`, isDirectAdmin: true })),
  },
  {
    name: 'pending-duty PUT',
    access: 'managers', ok: 200, writesIn: 'target',
    call: (d) => pendingDutyPUT(send('PUT', '/api/pending-duty', { changeId: `change-peer-${p(d)}`, action: 'approve' })),
  },
  {
    name: 'remove-assistant DELETE',
    access: 'managers', ok: 200, writesIn: 'target',
    call: (d) => removeAssistantDELETE(send('DELETE', `/api/remove-assistant?id=peer-${p(d)}`)),
  },
  {
    // A personal page of one Temsilci (same rule as its GET): everyone else gets 404, as if it did not exist.
    // The selected id is not in the plan, so the owner's call is a no-op.
    name: 'reports/fix-plan/apply POST',
    access: (actor) => (actor.user.id === 'admin-gmim' ? 200 : 404), ok: 200, writesIn: 'home', writes: false,
    call: () => fixPlanApplyPOST(send('POST', '/api/reports/fix-plan/apply', { rows: [{ taskId: 'not-in-plan', impactToken: 'a'.repeat(43) }] })),
  },
  {
    name: 'reset-password PUT',
    access: 'managers', ok: 200, writesIn: 'target',
    call: (d) => resetPasswordPUT(send('PUT', '/api/reset-password', { assistantId: `user-${p(d)}`, newPassword: 'gecici-parola' })),
  },
  {
    name: 'reset-period POST',
    access: 'managers', ok: 200, writesIn: 'target',
    call: (d, actor) => resetPeriodPOST(send('POST', '/api/reset-period', { action: 'reset', department: d, confirmation: `${d} SIFIRLA`, currentPassword: actor?.user.id ?? 'x' })),
  },
  {
    // Accepting a supervision duty: the Ar.Gör it is assigned to, or a manager of that department on their behalf (Q3).
    name: 'respond-task PUT',
    access: (actor, d) => (actor.user.role === 'user' ? (actor.user.id === `user-${p(d)}` ? 200 : 403) : actor.user.role === 'dekan' || actor.user.department === d ? 200 : 403),
    ok: 200, writesIn: 'target',
    call: (d) => respondTaskPUT(send('PUT', '/api/respond-task', { taskId: `task-user-sup-${p(d)}`, action: 'accept' })),
  },
  {
    name: 'supervisor-assign POST',
    access: 'managers', ok: 200, writesIn: 'target',
    call: (d) => supervisorAssignPOST(send('POST', '/api/supervisor-assign', { examId: `exam-empty-${p(d)}` })),
  },
  {
    name: 'sync-workbook POST mode=preview',
    access: 'managers', ok: 200, writesIn: 'target',
    call: (d) => syncWorkbookPOST(syncForm(d, 'preview')),
  },
  {
    name: 'sync-workbook POST mode=commit',
    access: 'managers', ok: 200, writesIn: 'target',
    call: (d) => syncWorkbookPOST(syncForm(d, 'commit')),
  },
  {
    // An Ar.Gör reports their own task; a manager assigns one. The target is `user-<department>`.
    name: 'tasks POST',
    access: (actor, d) => (actor.user.role === 'user' ? (actor.user.id === `user-${p(d)}` ? 201 : 403) : actor.user.role === 'dekan' || actor.user.department === d ? 201 : 403),
    ok: 201, writesIn: 'target',
    call: (d) => tasksPOST(send('POST', '/api/tasks', { description: 'Laboratuvar düzeni', date: '2026-11-20', assistantId: `user-${p(d)}`, points: 2 })),
  },
  {
    // Recording a task accepted by phone (Q3): managers of that department for another person only; never Ar.Gör.
    name: 'tasks POST (accepted)',
    access: 'managers', ok: 201, writesIn: 'target',
    call: (d) => tasksPOST(send('POST', '/api/tasks', { description: 'Telefonda kabul edilen görev', date: '2026-11-20', assistantId: `user-${p(d)}`, points: 2, kind: 'accepted' })),
  },
  {
    name: 'toggle-active PUT',
    access: 'managers', ok: 200, writesIn: 'target',
    call: (d) => toggleActivePUT(send('PUT', '/api/toggle-active', { assistantId: `peer-${p(d)}`, isActive: false })),
  },
  {
    name: 'toggle-role PUT',
    access: 'managers', ok: 200, writesIn: 'target',
    call: (d) => toggleRolePUT(send('PUT', '/api/toggle-role', { assistantId: `peer-${p(d)}` })),
  },
  {
    name: 'weekly-schedule POST',
    access: 'managers', ok: 201, writesIn: 'target',
    call: (d) => weeklySchedulePOST(send('POST', '/api/weekly-schedule', { assistantId: `user-${p(d)}`, dayOfWeek: 2, timeSlot: '13:30-15:30', description: 'Ders' })),
  },
  {
    name: 'weekly-schedule DELETE',
    access: 'managers', ok: 200, writesIn: 'target',
    call: (d) => weeklyScheduleDELETE(send('DELETE', `/api/weekly-schedule?id=schedule-user-${p(d)}`)),
  },
]

function expectedStatus(endpoint: Endpoint, actor: Actor, department: Department) {
  if (typeof endpoint.access === 'function') return endpoint.access(actor, department)
  const inDepartment = actor.user.role === 'dekan' || actor.user.department === department
  switch (endpoint.access) {
    case 'self': return endpoint.ok
    case 'owner': return actor.user.id === `user-${p(department)}` ? endpoint.ok : 403
    case 'anyManager': return isManager(actor) ? endpoint.ok : 403
    case 'members': return inDepartment ? endpoint.ok : 403
    case 'managers': return isManager(actor) && inDepartment ? endpoint.ok : 403
  }
}

function strings(value: unknown): string[] {
  if (Array.isArray(value)) return value.flatMap(strings)
  if (value instanceof Date) return []
  if (value && typeof value === 'object') return Object.values(value).flatMap(strings)
  return typeof value === 'string' ? [value] : []
}

function departmentFields(value: unknown): unknown[] {
  if (Array.isArray(value)) return value.flatMap(departmentFields)
  if (!value || typeof value !== 'object' || value instanceof Date) return []
  return Object.entries(value).flatMap(([key, inner]) => (key === 'department' ? [inner] : departmentFields(inner)))
}

// Fixture ids and person names of the department a write must not reach.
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

const departments: Department[] = ['GMIM', 'DUIM']

describe('write authorization matrix (ADR-0002)', () => {
  beforeEach(() => {
    sessionState.current = null
    writes.length = 0
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  describe.each(endpoints.map((endpoint) => [endpoint.name, endpoint] as const))('%s', (_name, endpoint) => {
    it('is 401 when signed out and writes nothing', async () => {
      const response = await endpoint.call('GMIM', null)
      expect(response.status).toBe(401)
      expect(writes).toEqual([])
    })

    const cells = actors.flatMap((actor) => departments.map((department) => [actor.key, department === actor.user.department ? 'own' : 'other', actor, department] as const))
    it.each(cells)('%s, %s department', async (_key, _scope, actor, department) => {
      sessionState.current = actor.user
      const response = await endpoint.call(department, actor)
      const status = expectedStatus(endpoint, actor, department)
      expect(response.status, JSON.stringify(await response.clone().json().catch(() => null))).toBe(status)

      if (status !== endpoint.ok) {
        expect(writes).toEqual([])
        return
      }
      if (endpoint.writes !== false) expect(writes.length).toBeGreaterThan(0)
      const writtenIn = endpoint.writesIn === 'home' ? actor.user.department : department
      const outside = otherDepartmentValues(writtenIn)
      // What is written and where: `data` and `where`, not the `select`/`include` of the answer.
      const args = writes.map((write) => ({ data: (write.args as Row).data, where: (write.args as Row).where }))
      expect(strings(args).filter((value) => outside.has(value))).toEqual([])
      expect(departmentFields(args).filter((value) => value !== writtenIn)).toEqual([])
    })
  })
})

describe('an Ar.Gör cannot act on a colleague in their own department', () => {
  const user = () => actors.find((actor) => actor.key === 'user-gmim')!.user
  beforeEach(() => {
    sessionState.current = user()
    writes.length = 0
  })

  it("respond-task: a colleague's supervision duty is 403", async () => {
    const response = await respondTaskPUT(send('PUT', '/api/respond-task', { taskId: 'task-peer-sup2-gmim', action: 'reject', rejectionReason: 'Raporlu' }))
    expect(response.status).toBe(403)
    expect(writes).toEqual([])
  })

  it("pending-duty: a change to a colleague's duty is 403", async () => {
    const response = await pendingDutyPOST(send('POST', '/api/pending-duty', { assistantId: 'user-gmim', changeType: 'delete', dutyName: 'Laboratuvar sorumlusu', dutyId: 'duty-peer-gmim' }))
    expect(response.status).toBe(403)
    expect(writes).toEqual([])
  })

  it('pending-duty: a request in a colleague\'s name is 403', async () => {
    const response = await pendingDutyPOST(send('POST', '/api/pending-duty', { assistantId: 'peer-gmim', changeType: 'add', dutyName: 'Web sitesi' }))
    expect(response.status).toBe(403)
    expect(writes).toEqual([])
  })

  it('tasks: reporting a task in a colleague\'s name is 403', async () => {
    const response = await tasksPOST(send('POST', '/api/tasks', { description: 'Laboratuvar düzeni', date: '2026-11-20', assistantId: 'peer-gmim', points: 2 }))
    expect(response.status).toBe(403)
    expect(writes).toEqual([])
  })

  it("notifications: marking a colleague's notification read is 403", async () => {
    const response = await notificationsPUT(send('PUT', '/api/notifications', { notificationId: 'note-peer-gmim' }))
    expect(response.status).toBe(403)
    expect(writes).toEqual([])
  })

  it('notifications: "mark all read" touches only their own notifications', async () => {
    const response = await notificationsPUT(send('PUT', '/api/notifications', { markAllRead: true }))
    expect(response.status).toBe(200)
    expect(writes).toEqual([expect.objectContaining({ model: 'notification', method: 'updateMany', args: expect.objectContaining({ where: { assistantId: 'user-gmim', isRead: false } }) })])
  })

  it('change-password: changes only their own account, whatever the body says', async () => {
    const response = await changePasswordPUT(send('PUT', '/api/change-password', { currentPassword: 'user-gmim', newPassword: 'yeni-parola', assistantId: 'peer-gmim' }))
    expect(response.status).toBe(200)
    expect(writes.map((write) => (write.args as { where: Row }).where)).toEqual([{ id: 'user-gmim' }])
  })

  it('change-password: a wrong current password is 401 and writes nothing', async () => {
    const response = await changePasswordPUT(send('PUT', '/api/change-password', { currentPassword: 'peer-gmim', newPassword: 'yeni-parola' }))
    expect(response.status).toBe(401)
    expect(writes).toEqual([])
  })
})

describe('approve-task batch across departments (D4)', () => {
  beforeEach(() => { writes.length = 0 })
  it('rejects the whole batch if one task belongs to another department (admin)', async () => {
    sessionState.current = actors.find((actor) => actor.key === 'admin-gmim')!.user
    const response = await approveTaskPUT(send('PUT', '/api/approve-task', { taskIds: ['task-user-pending-gmim', 'task-user-pending-duim'], action: 'approve' }))
    expect(response.status).toBe(403)
    expect(writes).toEqual([])
  })
})

describe('a manager cannot reach the other department through the body', () => {
  const admin = () => actors.find((actor) => actor.key === 'admin-gmim')!.user
  beforeEach(() => {
    sessionState.current = admin()
    writes.length = 0
  })

  it('reset-period: a wrong current password is 401 and writes nothing', async () => {
    const response = await resetPeriodPOST(send('POST', '/api/reset-period', { action: 'reset', department: 'GMIM', confirmation: 'GMIM SIFIRLA', currentPassword: 'peer-gmim' }))
    expect(response.status).toBe(401)
    expect(writes).toEqual([])
  })

  // K02: carrying totals into a new period never takes points from the body, which may be stale or edited.
  it('reset-period: carrying over ignores totals sent in the body and writes no points', async () => {
    const before = visibilityTables.researchAssistant.map((row) => [row.id, row.totalPoints])
    const response = await resetPeriodPOST(send('POST', '/api/reset-period', {
      action: 'archive', department: 'GMIM', confirmation: 'GMIM TAŞI', currentPassword: 'admin-gmim',
      carryOverPoints: { 'user-gmim': 999, 'peer-gmim': 0, 'user-duim': 999 },
    }))
    expect(response.status).toBe(200)
    expect(writes.filter((write) => write.model === 'researchAssistant')).toEqual([])
    expect(visibilityTables.researchAssistant.map((row) => [row.id, row.totalPoints])).toEqual(before)
    expect(writes.length).toBeGreaterThan(0)
    expect(writes.every((write) => JSON.stringify(write.args).includes('GMIM'))).toBe(true)
  })

  it('exam-supervisors: a person of the other department cannot be put on an own-department exam', async () => {
    const response = await examSupervisorsPOST(send('POST', '/api/exam-supervisors', { examId: 'exam-empty-gmim', assistantId: 'user-duim', confirm: true }))
    expect(response.status).toBe(400)
    expect(writes).toEqual([])
  })

  it('exam-supervisors PUT: a person of the other department cannot replace a supervisor of an own-department exam', async () => {
    const response = await examSupervisorsPUT(send('PUT', '/api/exam-supervisors', { examId: 'exam-shared-gmim', fromAssistantId: 'peer-gmim', toAssistantId: 'user-duim', confirm: true }))
    expect(response.status).toBe(400)
    expect(writes).toEqual([])
  })

  it('exams PATCH: a department in the body does not move the exam', async () => {
    const response = await examPATCH(send('PATCH', '/api/exams/exam-shared-gmim', { classroom: 'D-202', department: 'DUIM', expectedUpdatedAt: examVersion }), examParams('exam-shared-gmim'))
    expect(response.status).toBe(200)
    expect(writes.filter((write) => write.model === 'exam').map((write) => (write.args as { data: Row }).data)).toEqual([expect.not.objectContaining({ department: expect.anything() })])
  })

  it('exams PATCH and barem POST: a stale version is 409 and writes nothing', async () => {
    const stale = '2024-01-01T00:00:00.000Z'
    expect((await examPATCH(send('PATCH', '/api/exams/exam-shared-gmim', { classroom: 'D-202', expectedUpdatedAt: stale }), examParams('exam-shared-gmim'))).status).toBe(409)
    expect((await examBaremPOST(send('POST', '/api/exams/exam-shared-gmim/barem', { categoryId: 'cat-general', expectedUpdatedAt: stale, impactToken: 'a'.repeat(43) }), examParams('exam-shared-gmim'))).status).toBe(409)
    expect(writes).toEqual([])
  })
})

// Account management by rank (ADR-0002 addendum 2026-12-01, spec §5 decision 17): dekan > baskan > admin > user.
// Resetting a password or setting someone passive needs a strictly higher rank than the target's; a reset of a
// higher or equal account would let the caller sign in as it. Own password goes through change-password.
type AccountCase = [actor: string, target: string]
const refusedAccounts: AccountCase[] = [
  ['admin-gmim', 'dekan'], ['admin-gmim', 'baskan-gmim'], ['admin-gmim', 'admin-gmim'],
  ['baskan-gmim', 'dekan'], ['baskan-gmim', 'baskan-gmim'],
  ['dekan', 'dekan'],
]
const allowedAccounts: AccountCase[] = [
  ['admin-gmim', 'user-gmim'], ['admin-gmim', 'passive-gmim'],
  ['baskan-gmim', 'admin-gmim'], ['baskan-gmim', 'user-gmim'],
  ['dekan', 'baskan-gmim'], ['dekan', 'baskan-duim'], ['dekan', 'admin-duim'], ['dekan', 'user-gmim'],
]
// A second Temsilci in the same department, so Temsilci → Temsilci is a different person.
const otherAdmin = { id: 'admin2-gmim', role: 'admin' }

describe('managing an account needs a higher rank than the account (decision 17)', () => {
  const as = (id: string) => {
    sessionState.current = actors.find((actor) => actor.key === id)!.user
    writes.length = 0
  }
  const resetPassword = (target: string) => resetPasswordPUT(send('PUT', '/api/reset-password', { assistantId: target, newPassword: 'gecici-parola' }))
  const setPassive = (target: string) => toggleActivePUT(send('PUT', '/api/toggle-active', { assistantId: target, isActive: false }))

  it.each(refusedAccounts)('%s cannot reset the password of %s', async (actor, target) => {
    as(actor)
    expect((await resetPassword(target)).status).toBe(403)
    expect(writes).toEqual([])
  })

  it.each(refusedAccounts)('%s cannot set %s passive', async (actor, target) => {
    as(actor)
    expect((await setPassive(target)).status).toBe(403)
    expect(writes).toEqual([])
  })

  it.each(allowedAccounts)('%s can reset the password of %s', async (actor, target) => {
    as(actor)
    expect((await resetPassword(target)).status).toBe(200)
    expect(writes.length).toBeGreaterThan(0)
  })

  it.each(allowedAccounts)('%s can set %s passive', async (actor, target) => {
    as(actor)
    expect((await setPassive(target)).status).toBe(200)
    expect(writes.length).toBeGreaterThan(0)
  })

  it('a Temsilci cannot reset the password of another Temsilci or set them passive', async () => {
    visibilityTables.researchAssistant.push({ ...visibilityTables.researchAssistant.find((row) => row.id === 'admin-gmim')!, ...otherAdmin, email: 'admin2@example.test' })
    try {
      as('admin-gmim')
      expect((await resetPassword(otherAdmin.id)).status).toBe(403)
      expect((await setPassive(otherAdmin.id)).status).toBe(403)
      expect(writes).toEqual([])
    } finally {
      visibilityTables.researchAssistant.pop()
    }
  })

  // Decision 21, loosened 2026-12-03 (ADR-0002 madde 9): a Temsilci may take the role off another Temsilci; password
  // reset and passive stay rank-bound (the test above).
  it('a Temsilci can demote another Temsilci (decision 21, loosened)', async () => {
    visibilityTables.researchAssistant.push({ ...visibilityTables.researchAssistant.find((row) => row.id === 'admin-gmim')!, ...otherAdmin, email: 'admin2@example.test' })
    try {
      as('admin-gmim')
      expect((await toggleRolePUT(send('PUT', '/api/toggle-role', { assistantId: otherAdmin.id }))).status).toBe(200)
      as('baskan-gmim')
      expect((await toggleRolePUT(send('PUT', '/api/toggle-role', { assistantId: otherAdmin.id }))).status).toBe(200)
      as('admin-gmim')
      expect((await toggleRolePUT(send('PUT', '/api/toggle-role', { assistantId: 'user-gmim' }))).status).toBe(200)
    } finally {
      visibilityTables.researchAssistant.pop()
    }
  })

  it.each(['dekan', 'baskan-gmim'])('a Temsilci still cannot change the role of %s', async (id) => {
    as('admin-gmim')
    expect((await toggleRolePUT(send('PUT', '/api/toggle-role', { assistantId: id }))).status).toBe(400)
    expect(writes).toEqual([])
  })

  it.each(['dekan', 'baskan-gmim', 'admin-gmim'])('a Temsilci still cannot remove %s', async (id) => {
    as('admin-gmim')
    expect((await removeAssistantDELETE(send('DELETE', `/api/remove-assistant?id=${id}`))).status).toBe(400)
    expect(writes).toEqual([])
  })
})
