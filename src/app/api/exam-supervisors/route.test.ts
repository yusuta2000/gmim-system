import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/db', () => {
  const db = {
    exam: { findUnique: vi.fn(), findMany: vi.fn(), update: vi.fn(), updateMany: vi.fn() },
    researchAssistant: { findUnique: vi.fn(), findMany: vi.fn(), update: vi.fn() },
    examSupervisor: { create: vi.fn(), deleteMany: vi.fn() },
    pointCategory: { findFirst: vi.fn(), findMany: vi.fn() },
    task: { findFirst: vi.fn(), findMany: vi.fn(), create: vi.fn(), deleteMany: vi.fn() },
    notification: { create: vi.fn() },
    $transaction: vi.fn(),
    $queryRaw: vi.fn(),
  }
  db.$transaction.mockImplementation(async (fn: (tx: typeof db) => unknown) => fn(db))
  return { db }
})

vi.mock('@/lib/email', () => ({ sendEmail: vi.fn() }))

vi.mock('@/lib/auth/session', () => {
  class UnauthenticatedError extends Error {
    constructor() {
      super('UNAUTHENTICATED')
    }
  }
  return { requireSession: vi.fn(), UnauthenticatedError }
})

import { db } from '@/lib/db'
import { requireSession } from '@/lib/auth/session'
import { sendEmail } from '@/lib/email'
import { GET as getDuties, POST as addSupervisor, DELETE as removeSupervisor, PUT as replaceSupervisor } from '@/app/api/exam-supervisors/route'
import type { SessionUser } from '@/lib/auth/session-repository'
import { createFakeDb } from '@/test/apply-where'

type Fn = ReturnType<typeof vi.fn>
const exam = db.exam as unknown as { findUnique: Fn; findMany: Fn; update: Fn; updateMany: Fn }
const researchAssistant = db.researchAssistant as unknown as { findUnique: Fn; findMany: Fn; update: Fn }
const examSupervisor = db.examSupervisor as unknown as { create: Fn; deleteMany: Fn }
const task = db.task as unknown as { findFirst: Fn; findMany: Fn; create: Fn; deleteMany: Fn }
const notification = db.notification as unknown as { create: Fn }
const pointCategory = db.pointCategory as unknown as { findFirst: Fn; findMany: Fn }
const queryRaw = (db as unknown as { $queryRaw: Fn }).$queryRaw
const requireSessionMock = requireSession as unknown as Fn

const adminUser: SessionUser = { id: 'admin-1', role: 'admin', department: 'GMIM' }
const otherAdmin: SessionUser = { id: 'admin-2', role: 'admin', department: 'DUIM' }
const dekanUser: SessionUser = { id: 'dekan-1', role: 'dekan', department: 'GMIM' }
const regularUser: SessionUser = { id: 'user-1', role: 'user', department: 'GMIM' }

const lockedExam = {
  id: 'exam-1',
  department: 'GMIM',
  courseCode: 'ERS 1',
  courseName: 'Engine Room Simulator',
  date: new Date('2026-12-02T00:00:00.000Z'),
  day: 'Çarşamba',
  timeSlot: '16:30-17:00',
  requiredSupervisors: 2,
  supervisors: [
    { id: 's-1', examId: 'exam-1', assistantId: 'assistant-1' },
    { id: 's-2', examId: 'exam-1', assistantId: 'assistant-2' },
  ],
}
const person = (id: string, extra: Record<string, unknown> = {}) => ({
  id, name: `Name ${id}`, email: `${id}@example.com`, role: 'user', isActive: true, department: 'GMIM', ...extra,
})
function respondWithCandidate(extra: Record<string, unknown>) {
  researchAssistant.findUnique.mockImplementation(async ({ where }: { where: { id: string; department: string; isActive: boolean; role: { in: string[] } } }) => {
    const candidate = person(where.id, extra)
    return candidate.department === where.department && candidate.isActive === where.isActive && where.role.in.includes(candidate.role)
      ? candidate
      : null
  })
}
const duty = (id: string, assistantId: string, status: string, extra: Record<string, unknown> = {}) => ({
  id, assistantId, status, points: 4, source: 'auto_assigned', notes: '[SINAV] exam-1', description: 'Gözetmenlik: ERS 1 - Engine Room Simulator',
  categoryId: 'cat-weekday', category: { name: 'Gözetmenlik (1 sınav)' }, assistant: person(assistantId), ...extra,
})
const duties = [
  duty('t-accepted', 'assistant-1', 'approved'),
  duty('t-pending', 'assistant-2', 'assigned'),
  // The incoming person's other exam on the same day.
  duty('t-busy', 'assistant-4', 'assigned', { notes: '[SINAV] exam-9', description: 'Gözetmenlik: XYZ 2 - Other', hoursWorked: '09:00-10:00' }),
]

// Answers task.findMany like the database would for the duty queries these routes make.
function serveTasks(rows: Array<Record<string, unknown>>) {
  task.findMany.mockImplementation(async (args: { where?: { status?: { not?: string }; notes?: { startsWith?: string }; assistantId?: string | { in: string[] } } }) => {
    const where = args?.where ?? {}
    return rows.filter((row) => (!where.status?.not || row.status !== where.status.not)
      && (!where.notes?.startsWith || String(row.notes).startsWith(where.notes.startsWith))
      && (!where.assistantId || (typeof where.assistantId === 'string' ? row.assistantId === where.assistantId : where.assistantId.in.includes(String(row.assistantId)))))
  })
}

beforeEach(() => {
  vi.clearAllMocks()
  queryRaw.mockResolvedValue([])
  exam.findUnique.mockResolvedValue(lockedExam)
  exam.findMany.mockResolvedValue([])
  researchAssistant.findUnique.mockImplementation(async ({ where }: { where: { id: string } }) => person(where.id))
  researchAssistant.findMany.mockResolvedValue([])
  task.deleteMany.mockResolvedValue({ count: 1 })
  examSupervisor.deleteMany.mockResolvedValue({ count: 1 })
  task.findFirst.mockResolvedValue({ number: 7 })
  task.create.mockResolvedValue({ id: 't-new' })
  pointCategory.findFirst.mockResolvedValue({ id: 'cat-weekday', name: 'Gözetmenlik (1 sınav)', points: 4 })
  pointCategory.findMany.mockResolvedValue([{ id: 'cat-weekday', name: 'Gözetmenlik (1 sınav)', points: 4 }])
  serveTasks(duties)
  requireSessionMock.mockResolvedValue(adminUser)
})

const lockCalls = () => queryRaw.mock.calls.filter(([sql]) => String((sql as string[]).join('?')).includes('FOR UPDATE'))
const noWrites = () => {
  expect(task.deleteMany).not.toHaveBeenCalled()
  expect(examSupervisor.deleteMany).not.toHaveBeenCalled()
  expect(researchAssistant.update).not.toHaveBeenCalled()
  expect(notification.create).not.toHaveBeenCalled()
}

describe('GET /api/exam-supervisors', () => {
  it.each(['assigned', 'approved'])('uses the exact live exam for a %s linked duty and scopes the other records', async (status) => {
    const candidate = 'assistant-3'
    const nextDay = new Date('2026-12-03T00:00:00.000Z')
    const liveExam = { ...lockedExam, id: 'exam-10', timeSlot: '11:00-13:00' }
    const fake = createFakeDb({
      exam: [
        lockedExam, liveExam,
        { ...lockedExam, id: 'task-only', timeSlot: '16:00-17:00' },
        { ...lockedExam, id: 'moved-away', date: nextDay },
        { ...lockedExam, id: 'other-department', department: 'DUIM' },
        { ...lockedExam, id: 'legacy', timeSlot: '14:00-15:00' },
        { ...lockedExam, id: 'declined' },
      ],
      examSupervisor: [
        { examId: liveExam.id, assistantId: candidate },
        { examId: 'legacy', assistantId: candidate },
        { examId: 'declined', assistantId: candidate },
        { examId: 'other-department', assistantId: candidate },
        { examId: 'legacy', assistantId: 'assistant-duim' },
      ],
      researchAssistant: [person(candidate), person('assistant-duim', { department: 'DUIM' }), person('assistant-inactive', { isActive: false })],
      task: [
        // Copied date and time are stale. The live exam controls both.
        duty('live', candidate, status, { date: nextDay, hoursWorked: '06:00-08:00', notes: '[SINAV] exam-10\r\nEk not' }),
        duty('active-task-only', candidate, status, { date: nextDay, hoursWorked: '06:00-08:00', notes: '[SINAV] task-only' }),
        duty('own', candidate, 'approved', { date: lockedExam.date, hoursWorked: '05:00-06:00' }),
        duty('other-day', candidate, 'approved', { date: lockedExam.date, notes: '[SINAV] moved-away' }),
        duty('other-department', candidate, 'approved', { date: lockedExam.date, notes: '[SINAV] other-department' }),
        duty('declined', candidate, 'rejected', { date: lockedExam.date, notes: '[SINAV] declined' }),
        duty('orphan', candidate, 'approved', { date: lockedExam.date, hoursWorked: '07:00-08:00', notes: '[SINAV] missing' }),
        duty('ordinary', candidate, 'approved', { date: lockedExam.date, source: 'external', description: 'Toplantı', categoryId: null }),
        duty('external-supervision', candidate, 'approved', { date: lockedExam.date, hoursWorked: '09:00-10:00', source: 'external' }),
        duty('non-candidate', 'assistant-inactive', 'approved', { date: lockedExam.date, hoursWorked: '03:00-04:00', notes: null }),
      ],
    })
    exam.findUnique.mockImplementation(fake.exam.findUnique)
    exam.findMany.mockImplementation(fake.exam.findMany)
    researchAssistant.findMany.mockImplementation(fake.researchAssistant.findMany)
    task.findMany.mockImplementation(fake.task.findMany)
    const request = () => new Request('http://localhost/api/exam-supervisors?examId=exam-1')
    const response = await getDuties(request())

    expect(response.status).toBe(200)
    const body = await response.json()
    expect(body).toEqual(expect.arrayContaining([
      { assistantId: candidate, timeSlot: '07:00-08:00' },
      { assistantId: candidate, timeSlot: '09:00-10:00' },
      { assistantId: candidate, timeSlot: '11:00-13:00' },
      { assistantId: candidate, timeSlot: '14:00-15:00' },
      { assistantId: candidate, timeSlot: '16:00-17:00' },
    ]))
    expect(body).toHaveLength(5)
    requireSessionMock.mockResolvedValue(regularUser)
    expect((await getDuties(request())).status).toBe(403)
    requireSessionMock.mockResolvedValue(otherAdmin)
    expect((await getDuties(request())).status).toBe(403)
  })

  it('does not link an ordinary task to this exam by the exam marker in its note', async () => {
    const candidate = 'assistant-3'
    const fake = createFakeDb({
      exam: [lockedExam],
      examSupervisor: [],
      researchAssistant: [person(candidate)],
      task: [duty('manual', candidate, 'approved', { source: 'manual', date: lockedExam.date, hoursWorked: '15:00-16:00', notes: '[SINAV] exam-1' })],
    })
    exam.findUnique.mockImplementation(fake.exam.findUnique)
    exam.findMany.mockImplementation(fake.exam.findMany)
    researchAssistant.findMany.mockImplementation(fake.researchAssistant.findMany)
    task.findMany.mockImplementation(fake.task.findMany)

    const response = await getDuties(new Request('http://localhost/api/exam-supervisors?examId=exam-1'))
    expect(await response.json()).toEqual([{ assistantId: candidate, timeSlot: '15:00-16:00' }])
  })
})

describe('POST /api/exam-supervisors', () => {
  const add = () => addSupervisor(new Request('http://localhost/api/exam-supervisors', {
    method: 'POST',
    body: JSON.stringify({ examId: 'exam-1', assistantId: 'assistant-3', confirm: true }),
  }))

  it.each([
    ['at capacity', lockedExam],
    ['above capacity', { ...lockedExam, requiredSupervisors: 1 }],
  ])('allows assigning a supervisor to a full exam (%s) under the lock without changing requiredSupervisors', async (_label, fullExam) => {
    exam.findUnique.mockResolvedValue(fullExam)

    const response = await add()

    expect(response.status).toBe(201)
    expect(lockCalls()).toHaveLength(1)
    expect(queryRaw.mock.invocationCallOrder[0]).toBeLessThan(exam.findUnique.mock.invocationCallOrder[0])
    expect(examSupervisor.create).toHaveBeenCalledTimes(1)
    expect(task.create).toHaveBeenCalledTimes(1)
    expect(notification.create).toHaveBeenCalledTimes(1)
    expect(sendEmail).toHaveBeenCalledTimes(1)
    expect(exam.update).not.toHaveBeenCalled()
    expect(exam.updateMany).not.toHaveBeenCalled()
  })

  it('rejects assigning a person who is already a supervisor on the exam', async () => {
    const response = await addSupervisor(new Request('http://localhost/api/exam-supervisors', {
      method: 'POST',
      body: JSON.stringify({ examId: 'exam-1', assistantId: 'assistant-1', confirm: true }),
    }))

    expect(response.status).toBe(409)
    expect(await response.json()).toEqual({ error: 'CONFLICT', message: 'Name assistant-1 zaten bu sınavın gözetmeni' })
    expect(examSupervisor.create).not.toHaveBeenCalled()
    expect(task.create).not.toHaveBeenCalled()
    noWrites()
  })

  it('refuses an Ar.Gör and a manager of the other department, writing nothing', async () => {
    requireSessionMock.mockResolvedValue(regularUser)
    expect((await add()).status).toBe(403)

    requireSessionMock.mockResolvedValue(otherAdmin)
    expect((await add()).status).toBe(403)
    expect(examSupervisor.create).not.toHaveBeenCalled()
    expect(task.create).not.toHaveBeenCalled()
    expect(sendEmail).not.toHaveBeenCalled()
    noWrites()
  })

  it('warns about a same-day duty visible to the assignment transaction before writing', async () => {
    serveTasks([])
    const tx = {
      ...db,
      exam: { findUnique: vi.fn().mockResolvedValue({ ...lockedExam, requiredSupervisors: 3 }), findMany: vi.fn().mockResolvedValue([]) },
      task: { ...task, findMany: vi.fn().mockResolvedValue([duties[2]]) },
    }
    vi.mocked(db.$transaction).mockImplementationOnce(async (fn) => fn(tx as unknown as typeof db))

    const response = await addSupervisor(new Request('http://localhost/api/exam-supervisors', {
      method: 'POST',
      body: JSON.stringify({ examId: 'exam-1', assistantId: 'assistant-4' }),
    }))

    expect(response.status).toBe(409)
    expect(await response.json()).toMatchObject({ error: 'CONFIRM_REQUIRED', sameCourse: false })
    expect(examSupervisor.create).not.toHaveBeenCalled()
    expect(task.create).not.toHaveBeenCalled()
    expect(notification.create).not.toHaveBeenCalled()
    expect(sendEmail).not.toHaveBeenCalled()
    expect(sendEmail).not.toHaveBeenCalled()
  })

  it('asks before adding a person with only a same-day legacy supervisor assignment', async () => {
    exam.findUnique.mockResolvedValue({ ...lockedExam, requiredSupervisors: 3, timeSlot: '10:00-12:00' })
    exam.findMany.mockResolvedValue([{
      ...lockedExam, id: 'exam-10', timeSlot: '11:00-13:00', courseCode: 'ERS 2',
      supervisors: [{ examId: 'exam-10', assistantId: 'assistant-3' }],
    }])
    const assign = (confirm?: boolean) => addSupervisor(new Request('http://localhost/api/exam-supervisors', {
      method: 'POST', body: JSON.stringify({ examId: 'exam-1', assistantId: 'assistant-3', confirm }),
    }))

    const first = await assign()
    expect(first.status).toBe(409)
    expect(await first.json()).toMatchObject({ error: 'CONFIRM_REQUIRED', message: expect.stringContaining('11:00-13:00') })
    expect(examSupervisor.create).not.toHaveBeenCalled()
    expect(task.create).not.toHaveBeenCalled()
    expect(notification.create).not.toHaveBeenCalled()

    expect((await assign(true)).status).toBe(201)
    expect(examSupervisor.create).toHaveBeenCalledTimes(1)
    expect(task.create).toHaveBeenCalledTimes(1)
    expect(notification.create).toHaveBeenCalledTimes(1)
    expect(sendEmail).toHaveBeenCalledTimes(1)
  })

  it('rejects a second active duty even without a supervisor row', async () => {
    exam.findUnique.mockResolvedValue({ ...lockedExam, requiredSupervisors: 3 })
    serveTasks([...duties, duty('t-orphan', 'assistant-3', 'approved')])

    const response = await add()

    expect(response.status).toBe(409)
    expect(await response.json()).toEqual({ error: 'CONFLICT', message: 'Bu kişinin bu sınavda zaten gözetmenlik görevi var' })
    expect(lockCalls()).toHaveLength(1)
    expect(queryRaw.mock.invocationCallOrder[0]).toBeLessThan(task.findMany.mock.invocationCallOrder[0])
    expect(examSupervisor.create).not.toHaveBeenCalled()
    expect(task.create).not.toHaveBeenCalled()
    noWrites()
  })

  it('allows reassignment when the only prior duty was rejected', async () => {
    exam.findUnique.mockResolvedValue({ ...lockedExam, requiredSupervisors: 3 })
    serveTasks([...duties, duty('t-rejected', 'assistant-3', 'rejected')])

    expect((await add()).status).toBe(201)
    expect(task.create).toHaveBeenCalledTimes(1)
  })

  // DESIGN.md "Tarih tek biçim" and the mail rule under "Gelen kutusu ve odak kartı": the subject names the work and its
  // time, the notification and the mail write the exam day as "2 Ara 2026 Çar", and the mail's one link is "Görevi aç".
  it('names the exam and its time in the mail subject and writes its day in the one date format', async () => {
    exam.findUnique.mockResolvedValue({ ...lockedExam, requiredSupervisors: 3 })

    expect((await add()).status).toBe(201)
    expect(notification.create).toHaveBeenCalledWith({ data: expect.objectContaining({ message: expect.stringContaining('Tarih: 2 Ara 2026 Çar, Saat: 16:30-17:00') }) })
    expect(sendEmail).toHaveBeenCalledWith(
      expect.any(String),
      'Gözetmenlik: ERS 1, 2 Ara 2026 Çar 16:30-17:00',
      expect.stringContaining('Tarih: 2 Ara 2026 Çar'),
      expect.objectContaining({ linkLabel: 'Görevi aç' }),
    )
  })
})

describe('DELETE /api/exam-supervisors', () => {
  const remove = (query = 'examId=exam-1&assistantId=assistant-1') => removeSupervisor(
    new Request(`http://localhost/api/exam-supervisors?${query}`, { method: 'DELETE' }),
  )

  it('refuses an Ar.Gör and a manager of the other department, writing nothing', async () => {
    requireSessionMock.mockResolvedValue(regularUser)
    expect((await remove()).status).toBe(403)

    requireSessionMock.mockResolvedValue(otherAdmin)
    expect((await remove()).status).toBe(403)
    noWrites()
  })

  it('lets the dekan remove a supervisor in either department', async () => {
    requireSessionMock.mockResolvedValue(dekanUser)
    expect((await remove()).status).toBe(200)

    exam.findUnique.mockResolvedValue({ ...lockedExam, department: 'DUIM' })
    researchAssistant.findUnique.mockImplementation(async ({ where }: { where: { id: string } }) => person(where.id, { department: 'DUIM' }))
    expect((await remove()).status).toBe(200)
  })

  it('answers 400 without an exam or a person and 404 for an unknown exam', async () => {
    expect((await remove('examId=exam-1')).status).toBe(400)
    exam.findUnique.mockResolvedValue(null)
    expect((await remove()).status).toBe(404)
    noWrites()
  })

  it('locks the exam row before reading it', async () => {
    await remove()

    expect(lockCalls()).toHaveLength(1)
    expect(lockCalls()[0]).toContain('exam-1')
    expect(queryRaw.mock.invocationCallOrder[0]).toBeLessThan(exam.findUnique.mock.invocationCallOrder[0])
  })

  it('takes the points back from an accepted supervisor and frees the slot (kabul 7)', async () => {
    const response = await remove('examId=exam-1&assistantId=assistant-1')
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body).toEqual({ message: 'Name assistant-1 gözetmenlikten çıkarıldı · 4 puan düşürüldü', pointsRemoved: 4 })
    expect(task.deleteMany).toHaveBeenCalledWith({ where: { id: 't-accepted', status: 'approved', points: 4 } })
    expect(researchAssistant.update).toHaveBeenCalledWith({ where: { id: 'assistant-1' }, data: { totalPoints: { decrement: 4 } } })
    expect(examSupervisor.deleteMany).toHaveBeenCalledWith({ where: { examId: 'exam-1', assistantId: 'assistant-1' } })
    expect(notification.create).toHaveBeenCalledWith({ data: expect.objectContaining({ title: 'Gözetmenlik Kaldırıldı', assistantId: 'assistant-1', message: expect.stringContaining('4 puan düşürüldü') }) })
  })

  it('leaves the points alone when the removed supervisor had not accepted (kabul 7)', async () => {
    const response = await remove('examId=exam-1&assistantId=assistant-2')

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ message: 'Name assistant-2 gözetmenlikten çıkarıldı', pointsRemoved: 0 })
    expect(researchAssistant.update).not.toHaveBeenCalled()
    expect(examSupervisor.deleteMany).toHaveBeenCalledWith({ where: { examId: 'exam-1', assistantId: 'assistant-2' } })
  })

  it('answers 409 and keeps the points when the duty changed after it was read (kabul 9a)', async () => {
    task.deleteMany.mockResolvedValue({ count: 0 })

    const response = await remove('examId=exam-1&assistantId=assistant-1')

    expect(response.status).toBe(409)
    expect(await response.json()).toMatchObject({ error: 'CONFLICT' })
    expect(researchAssistant.update).not.toHaveBeenCalled()
    expect(notification.create).not.toHaveBeenCalled()
  })

  it('returns the same 404 for a missing person and a non-supervisor', async () => {
    serveTasks([])
    examSupervisor.deleteMany.mockResolvedValue({ count: 0 })

    const response = await remove('examId=exam-1&assistantId=assistant-9')

    researchAssistant.findUnique.mockResolvedValueOnce(null)
    const missing = await remove('examId=exam-1&assistantId=assistant-9')

    expect(response.status).toBe(404)
    expect(missing.status).toBe(404)
    const expected = { error: 'NOT_FOUND', message: 'Bu kişi bu sınavın gözetmeni değil' }
    expect(await response.json()).toEqual(expected)
    expect(await missing.json()).toEqual(expected)
    expect(notification.create).not.toHaveBeenCalled()
  })

  it('returns only the name of the person, no contact details', async () => {
    const response = await remove()

    expect(JSON.stringify(await response.json())).not.toMatch(/email|@example\.com/)
    expect(sendEmail).not.toHaveBeenCalled()
  })
})

describe('PUT /api/exam-supervisors', () => {
  const replace = (body: unknown) => replaceSupervisor(
    new Request('http://localhost/api/exam-supervisors', { method: 'PUT', body: JSON.stringify(body) }),
  )
  const swap = { examId: 'exam-1', fromAssistantId: 'assistant-1', toAssistantId: 'assistant-3' }
  const noAddition = () => {
    expect(examSupervisor.create).not.toHaveBeenCalled()
    expect(task.create).not.toHaveBeenCalled()
  }

  it('refuses an Ar.Gör and a manager of the other department, writing nothing', async () => {
    requireSessionMock.mockResolvedValue(regularUser)
    expect((await replace(swap)).status).toBe(403)

    requireSessionMock.mockResolvedValue(otherAdmin)
    expect((await replace(swap)).status).toBe(403)
    noWrites()
    noAddition()
    expect(sendEmail).not.toHaveBeenCalled()
  })

  it('lets the dekan replace a supervisor in either department', async () => {
    requireSessionMock.mockResolvedValue(dekanUser)
    expect((await replace(swap)).status).toBe(200)

    exam.findUnique.mockResolvedValue({ ...lockedExam, department: 'DUIM' })
    researchAssistant.findUnique.mockImplementation(async ({ where }: { where: { id: string } }) => person(where.id, { department: 'DUIM' }))
    expect((await replace(swap)).status).toBe(200)
  })

  it('answers 400 for an incomplete body', async () => {
    expect((await replace({ examId: 'exam-1', fromAssistantId: 'assistant-1' })).status).toBe(400)
    noWrites()
  })

  it('refuses a candidate of another department with 400 and writes nothing', async () => {
    respondWithCandidate({ department: 'DUIM' })

    const response = await replace(swap)

    expect(response.status).toBe(400)
    noWrites()
    noAddition()
    expect(sendEmail).not.toHaveBeenCalled()
  })

  it.each([
    ['inactive', { isActive: false }],
    ['without a supervising role', { role: 'baskan' }],
  ])('refuses a candidate who is %s', async (_label, extra) => {
    respondWithCandidate(extra)

    expect((await replace(swap)).status).toBe(400)
    noWrites()
    noAddition()
  })

  it('returns CONFLICT when the replacement is already a supervisor', async () => {
    const response = await replace({ ...swap, toAssistantId: 'assistant-2' })

    expect(response.status).toBe(409)
    expect(await response.json()).toMatchObject({ error: 'CONFLICT' })
    noWrites()
    noAddition()
  })

  it('refuses a replacement with an active duty before any writes', async () => {
    serveTasks([...duties, duty('t-orphan', 'assistant-3', 'assigned')])

    const response = await replace(swap)

    expect(response.status).toBe(409)
    expect(await response.json()).toEqual({ error: 'CONFLICT', message: 'Bu kişinin bu sınavda zaten gözetmenlik görevi var' })
    noWrites()
    noAddition()
  })

  it('answers 404 when the person to remove is not on the exam', async () => {
    const response = await replace({ ...swap, fromAssistantId: 'assistant-9' })

    expect(response.status).toBe(404)
    noWrites()
    noAddition()
  })

  it('locks the exam row before reading it', async () => {
    await replace(swap)

    expect(lockCalls()).toHaveLength(1)
    expect(queryRaw.mock.invocationCallOrder[0]).toBeLessThan(exam.findUnique.mock.invocationCallOrder[0])
  })

  it('asks for confirmation when the new person has another exam that day, then goes through with confirm (kabul 9)', async () => {
    const warned = await replace({ ...swap, toAssistantId: 'assistant-4' })
    const body = await warned.json()

    expect(warned.status).toBe(409)
    expect(body).toMatchObject({ error: 'CONFIRM_REQUIRED', sameCourse: false })
    expect(body.message).toContain('2. sınavı olacak')
    noWrites()
    noAddition()

    const confirmed = await replace({ ...swap, toAssistantId: 'assistant-4', confirm: true })

    expect(confirmed.status).toBe(200)
    expect(examSupervisor.create).toHaveBeenCalledWith({ data: { examId: 'exam-1', assistantId: 'assistant-4' } })
  })

  it('warns once for a legacy assignment with a linked duty and only writes the confirmed replacement', async () => {
    exam.findMany.mockResolvedValue([{
      ...lockedExam, id: 'exam-10', timeSlot: '11:00-13:00', courseCode: 'ERS 2',
      supervisors: [{ examId: 'exam-10', assistantId: 'assistant-3' }],
    }])
    serveTasks([...duties, duty('t-linked', 'assistant-3', 'approved', { notes: '[SINAV] exam-10', hoursWorked: '08:00-10:00' })])

    const first = await replace(swap)
    expect(first.status).toBe(409)
    expect(await first.json()).toMatchObject({ error: 'CONFIRM_REQUIRED', message: expect.stringMatching(/2\. sınavı.*11:00-13:00/) })
    noWrites()
    noAddition()
    expect(sendEmail).not.toHaveBeenCalled()

    expect((await replace({ ...swap, confirm: true })).status).toBe(200)
    expect(examSupervisor.create).toHaveBeenCalledTimes(1)
    expect(task.create).toHaveBeenCalledTimes(1)
    expect(notification.create).toHaveBeenCalledTimes(2)
    expect(sendEmail).toHaveBeenCalledTimes(2)
  })

  it('swaps on a full exam and mails both people after commit', async () => {
    ;(db.$transaction as unknown as Fn).mockImplementationOnce(async (fn: (tx: typeof db) => unknown) => {
      const outcome = await fn(db)
      expect(sendEmail).not.toHaveBeenCalled()
      return outcome
    })
    const response = await replace(swap)
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body).toEqual({ message: 'Name assistant-1 yerine Name assistant-3 atandı; kabul etmesi bekleniyor' })
    expect(researchAssistant.update).toHaveBeenCalledWith({ where: { id: 'assistant-1' }, data: { totalPoints: { decrement: 4 } } })
    expect(examSupervisor.create).toHaveBeenCalledWith({ data: { examId: 'exam-1', assistantId: 'assistant-3' } })
    expect(task.create).toHaveBeenCalledWith({ data: expect.objectContaining({ assistantId: 'assistant-3', categoryId: 'cat-weekday', points: 4, status: 'assigned', notes: '[SINAV] exam-1' }) })
    expect(notification.create).toHaveBeenCalledWith({ data: expect.objectContaining({ title: 'Gözetmenlik Kaldırıldı', assistantId: 'assistant-1' }) })
    expect(notification.create).toHaveBeenCalledWith({ data: expect.objectContaining({ title: 'Gözetmenlik Ataması - Yanıt Bekleniyor', assistantId: 'assistant-3' }) })
    expect(sendEmail).toHaveBeenCalledTimes(2)
    expect(sendEmail).toHaveBeenCalledWith('assistant-1@example.com', 'Gözetmenlik Kaldırıldı', expect.stringContaining('ERS 1 - Engine Room Simulator sınavındaki gözetmenliğiniz temsilci tarafından kaldırıldı. 4 puan düşürüldü.'))
    expect(sendEmail).toHaveBeenCalledWith('assistant-3@example.com', 'Gözetmenlik: ERS 1, 2 Ara 2026 Çar 16:30-17:00', expect.any(String), { link: '/tasks/t-new?department=GMIM', linkLabel: 'Görevi aç' })
    expect(JSON.stringify(body)).not.toMatch(/email|@example\.com/)
  })

  it('falls back to the exam suggestion when the removed person had no linked duty', async () => {
    serveTasks([])
    pointCategory.findFirst.mockResolvedValue(null)
    pointCategory.findMany.mockResolvedValue([{ id: 'cat-weekday', name: 'Gözetmenlik (1 sınav)', points: 4 }])

    const response = await replace(swap)

    expect(response.status).toBe(200)
    expect(examSupervisor.deleteMany).toHaveBeenCalledWith({ where: { examId: 'exam-1', assistantId: 'assistant-1' } })
    expect(task.create).toHaveBeenCalledWith({ data: expect.objectContaining({ assistantId: 'assistant-3', categoryId: 'cat-weekday' }) })
  })

  describe('one transaction (kabul 8)', () => {
    // A separate transaction client: any write that goes to `db` instead of this `tx` is a write outside the transaction.
    const makeTx = () => ({
      $queryRaw: vi.fn().mockResolvedValue([]),
      exam: { findUnique: vi.fn().mockResolvedValue(lockedExam), findMany: vi.fn().mockResolvedValue([]) },
      researchAssistant: { findUnique: vi.fn(async ({ where }: { where: { id: string } }) => person(where.id)), update: vi.fn() },
      examSupervisor: { create: vi.fn(), deleteMany: vi.fn().mockResolvedValue({ count: 1 }) },
      pointCategory: { findFirst: vi.fn().mockResolvedValue({ id: 'cat-weekday', name: 'Gözetmenlik (1 sınav)', points: 4 }) },
      task: {
        findMany: vi.fn(async ({ where }: { where: { assistantId?: string } }) => duties.filter((row) => row.assistantId === where.assistantId || !where.assistantId)),
        findFirst: vi.fn().mockResolvedValue({ number: 7 }),
        create: vi.fn().mockResolvedValue({ id: 't-new' }),
        deleteMany: vi.fn().mockResolvedValue({ count: 1 }),
      },
      notification: { create: vi.fn() },
    })
    const writesOutside = () => [researchAssistant.update, examSupervisor.create, examSupervisor.deleteMany, task.create, task.deleteMany, notification.create]

    it('writes the removal, the addition, the points and the notices through the transaction client only', async () => {
      const tx = makeTx()
      ;(db.$transaction as unknown as Fn).mockImplementationOnce(async (fn: (client: typeof tx) => unknown) => fn(tx))

      const response = await replace(swap)

      expect(response.status).toBe(200)
      expect(tx.task.deleteMany).toHaveBeenCalledTimes(1)
      expect(tx.researchAssistant.update).toHaveBeenCalledTimes(1)
      expect(tx.examSupervisor.create).toHaveBeenCalledTimes(1)
      expect(tx.task.create).toHaveBeenCalledTimes(1)
      expect(tx.notification.create).toHaveBeenCalledTimes(2)
      for (const write of writesOutside()) expect(write).not.toHaveBeenCalled()
    })

    it('answers with the error and sends no mail when the addition fails after the removal', async () => {
      const tx = makeTx()
      tx.examSupervisor.create.mockRejectedValue(new Error('unique constraint'))
      ;(db.$transaction as unknown as Fn).mockImplementationOnce(async (fn: (client: typeof tx) => unknown) => fn(tx))
      const log = vi.spyOn(console, 'error').mockImplementation(() => {})

      const response = await replace(swap)

      expect(response.status).toBe(500)
      expect(sendEmail).not.toHaveBeenCalled()
      expect(tx.task.create).not.toHaveBeenCalled()
      for (const write of writesOutside()) expect(write).not.toHaveBeenCalled()
      log.mockRestore()
    })
  })
})
