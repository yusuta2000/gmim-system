import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/db', () => {
  const db = {
    exam: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      delete: vi.fn(),
      updateMany: vi.fn(),
    },
    weeklySchedule: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      delete: vi.fn(),
    },
    researchAssistant: {
      findUnique: vi.fn(),
      findMany: vi.fn(),
      update: vi.fn(),
    },
    examSupervisor: {
      create: vi.fn(),
      deleteMany: vi.fn(),
    },
    pointCategory: {
      findFirst: vi.fn(),
      findMany: vi.fn(),
    },
    task: {
      findFirst: vi.fn(),
      findMany: vi.fn(),
      create: vi.fn(),
      deleteMany: vi.fn(),
      updateMany: vi.fn(),
    },
    notification: {
      create: vi.fn(),
      createMany: vi.fn(),
    },
    $transaction: vi.fn(),
    $queryRaw: vi.fn(),
  }
  db.$transaction.mockImplementation(async (fn: (tx: typeof db) => unknown) => fn(db))
  return { db }
})

vi.mock('@/lib/email', () => ({ sendEmail: vi.fn() }))

// `after()` needs a live request; here it records the callback and runs it only when a test asks (`runAfter`), or at once by default.
const afterState = vi.hoisted(() => ({ deferred: false, queued: [] as Array<() => unknown> }))
vi.mock('next/server', async (importOriginal) => ({
  ...(await importOriginal<typeof import('next/server')>()),
  after: (callback: () => unknown) => { if (afterState.deferred) afterState.queued.push(callback); else void callback() },
}))

vi.mock('@/lib/auth/session', () => {
  class UnauthenticatedError extends Error {
    constructor() {
      super('UNAUTHENTICATED')
    }
  }

  return {
    requireSession: vi.fn(),
    UnauthenticatedError,
  }
})

import { db } from '@/lib/db'
import { requireSession, UnauthenticatedError } from '@/lib/auth/session'
import { GET as getExams, POST as createExam, DELETE as deleteExamRoute } from '@/app/api/exams/route'
import { GET as getSchedules, POST as createSchedule, DELETE as deleteSchedule } from '@/app/api/weekly-schedule/route'
import { sendEmail } from '@/lib/email'
import { POST as assignSupervisors } from '@/app/api/supervisor-assign/route'
import { GET as getDuties, POST as addSupervisor } from '@/app/api/exam-supervisors/route'
import { PATCH as patchExam } from '@/app/api/exams/[id]/route'
import { POST as applyBarem } from '@/app/api/exams/[id]/barem/route'
import type { SessionUser } from '@/lib/auth/session-repository'
import { hasPasswordKey, project, storedAssistant } from '@/test/prisma-projection'
import { createFakeDb } from '@/test/apply-where'

const exam = db.exam as unknown as {
  findMany: ReturnType<typeof vi.fn>
  findUnique: ReturnType<typeof vi.fn>
  create: ReturnType<typeof vi.fn>
  delete: ReturnType<typeof vi.fn>
  updateMany: ReturnType<typeof vi.fn>
}
const queryRaw = (db as unknown as { $queryRaw: ReturnType<typeof vi.fn> }).$queryRaw
const weeklySchedule = db.weeklySchedule as unknown as {
  findMany: ReturnType<typeof vi.fn>
  findUnique: ReturnType<typeof vi.fn>
  create: ReturnType<typeof vi.fn>
  delete: ReturnType<typeof vi.fn>
}
const researchAssistant = db.researchAssistant as unknown as {
  findUnique: ReturnType<typeof vi.fn>
  findMany: ReturnType<typeof vi.fn>
  update: ReturnType<typeof vi.fn>
}
const examSupervisor = db.examSupervisor as unknown as { create: ReturnType<typeof vi.fn>; deleteMany: ReturnType<typeof vi.fn> }
const pointCategory = db.pointCategory as unknown as { findFirst: ReturnType<typeof vi.fn>; findMany: ReturnType<typeof vi.fn> }
const task = db.task as unknown as { findFirst: ReturnType<typeof vi.fn>; findMany: ReturnType<typeof vi.fn>; create: ReturnType<typeof vi.fn>; deleteMany: ReturnType<typeof vi.fn>; updateMany: ReturnType<typeof vi.fn> }
const notification = db.notification as unknown as { create: ReturnType<typeof vi.fn>; createMany: ReturnType<typeof vi.fn> }
const baremCategories = [
  { id: 'cat-weekday', name: 'Gözetmenlik (1 sınav)', points: 4 },
  { id: 'cat-weekend', name: 'Haftasonu sınavı', points: 5 },
  { id: 'cat-other', name: 'MÜDEK', points: 4 },
]
const requireSessionMock = requireSession as unknown as ReturnType<typeof vi.fn>

const adminUser: SessionUser = { id: 'admin-1', role: 'admin', department: 'GMIM' }
const regularUser: SessionUser = { id: 'user-1', role: 'user', department: 'GMIM' }
const assistant = { id: 'assistant-1', name: 'Assistant', email: 'assistant@example.com', role: 'user', isActive: true, department: 'GMIM', totalPoints: 0 }
const examRecord = {
  id: 'exam-1',
  department: 'GMIM',
  requiredSupervisors: 1,
  supervisors: [],
  day: 'Pazartesi',
  timeSlot: '10:00-12:00',
  courseCode: 'ABC',
  courseName: 'Course',
  date: new Date('2026-01-01'),
}
const scheduleRecord = {
  id: 'schedule-1',
  assistantId: 'assistant-1',
  dayOfWeek: 1,
  timeSlot: '08:00-09:00',
  assistant,
}

function jsonRequest(path: string, body: unknown) {
  return new Request(`http://localhost${path}`, {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

describe('exam and schedule routes', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    afterState.deferred = false
    afterState.queued.length = 0
    requireSessionMock.mockResolvedValue(adminUser)
    exam.findMany.mockResolvedValue([examRecord])
    exam.findUnique.mockResolvedValue(examRecord)
    exam.create.mockResolvedValue(examRecord)
    weeklySchedule.findMany.mockResolvedValue([])
    weeklySchedule.findUnique.mockResolvedValue(scheduleRecord)
    weeklySchedule.create.mockResolvedValue(scheduleRecord)
    weeklySchedule.delete.mockResolvedValue({})
    researchAssistant.findUnique.mockResolvedValue(assistant)
    researchAssistant.findMany.mockResolvedValue([assistant])
    researchAssistant.update.mockResolvedValue({})
    examSupervisor.create.mockResolvedValue({ id: 'assignment-1', assistant })
    pointCategory.findFirst.mockResolvedValue({ id: 'cat-1', points: 4 })
    pointCategory.findMany.mockResolvedValue(baremCategories)
    task.findFirst.mockResolvedValue({ number: 2 })
    task.findMany.mockResolvedValue([])
    task.create.mockResolvedValue({})
    notification.create.mockResolvedValue({})
    queryRaw.mockResolvedValue([{ exists: false }])
    exam.updateMany.mockResolvedValue({ count: 1 })
    task.updateMany.mockResolvedValue({ count: 1 })
    task.deleteMany.mockResolvedValue({ count: 1 })
  })

  it('GET routes require a session and department access', async () => {
    requireSessionMock.mockRejectedValue(new UnauthenticatedError())
    expect((await getExams(new Request('http://localhost/api/exams?department=GMIM'))).status).toBe(401)

    requireSessionMock.mockResolvedValue(adminUser)
    expect((await getSchedules(new Request('http://localhost/api/weekly-schedule?department=DUIM'))).status).toBe(403)
  })

  it('exam GET uses an explicit safe DTO projection', async () => {
    const response = await getExams(new Request('http://localhost/api/exams?department=GMIM'))

    expect(response.status).toBe(200)
    expect(exam.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { department: 'GMIM' },
      select: expect.objectContaining({
        id: true,
        courseCode: true,
        supervisors: {
          select: {
            id: true,
            assistantId: true,
            // isActive decides which co-supervisors an Ar.Gör may see by name; it never leaves the server.
            assistant: { select: { id: true, name: true, isActive: true } },
          },
        },
      }),
    }))
    expect(exam.findMany.mock.calls[0][0]).not.toHaveProperty('include')
  })

  it('weekly-schedule GET limits regular users to their own safe DTO rows', async () => {
    requireSessionMock.mockResolvedValue(regularUser)

    const response = await getSchedules(new Request('http://localhost/api/weekly-schedule?department=GMIM'))

    expect(response.status).toBe(200)
    expect(weeklySchedule.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { assistantId: 'user-1', assistant: { department: 'GMIM' } },
      select: expect.objectContaining({
        id: true,
        assistant: { select: { id: true, name: true } },
      }),
    }))
    expect(weeklySchedule.findMany.mock.calls[0][0]).not.toHaveProperty('include')
  })

  it('exams POST requires a manager and writes only an authorized department', async () => {
    requireSessionMock.mockResolvedValue(regularUser)
    const forbidden = await createExam(jsonRequest('/api/exams', { department: 'GMIM' }))
    expect(forbidden.status).toBe(403)

    requireSessionMock.mockResolvedValue(adminUser)
    const crossDepartment = await createExam(jsonRequest('/api/exams', { department: 'DUIM' }))
    expect(crossDepartment.status).toBe(403)

    const response = await createExam(jsonRequest('/api/exams', {
      courseCode: 'ABC',
      courseName: 'Course',
      instructor: 'Instructor',
      date: '2026-01-01',
      day: 'Pazartesi',
      timeSlot: '10:00-12:00',
      department: 'GMIM',
    }))
    expect(response.status).toBe(201)
    expect(exam.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ department: 'GMIM' }),
    }))
  })

  it.each([['25:00-26:00', 400], ['10:00-09:00', 400], ['10:60-12:00', 400], ['10:00-10:00', 400], ['9:00 – 23:59', 201]])(
    'POST validates exam time %s', async (timeSlot, status) => {
      const response = await createExam(jsonRequest('/api/exams', {
        courseCode: 'ABC', courseName: 'Course', date: '2026-01-01', day: 'Pazartesi', timeSlot,
      }))

      expect(response.status).toBe(status)
      expect(exam.create).toHaveBeenCalledTimes(status === 201 ? 1 : 0)
    },
  )

  it('weekly-schedule POST requires manager access to the target assistant department', async () => {
    researchAssistant.findUnique.mockResolvedValue({ ...assistant, department: 'DUIM' })

    const response = await createSchedule(jsonRequest('/api/weekly-schedule', {
      assistantId: 'assistant-1',
      dayOfWeek: 1,
      timeSlot: '10:00-12:00',
      description: 'Office',
    }))

    expect(response.status).toBe(403)
    expect(weeklySchedule.create).not.toHaveBeenCalled()
  })

  it('weekly-schedule DELETE requires manager access to the schedule assistant department', async () => {
    weeklySchedule.findUnique.mockResolvedValue({
      ...scheduleRecord,
      assistant: { ...assistant, department: 'DUIM' },
    })

    const response = await deleteSchedule(new Request('http://localhost/api/weekly-schedule?id=schedule-1'))

    expect(response.status).toBe(403)
    expect(weeklySchedule.delete).not.toHaveBeenCalled()
  })

  it('supervisor assignment requires manager access to the exam department', async () => {
    exam.findUnique.mockResolvedValue({ ...examRecord, department: 'DUIM' })

    const response = await assignSupervisors(jsonRequest('/api/supervisor-assign', { examId: 'exam-1' }))

    expect(response.status).toBe(403)
    requireSessionMock.mockResolvedValue(regularUser)
    expect((await assignSupervisors(jsonRequest('/api/supervisor-assign', { examId: 'exam-1' }))).status).toBe(403)
    expect(examSupervisor.create).not.toHaveBeenCalled()
  })

  it('returns only candidate identifiers and times for same-day duties in the exam department', async () => {
    task.findMany.mockResolvedValue([{
      assistantId: assistant.id, description: 'Gözetmenlik: MAT 101', hoursWorked: '11:00-13:00', notes: null, category: null,
    }])

    const request = () => new Request('http://localhost/api/exam-supervisors?examId=exam-1')
    const response = await getDuties(request())
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual([{ assistantId: assistant.id, timeSlot: '11:00-13:00' }])

    exam.findUnique.mockResolvedValue({ ...examRecord, department: 'DUIM' })
    expect((await getDuties(request())).status).toBe(403)
    requireSessionMock.mockResolvedValue(regularUser)
    expect((await getDuties(request())).status).toBe(403)
    expect(task.findMany).toHaveBeenCalledTimes(1)
  })

  it('skips overlapping supervision from tasks and older calendar entries, and allows a duty starting at the end', async () => {
    const legacy = { ...assistant, id: 'legacy', name: 'Legacy', totalPoints: 1 }
    const afterExam = { ...assistant, id: 'after-exam', name: 'After exam', totalPoints: 2 }
    researchAssistant.findMany.mockResolvedValue([assistant, legacy, afterExam])
    const legacyExam = { ...examRecord, id: 'exam-2', date: new Date('2026-01-01T08:00:00Z'), timeSlot: '11:00-13:00', supervisors: [{ assistantId: legacy.id }] }
    exam.findMany.mockImplementation(async ({ where }) => {
      const matchesDate = where.date instanceof Date ? legacyExam.date.getTime() === where.date.getTime()
        : legacyExam.date >= where.date.gte && legacyExam.date < where.date.lt
      return matchesDate ? [legacyExam] : []
    })
    task.findMany.mockImplementation(async ({ where }) => where.OR?.some((part: { date?: unknown }) => part.date) ? [
      { assistantId: assistant.id, description: 'Gözetmenlik: MAT 101', hoursWorked: '11:00-13:00', notes: null, category: null },
      { assistantId: afterExam.id, description: 'Gözetmenlik: MAT 102', hoursWorked: '12:00-14:00', notes: null, category: null },
    ] : [])

    const response = await assignSupervisors(jsonRequest('/api/supervisor-assign', { examId: 'exam-1' }))

    expect(response.status).toBe(200)
    expect(await response.json()).toMatchObject({ assignments: [{ assistantId: afterExam.id, name: afterExam.name }] })
  })

  it('skips a same-course legacy assignment outside the time slot and keeps points order among the eligible candidates', async () => {
    const first = { ...assistant, id: 'first-eligible', totalPoints: 5 }
    const second = { ...assistant, id: 'second-eligible', totalPoints: 9 }
    const fake = createFakeDb({
      exam: [examRecord, { ...examRecord, id: 'legacy', timeSlot: '12:00-14:00' }],
      examSupervisor: [{ examId: 'legacy', assistantId: assistant.id }],
      researchAssistant: [second, assistant, first],
    })
    exam.findMany.mockImplementation(fake.exam.findMany)
    researchAssistant.findMany.mockImplementation(fake.researchAssistant.findMany)

    const response = await assignSupervisors(jsonRequest('/api/supervisor-assign', { examId: 'exam-1' }))

    expect(response.status).toBe(200)
    expect(await response.json()).toMatchObject({ assignments: [{ assistantId: first.id }] })
    expect(examSupervisor.create).toHaveBeenCalledTimes(1)
    expect(task.create).toHaveBeenCalledWith({ data: expect.objectContaining({ assistantId: first.id, status: 'assigned' }) })
  })

  it.each(['Pazartesi', 'constructor'])('skips an overlapping lesson on the exam date when the saved day is %s', async (day) => {
    exam.findUnique.mockResolvedValue({ ...examRecord, date: new Date('2026-01-01T00:15:00Z'), day })
    weeklySchedule.findMany.mockImplementation(async ({ where }) => where.dayOfWeek === 4
      ? [{ ...scheduleRecord, dayOfWeek: 4, timeSlot: '11:00-13:00' }]
      : [])

    const response = await assignSupervisors(jsonRequest('/api/supervisor-assign', { examId: 'exam-1' }))

    expect(response.status).toBe(200)
    expect(await response.json()).toMatchObject({ assigned: 0 })
    expect(examSupervisor.create).not.toHaveBeenCalled()
  })

  it('supervisor assignment passes the new task id to the mail', async () => {
    task.create.mockResolvedValue({ id: 'task-new' })

    await assignSupervisors(jsonRequest('/api/supervisor-assign', { examId: 'exam-1' }))

    expect(sendEmail).toHaveBeenCalledWith('assistant@example.com', expect.stringMatching(/^Gözetmenlik: /), expect.any(String), { link: '/tasks/task-new?department=GMIM', linkLabel: 'Görevi aç' })
  })

  it('schedules e-mail with after() instead of awaiting it', async () => {
    afterState.deferred = true
    task.create.mockResolvedValue({ id: 'task-new' })

    const response = await assignSupervisors(jsonRequest('/api/supervisor-assign', { examId: 'exam-1' }))

    expect(response.status).toBe(200)
    expect(sendEmail).not.toHaveBeenCalled()
    expect(afterState.queued).toHaveLength(1)
    await afterState.queued[0]()
    expect(sendEmail).toHaveBeenCalledWith('assistant@example.com', expect.stringMatching(/^Gözetmenlik: /), expect.any(String), { link: '/tasks/task-new?department=GMIM', linkLabel: 'Görevi aç' })
  })

  it('writes notifications for all assignees in one call', async () => {
    const second = { ...assistant, id: 'assistant-2', name: 'Second', email: 'second@example.com', totalPoints: 1 }
    exam.findUnique.mockResolvedValue({ ...examRecord, requiredSupervisors: 2 })
    researchAssistant.findMany.mockResolvedValue([assistant, second])
    task.create.mockResolvedValueOnce({ id: 'task-1' }).mockResolvedValueOnce({ id: 'task-2' })

    const response = await assignSupervisors(jsonRequest('/api/supervisor-assign', { examId: 'exam-1' }))

    expect(response.status).toBe(200)
    expect(notification.create).not.toHaveBeenCalled()
    expect(notification.createMany).toHaveBeenCalledTimes(1)
    expect(notification.createMany).toHaveBeenCalledWith({
      data: [
        expect.objectContaining({ assistantId: 'assistant-1', type: 'exam_assigned', relatedId: 'exam-1' }),
        expect.objectContaining({ assistantId: 'assistant-2', type: 'exam_assigned', relatedId: 'exam-1' }),
      ],
    })
  })

  describe('with two assignees', () => {
    const second = { ...assistant, id: 'assistant-2', name: 'Second', email: 'second@example.com', totalPoints: 1 }
    beforeEach(() => {
      exam.findUnique.mockResolvedValue({ ...examRecord, requiredSupervisors: 2 })
      researchAssistant.findMany.mockResolvedValue([assistant, second])
    })

    it('is all or nothing: when the second assignee fails, no notification and no e-mail is sent (transaction rolls the rows back)', async () => {
      afterState.deferred = true
      task.create.mockResolvedValueOnce({ id: 'task-1' }).mockRejectedValueOnce(new Error('db down'))

      const response = await assignSupervisors(jsonRequest('/api/supervisor-assign', { examId: 'exam-1' }))

      expect(response.status).toBe(500)
      expect(db.$transaction).toHaveBeenCalledTimes(1)
      expect(notification.createMany).not.toHaveBeenCalled()
      expect(afterState.queued).toHaveLength(0)
      expect(sendEmail).not.toHaveBeenCalled()
    })

    it('does all writes through the transaction client, and schedules mail only after it committed', async () => {
      afterState.deferred = true
      const order: string[] = []
      ;(db.$transaction as unknown as ReturnType<typeof vi.fn>).mockImplementationOnce(async (fn: (tx: typeof db) => unknown) => {
        const result = await fn(db)
        order.push('commit')
        return result
      })
      afterState.queued.push = ((callback: () => unknown) => { order.push('after'); return Array.prototype.push.call(afterState.queued, callback) }) as typeof afterState.queued.push
      try {
        await assignSupervisors(jsonRequest('/api/supervisor-assign', { examId: 'exam-1' }))
      } finally { delete (afterState.queued as { push?: unknown }).push }

      expect(order).toEqual(['commit', 'after'])
    })

    it('sends the mails one after another', async () => {
      afterState.deferred = true
      task.create.mockResolvedValueOnce({ id: 'task-1' }).mockResolvedValueOnce({ id: 'task-2' })
      let releaseFirst!: () => void
      ;(sendEmail as unknown as ReturnType<typeof vi.fn>).mockImplementationOnce(() => new Promise<void>((resolve) => { releaseFirst = resolve }))

      await assignSupervisors(jsonRequest('/api/supervisor-assign', { examId: 'exam-1' }))
      const running = afterState.queued[0]()
      await Promise.resolve(); await Promise.resolve()
      expect(sendEmail).toHaveBeenCalledTimes(1)
      releaseFirst()
      await running
      expect(sendEmail).toHaveBeenCalledTimes(2)
    })
  })

  it('single supervisor add passes the new task id to the mail', async () => {
    task.create.mockResolvedValue({ id: 'task-new' })

    await addSupervisor(jsonRequest('/api/exam-supervisors', { examId: 'exam-1', assistantId: 'assistant-1' }))

    expect(sendEmail).toHaveBeenCalledWith('assistant@example.com', expect.stringMatching(/^Gözetmenlik: /), expect.any(String), { link: '/tasks/task-new?department=GMIM', linkLabel: 'Görevi aç' })
  })

  it('supervisor assignment waits for the assistant to accept before adding points', async () => {
    const response = await assignSupervisors(jsonRequest('/api/supervisor-assign', { examId: 'exam-1' }))

    expect(response.status).toBe(200)
    expect(examSupervisor.create).toHaveBeenCalledWith(expect.objectContaining({
      data: { examId: 'exam-1', assistantId: 'assistant-1' },
    }))
    expect(task.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ assistantId: 'assistant-1', status: 'assigned', points: 4, notes: '[SINAV] exam-1' }),
    })
    expect(researchAssistant.update).not.toHaveBeenCalled()
  })

  it('supervisor assignment does not pick someone who declined this exam', async () => {
    task.findMany.mockResolvedValue([{ assistantId: 'assistant-1' }])

    await assignSupervisors(jsonRequest('/api/supervisor-assign', { examId: 'exam-1' }))

    expect(examSupervisor.create).not.toHaveBeenCalled()
  })

  it('exam GET reports each supervisor status and who declined', async () => {
    exam.findMany.mockResolvedValue([{
      ...examRecord,
      supervisors: [{ id: 's-1', assistantId: 'assistant-1', assistant: { id: 'assistant-1', name: 'Assistant' } }],
    }])
    task.findMany.mockResolvedValue([
      { assistantId: 'assistant-1', status: 'assigned', source: 'auto_assigned', notes: '[SINAV] exam-1', assistant: { id: 'assistant-1', name: 'Assistant' } },
      { assistantId: 'assistant-2', status: 'rejected', source: 'auto_assigned', notes: '[SINAV] exam-1\n\n[RET_SEBEBI]\nRaporluyum', assistant: { id: 'assistant-2', name: 'Other' } },
    ])

    const data = await (await getExams(new Request('http://localhost/api/exams?department=GMIM'))).json()

    expect(data[0].supervisors[0]).toMatchObject({ assistantId: 'assistant-1', status: 'pending' })
    expect(data[0].declined).toEqual([{ id: 'assistant-2', name: 'Other' }])
  })

  it('exam GET shows a research assistant only their own exams, without other supervisors', async () => {
    requireSessionMock.mockResolvedValue(regularUser)
    exam.findMany.mockResolvedValue([{
      ...examRecord,
      supervisors: [
        { id: 's-1', assistantId: 'user-1', assistant: { id: 'user-1', name: 'Me' } },
        { id: 's-2', assistantId: 'assistant-3', assistant: { id: 'assistant-3', name: 'Someone Else' } },
      ],
    }])
    task.findMany.mockResolvedValue([
      { assistantId: 'user-1', status: 'assigned', source: 'auto_assigned', notes: '[SINAV] exam-1', categoryId: 'cat-weekday', assistant: { id: 'user-1', name: 'Me' } },
      { assistantId: 'assistant-2', status: 'rejected', source: 'auto_assigned', notes: '[SINAV] exam-1', categoryId: 'cat-weekday', assistant: { id: 'assistant-2', name: 'Other' } },
    ])

    const response = await getExams(new Request('http://localhost/api/exams?department=GMIM'))
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(exam.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { department: 'GMIM', supervisors: { some: { assistantId: 'user-1' } } },
    }))
    expect(data[0].supervisors).toEqual([
      { id: 's-1', assistantId: 'user-1', assistant: { id: 'user-1', name: 'Me' }, status: 'pending' },
    ])
    expect(data[0].declined).toEqual([])
    expect(data[0].categoryId).toBeNull()
    expect(JSON.stringify(data)).not.toContain('Someone Else')
    expect(JSON.stringify(data)).not.toContain('Other')
  })

  it('exam GET keeps the full view for managers', async () => {
    exam.findMany.mockResolvedValue([{
      ...examRecord,
      supervisors: [
        { id: 's-1', assistantId: 'user-1', assistant: { id: 'user-1', name: 'Me' } },
        { id: 's-2', assistantId: 'assistant-3', assistant: { id: 'assistant-3', name: 'Someone Else' } },
      ],
    }])
    task.findMany.mockResolvedValue([
      { assistantId: 'assistant-2', status: 'rejected', source: 'auto_assigned', notes: '[SINAV] exam-1', categoryId: 'cat-weekday', assistant: { id: 'assistant-2', name: 'Other' } },
      { assistantId: 'assistant-3', status: 'approved', source: 'auto_assigned', notes: '[SINAV] exam-1', categoryId: 'cat-weekend', assistant: { id: 'assistant-3', name: 'Someone Else' } },
    ])

    const data = await (await getExams(new Request('http://localhost/api/exams?department=GMIM'))).json()

    expect(exam.findMany).toHaveBeenCalledWith(expect.objectContaining({ where: { department: 'GMIM' } }))
    expect(data[0].supervisors).toHaveLength(2)
    expect(data[0].declined).toEqual([{ id: 'assistant-2', name: 'Other' }])
    expect(data[0].categoryId).toBe('cat-weekend')
  })

  it('managers can add a chosen supervisor, pending acceptance', async () => {
    const response = await addSupervisor(jsonRequest('/api/exam-supervisors', { examId: 'exam-1', assistantId: 'assistant-1' }))

    expect(response.status).toBe(201)
    expect(examSupervisor.create).toHaveBeenCalledWith(expect.objectContaining({ data: { examId: 'exam-1', assistantId: 'assistant-1' } }))
    expect(task.create).toHaveBeenCalledWith({ data: expect.objectContaining({ status: 'assigned', notes: '[SINAV] exam-1' }) })
    expect(researchAssistant.update).not.toHaveBeenCalled()
  })

  it('manual supervisor add rejects assistants and other-department people', async () => {
    requireSessionMock.mockResolvedValue(regularUser)
    expect((await addSupervisor(jsonRequest('/api/exam-supervisors', { examId: 'exam-1', assistantId: 'assistant-1' }))).status).toBe(403)

    requireSessionMock.mockResolvedValue(adminUser)
    researchAssistant.findUnique.mockImplementationOnce(async ({ where }) => where.department === 'DUIM' ? { ...assistant, department: 'DUIM' } : null)
    expect((await addSupervisor(jsonRequest('/api/exam-supervisors', { examId: 'exam-1', assistantId: 'assistant-1' }))).status).toBe(400)
    expect(examSupervisor.create).not.toHaveBeenCalled()
  })

  it('supervisor points come from the chosen barem, not the first matching category', async () => {
    const response = await addSupervisor(jsonRequest('/api/exam-supervisors', { examId: 'exam-1', assistantId: 'assistant-1', categoryId: 'cat-weekend' }))

    expect(response.status).toBe(201)
    expect(task.create).toHaveBeenCalledWith({ data: expect.objectContaining({ points: 5, categoryId: 'cat-weekend' }) })
  })

  it('without a chosen barem, a weekend exam gets the weekend category', async () => {
    exam.findUnique.mockResolvedValue({ ...examRecord, day: 'Cumartesi' })

    await assignSupervisors(jsonRequest('/api/supervisor-assign', { examId: 'exam-1' }))

    expect(task.create).toHaveBeenCalledWith({ data: expect.objectContaining({ points: 5, categoryId: 'cat-weekend' }) })
  })

  it('an unknown barem is rejected', async () => {
    const response = await addSupervisor(jsonRequest('/api/exam-supervisors', { examId: 'exam-1', assistantId: 'assistant-1', categoryId: 'missing' }))

    expect(response.status).toBe(400)
    expect(task.create).not.toHaveBeenCalled()
  })

  it('asks for confirmation when the person already has an exam that day, then assigns on confirm', async () => {
    task.findMany.mockResolvedValue([{ assistantId: 'assistant-1', description: 'Gözetmenlik: FIZ101 - Fizik', hoursWorked: '11:00-13:00', notes: '[SINAV] exam-9', category: null }])

    const first = await addSupervisor(jsonRequest('/api/exam-supervisors', { examId: 'exam-1', assistantId: 'assistant-1', categoryId: 'cat-weekday' }))
    expect(first.status).toBe(409)
    const body = await first.json()
    expect(body).toMatchObject({ error: 'CONFIRM_REQUIRED', sameCourse: false })
    expect(body.message).toContain('2. sınavı')
    expect(examSupervisor.create).not.toHaveBeenCalled()

    const confirmed = await addSupervisor(jsonRequest('/api/exam-supervisors', { examId: 'exam-1', assistantId: 'assistant-1', categoryId: 'cat-weekday', confirm: true }))
    expect(confirmed.status).toBe(201)
  })

  it('flags the same course on the same day as a likely double entry', async () => {
    task.findMany.mockResolvedValue([{ assistantId: 'assistant-1', description: 'ABC sınav gözetmenliği', hoursWorked: null, notes: null, category: null }])

    const response = await addSupervisor(jsonRequest('/api/exam-supervisors', { examId: 'exam-1', assistantId: 'assistant-1' }))

    expect(response.status).toBe(409)
    expect(await response.json()).toMatchObject({ sameCourse: true })
  })

  it('auto assignment also refuses an orphaned active duty', async () => {
    task.findMany.mockImplementation(async ({ where }) => where.assistantId === assistant.id
      ? [{ id: 't-orphan', assistantId: assistant.id, source: 'auto_assigned', notes: '[SINAV] exam-1', status: 'assigned' }]
      : [])

    const response = await assignSupervisors(jsonRequest('/api/supervisor-assign', { examId: 'exam-1' }))

    expect(response.status).toBe(409)
    expect(await response.json()).toEqual({ error: 'CONFLICT', message: 'Bu kişinin bu sınavda zaten gözetmenlik görevi var' })
    expect(examSupervisor.create).not.toHaveBeenCalled()
    expect(task.create).not.toHaveBeenCalled()
    expect(notification.createMany).not.toHaveBeenCalled()
  })

  it('auto assignment skips someone who already has the same course that day', async () => {
    task.findMany.mockResolvedValue([{ assistantId: 'assistant-1', description: 'ABC gözetmenlik', hoursWorked: null, notes: null, category: null }])

    await assignSupervisors(jsonRequest('/api/supervisor-assign', { examId: 'exam-1' }))

    expect(examSupervisor.create).not.toHaveBeenCalled()
  })

  it('auto assignment uses the transaction’s same-day duties and barem to assign the next eligible person', async () => {
    const second = { ...assistant, id: 'assistant-2', name: 'Second', totalPoints: 1 }
    researchAssistant.findMany.mockResolvedValue([assistant, second])
    const tx = {
      ...db,
      task: {
        ...task,
        findMany: vi.fn(async ({ where }) => where.OR?.some((part: { date?: unknown }) => part.date)
          ? [{ assistantId: assistant.id, description: 'ABC gözetmenlik', hoursWorked: null, notes: null, category: null }]
          : []),
      },
      pointCategory: { ...pointCategory, findMany: vi.fn().mockResolvedValue([{ ...baremCategories[0], points: 7 }]) },
    }
    vi.mocked(db.$transaction).mockImplementationOnce(async (fn) => fn(tx as unknown as typeof db))

    const response = await assignSupervisors(jsonRequest('/api/supervisor-assign', { examId: 'exam-1', categoryId: 'cat-weekday' }))

    expect(response.status).toBe(200)
    expect(await response.json()).toMatchObject({ assignments: [{ assistantId: second.id, name: second.name }] })
    expect(task.create).toHaveBeenCalledWith({ data: expect.objectContaining({ assistantId: second.id, categoryId: 'cat-weekday', points: 7 }) })
  })

  it('deleting an exam removes pending duties but keeps accepted ones and their points', async () => {
    task.findMany.mockResolvedValue([
      { id: 't-pending', assistantId: 'assistant-1', status: 'assigned', source: 'auto_assigned', notes: '[SINAV] exam-1' },
      { id: 't-accepted', assistantId: 'assistant-2', status: 'approved', source: 'auto_assigned', notes: '[SINAV] exam-1' },
      { id: 't-other', assistantId: 'assistant-3', status: 'assigned', source: 'auto_assigned', notes: '[SINAV] exam-10' },
    ])

    const response = await deleteExamRoute(new Request('http://localhost/api/exams?id=exam-1', { method: 'DELETE' }))

    expect(response.status).toBe(200)
    expect(await response.json()).toMatchObject({ removedPending: 1, keptAccepted: 1 })
    expect(task.deleteMany).toHaveBeenCalledWith({ where: { id: 't-pending', status: 'assigned' } })
    expect(researchAssistant.update).not.toHaveBeenCalled()
    expect(examSupervisor.deleteMany).toHaveBeenCalledWith({ where: { examId: 'exam-1' } })
    expect(exam.delete).toHaveBeenCalledWith({ where: { id: 'exam-1' } })
  })

  it('exam DELETE counts and notifies only duties actually deleted', async () => {
    task.findMany.mockResolvedValue([
      { id: 't-pending', assistantId: 'assistant-1', status: 'assigned', source: 'auto_assigned', notes: '[SINAV] exam-1' },
      { id: 't-raced', assistantId: 'assistant-2', status: 'assigned', source: 'auto_assigned', notes: '[SINAV] exam-1' },
    ])
    task.deleteMany.mockResolvedValueOnce({ count: 1 }).mockResolvedValueOnce({ count: 0 })

    const response = await deleteExamRoute(new Request('http://localhost/api/exams?id=exam-1', { method: 'DELETE' }))

    expect(response.status).toBe(200)
    expect(await response.json()).toMatchObject({ removedPending: 1 })
    expect(task.deleteMany).toHaveBeenNthCalledWith(1, { where: { id: 't-pending', status: 'assigned' } })
    expect(task.deleteMany).toHaveBeenNthCalledWith(2, { where: { id: 't-raced', status: 'assigned' } })
    expect(notification.createMany).toHaveBeenCalledWith({ data: [expect.objectContaining({ assistantId: 'assistant-1' })] })
  })

  it('exam DELETE rejects a closed period before deleting any duty', async () => {
    task.findMany.mockResolvedValue([
      { id: 't-open', assistantId: 'assistant-1', status: 'assigned', source: 'auto_assigned', notes: '[SINAV] exam-1' },
      { id: 't-closed', assistantId: 'assistant-2', status: 'assigned', source: 'auto_assigned', notes: '[SINAV] exam-1' },
    ])
    queryRaw.mockImplementation(async (sql: TemplateStringsArray, id: string) => {
      if (sql.join('?').includes('information_schema')) return [{ exists: true }]
      return [{ status: id === 't-closed' ? 'closed' : 'open' }]
    })

    const response = await deleteExamRoute(new Request('http://localhost/api/exams?id=exam-1', { method: 'DELETE' }))

    expect(response.status).toBe(409)
    expect(await response.json()).toMatchObject({ error: 'CONFLICT' })
    expect(task.deleteMany).not.toHaveBeenCalled()
    expect(notification.createMany).not.toHaveBeenCalled()
    expect(examSupervisor.deleteMany).not.toHaveBeenCalled()
    expect(exam.delete).not.toHaveBeenCalled()
  })

  it('exam DELETE requires a manager of the exam department', async () => {
    requireSessionMock.mockResolvedValue(regularUser)
    expect((await deleteExamRoute(new Request('http://localhost/api/exams?id=exam-1', { method: 'DELETE' }))).status).toBe(403)

    requireSessionMock.mockResolvedValue(adminUser)
    exam.findUnique.mockResolvedValue({ ...examRecord, department: 'DUIM' })
    expect((await deleteExamRoute(new Request('http://localhost/api/exams?id=exam-1', { method: 'DELETE' }))).status).toBe(403)
    expect(exam.delete).not.toHaveBeenCalled()
  })

  it('supervisor-assign POST never sends password material (G4)', async () => {
    const stored = { ...examRecord, requiredSupervisors: 2, supervisors: [{ id: 's-1', examId: 'exam-1', assistantId: 'user-1', assistant: storedAssistant }] }
    exam.findUnique.mockImplementation(async (args) => project(stored, args))
    researchAssistant.findMany.mockResolvedValue([{ ...storedAssistant, id: 'assistant-9' }])

    const response = await assignSupervisors(jsonRequest('/api/supervisor-assign', { examId: 'exam-1' }))
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body.exam.supervisors[0].assistant.name).toBe('User One')
    expect(hasPasswordKey(body)).toBe(false)
  })

  // Spec 2026-12-01 sınav/gözetmen düzenleme, adım A.
  describe('exam editing and the exam lock', () => {
    const version = '2026-11-30T10:00:00.000Z'
    const lockedExam = {
      ...examRecord,
      courseCode: 'ERS 1',
      courseName: 'Engine Room Simulator',
      instructor: 'Hoca',
      date: new Date('2026-12-02T00:00:00.000Z'),
      day: 'Çarşamba',
      timeSlot: '16:30-17:00',
      classroom: 'A101',
      notes: null,
      requiredSupervisors: 2,
      updatedAt: new Date(version),
      supervisors: [
        { id: 's-1', examId: 'exam-1', assistantId: 'assistant-1' },
        { id: 's-2', examId: 'exam-1', assistantId: 'assistant-2' },
      ],
    }
    const person = (id: string, name: string) => ({ id, name, email: `${id}@example.com`, department: 'GMIM' })
    const dutyUpdatedAt = new Date('2026-11-30T11:00:00.000Z')
    const duty = (id: string, assistantId: string, status: string, extra: Record<string, unknown> = {}) => ({
      id, assistantId, status, points: 4, source: 'auto_assigned', notes: '[SINAV] exam-1', description: 'Gözetmenlik: ERS 1 - Engine Room Simulator', updatedAt: dutyUpdatedAt,
      categoryId: 'cat-weekday', category: { name: 'Gözetmenlik (1 sınav)' }, assistant: person(assistantId, `Name ${assistantId}`), ...extra,
    })
    const duties = [
      duty('t-pending', 'assistant-1', 'assigned'),
      duty('t-accepted', 'assistant-2', 'approved'),
      duty('t-rejected', 'assistant-3', 'rejected'),
      duty('t-other-exam', 'assistant-4', 'assigned', { notes: '[SINAV] exam-10' }),
    ]
    // Answers task.findMany like the database would for the queries these routes make.
    function serveTasks(rows: Array<Record<string, unknown>>) {
      task.findMany.mockImplementation(async (args: { where?: { status?: { not?: string }; notes?: { startsWith?: string }; assistantId?: unknown } }) => {
        const where = args?.where ?? {}
        return rows.filter((row) => (!where.status?.not || row.status !== where.status.not)
          && (!where.notes?.startsWith || String(row.notes).startsWith(where.notes.startsWith))
          && (typeof where.assistantId !== 'string' || row.assistantId === where.assistantId))
      })
    }
    const patch = (body: unknown, id = 'exam-1') => patchExam(
      new Request(`http://localhost/api/exams/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
      { params: Promise.resolve({ id }) },
    )
    const barem = (body: unknown, id = 'exam-1') => applyBarem(
      new Request(`http://localhost/api/exams/${id}/barem`, { method: 'POST', body: JSON.stringify(body) }),
      { params: Promise.resolve({ id }) },
    )
    const lockCalls = () => queryRaw.mock.calls.filter(([sql]) => String((sql as string[]).join('?')).includes('FOR UPDATE'))

    beforeEach(() => {
      exam.findUnique.mockResolvedValue(lockedExam)
      exam.findMany.mockResolvedValue([lockedExam])
      serveTasks(duties)
    })

    describe('PATCH /api/exams/[id]', () => {
      it('refuses an Ar.Gör, a manager of the other department and a stale version, writing nothing (kabul 1)', async () => {
        requireSessionMock.mockResolvedValue(regularUser)
        expect((await patch({ timeSlot: '10:00-12:00', expectedUpdatedAt: version })).status).toBe(403)

        requireSessionMock.mockResolvedValue(adminUser)
        exam.findUnique.mockResolvedValueOnce({ ...lockedExam, department: 'DUIM' })
        expect((await patch({ timeSlot: '10:00-12:00', expectedUpdatedAt: version })).status).toBe(403)

        const stale = await patch({ timeSlot: '10:00-12:00', expectedUpdatedAt: '2026-11-29T10:00:00.000Z' })
        expect(stale.status).toBe(409)
        expect(await stale.json()).toMatchObject({ error: 'CONFLICT', message: 'Sınav bu arada değişmiş; sayfayı yenileyin' })

        exam.findUnique.mockResolvedValueOnce(null)
        expect((await patch({ timeSlot: '10:00-12:00', expectedUpdatedAt: version }, 'missing')).status).toBe(404)

        expect(exam.updateMany).not.toHaveBeenCalled()
        expect(task.updateMany).not.toHaveBeenCalled()
        expect(notification.createMany).not.toHaveBeenCalled()
      })

      it('writes the version into the where, so an edit that raced another one is a 409 (kabul 1)', async () => {
        exam.updateMany.mockResolvedValue({ count: 0 })

        const response = await patch({ timeSlot: '10:00-12:00', expectedUpdatedAt: version })

        expect(response.status).toBe(409)
        expect(exam.updateMany).toHaveBeenCalledWith(expect.objectContaining({ where: { id: 'exam-1', updatedAt: new Date(version) } }))
        expect(task.updateMany).not.toHaveBeenCalled()
      })

      it('refuses an edit that changes nothing, writing nothing', async () => {
        const response = await patch({ expectedUpdatedAt: version, department: 'DUIM', day: 'Pazar' })

        expect(response.status).toBe(400)
        expect(await response.json()).toMatchObject({ error: 'BAD_REQUEST', message: 'Değiştirilecek bir bilgi yok' })
        expect(exam.updateMany).not.toHaveBeenCalled()
      })

      it('locks the exam row in the transaction before reading it', async () => {
        await patch({ timeSlot: '10:00-12:00', expectedUpdatedAt: version })

        expect(lockCalls()).toHaveLength(1)
        expect(lockCalls()[0]).toContain('exam-1')
        expect(queryRaw.mock.invocationCallOrder[0]).toBeLessThan(exam.findUnique.mock.invocationCallOrder[0])
      })

      it('moves the pending and accepted duties to the new day and time, leaves the rejected one, and derives the day (kabul 2)', async () => {
        const response = await patch({ date: '2026-12-09', timeSlot: '16:30-17:30', day: 'Pazar', expectedUpdatedAt: version })

        expect(response.status).toBe(200)
        expect(exam.updateMany).toHaveBeenCalledWith({
          where: { id: 'exam-1', updatedAt: new Date(version) },
          data: { date: new Date('2026-12-09T00:00:00.000Z'), day: 'Çarşamba', timeSlot: '16:30-17:30' },
        })
        expect(task.updateMany).toHaveBeenCalledWith({
          where: { id: { in: ['t-pending', 't-accepted'] }, status: { not: 'rejected' } },
          data: { description: 'Gözetmenlik: ERS 1 - Engine Room Simulator', hoursWorked: '16:30-17:30', date: new Date('2026-12-09T00:00:00.000Z') },
        })
        expect(researchAssistant.update).not.toHaveBeenCalled()
        expect(task.create).not.toHaveBeenCalled()
      })

      it('tells each supervisor about a new day, time or room, then mails them after the commit (kabul 3)', async () => {
        afterState.deferred = true
        const response = await patch({ date: '2026-12-09', expectedUpdatedAt: version })
        const body = await response.json()

        expect(notification.createMany).toHaveBeenCalledWith({
          data: ['assistant-1', 'assistant-2'].map((assistantId) => ({
            title: 'Sınav Bilgisi Değişti',
            // Spec 3.1 example, with the suffix read from the last number (on yedi → 'den, 'ye).
            message: "ERS 1 Engine Room Simulator sınavı 2 Aralık 16:30-17:00'den 9 Aralık 16:30-17:00'ye taşındı.",
            type: 'warning',
            assistantId,
            relatedId: 'exam-1',
          })),
        })
        expect(body.notified).toBe(2)
        expect(sendEmail).not.toHaveBeenCalled()
        await Promise.all(afterState.queued.map((send) => send()))
        expect(sendEmail).toHaveBeenCalledWith('assistant-1@example.com', 'Sınav Bilgisi Değişti', expect.stringContaining('9 Aralık'), { link: '/tasks/t-pending?department=GMIM' })
        expect(sendEmail).toHaveBeenCalledTimes(2)
      })

      it('tells an old supervisor with no linked duty once without writing a duty or points', async () => {
        const supervisors = [...lockedExam.supervisors, { id: 's-legacy', examId: 'exam-1', assistantId: 'assistant-4' }]
        exam.findUnique.mockResolvedValue({ ...lockedExam, supervisors, requiredSupervisors: 3 })
        researchAssistant.findMany.mockResolvedValue([person('assistant-4', 'Eski Gözetmen')])
        afterState.deferred = true

        const response = await patch({ classroom: 'B202', expectedUpdatedAt: version })

        expect(response.status).toBe(200)
        expect(await response.json()).toMatchObject({ notified: 3 })
        expect(notification.createMany).toHaveBeenCalledWith({
          data: ['assistant-1', 'assistant-2', 'assistant-4'].map((assistantId) => ({
            title: 'Sınav Bilgisi Değişti',
            message: 'ERS 1 Engine Room Simulator sınavının sınıfı değişti: A101 → B202.',
            type: 'warning',
            assistantId,
            relatedId: 'exam-1',
          })),
        })
        expect(task.updateMany).toHaveBeenCalledWith(expect.objectContaining({
          where: { id: { in: ['t-pending', 't-accepted'] }, status: { not: 'rejected' } },
        }))
        expect(task.create).not.toHaveBeenCalled()
        expect(researchAssistant.update).not.toHaveBeenCalled()
        expect(sendEmail).not.toHaveBeenCalled()
        await Promise.all(afterState.queued.map((send) => send()))
        expect(sendEmail).toHaveBeenCalledWith('assistant-4@example.com', 'Sınav Bilgisi Değişti', expect.stringContaining('Takvim'), { link: '/calendar/exams/exam-1?department=GMIM' })
        expect(sendEmail).toHaveBeenCalledWith('assistant-1@example.com', 'Sınav Bilgisi Değişti', expect.stringContaining('Görevler'), { link: '/tasks/t-pending?department=GMIM' })
        expect(sendEmail).toHaveBeenCalledTimes(3)
      })

      it('reads the time suffix from the last number spoken', async () => {
        await patch({ timeSlot: '16:00-17:30', expectedUpdatedAt: version })

        expect(notification.createMany).toHaveBeenCalledWith({
          data: expect.arrayContaining([expect.objectContaining({ message: "ERS 1 Engine Room Simulator sınavı 2 Aralık 16:30-17:00'den 2 Aralık 16:00-17:30'a taşındı." })]),
        })
      })

      it('names a room change in the notification', async () => {
        await patch({ classroom: 'B202', expectedUpdatedAt: version })

        expect(notification.createMany).toHaveBeenCalledWith({
          data: expect.arrayContaining([expect.objectContaining({ message: 'ERS 1 Engine Room Simulator sınavının sınıfı değişti: A101 → B202.' })]),
        })
      })

      it('does not notify anyone when only the course name is corrected (kabul 3)', async () => {
        const response = await patch({ courseName: 'Engine Room Simulator I', expectedUpdatedAt: version })

        expect(response.status).toBe(200)
        expect(await response.json()).toMatchObject({ notified: 0 })
        expect(task.updateMany).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ description: 'Gözetmenlik: ERS 1 - Engine Room Simulator I' }) }))
        expect(notification.createMany).not.toHaveBeenCalled()
        expect(sendEmail).not.toHaveBeenCalled()
      })

      it('refuses fewer required supervisors than the exam has (kabul 4)', async () => {
        const response = await patch({ requiredSupervisors: 1, expectedUpdatedAt: version })

        expect(response.status).toBe(400)
        expect(await response.json()).toMatchObject({ message: 'Önce 1 gözetmeni çıkarın' })
        expect(exam.updateMany).not.toHaveBeenCalled()
      })

      it('refuses the whole edit when a linked duty is in a closed period (kabul 5)', async () => {
        queryRaw.mockImplementation(async (sql: string[]) => {
          const text = sql.join('?')
          if (text.includes('information_schema')) return [{ exists: true }]
          if (text.includes('AcademicPeriod')) return [{ status: 'closed' }]
          return []
        })

        const response = await patch({ date: '2026-12-09', expectedUpdatedAt: version })

        expect(response.status).toBe(409)
        expect(await response.json()).toMatchObject({ message: 'Kapalı dönemdeki gözetmenlik etkilenir; düzenleme yapılamaz' })
        expect(exam.updateMany).not.toHaveBeenCalled()
        expect(task.updateMany).not.toHaveBeenCalled()
        expect(notification.createMany).not.toHaveBeenCalled()
      })

      it('keeps the fields it was not sent (kabul 9d)', async () => {
        await patch({ courseName: 'Yeni ad', expectedUpdatedAt: version })

        expect(exam.updateMany).toHaveBeenCalledWith({ where: { id: 'exam-1', updatedAt: new Date(version) }, data: { courseName: 'Yeni ad' } })
      })

      it('rejects a date that is not a calendar day and a body without a version', async () => {
        expect((await patch({ date: '2026-02-30', expectedUpdatedAt: version })).status).toBe(400)
        expect((await patch({ date: '2026-12-09' })).status).toBe(400)
        expect(exam.updateMany).not.toHaveBeenCalled()
      })

      it('reports supervisors who already have another exam on the new day, not this one (excludeExamId)', async () => {
        serveTasks([...duties, duty('t-elsewhere', 'assistant-2', 'approved', { notes: '[SINAV] exam-7', description: 'Gözetmenlik: FIZ101 - Fizik' })])

        const body = await (await patch({ date: '2026-12-09', expectedUpdatedAt: version })).json()

        expect(body.sameDay).toEqual(['Name assistant-2'])
      })

      it('reports linked and legacy supervisors once when another live exam has the new date', async () => {
        const newDate = new Date('2026-12-09T00:00:00.000Z')
        const ownTask = duty('accepted', 'assistant-2', 'approved', { date: newDate })
        const legacy = { examId: 'exam-1', assistantId: 'assistant-4' }
        const assistantRows = ['assistant-1', 'assistant-2', 'assistant-4'].map((id) => person(id, `Name ${id}`))
        const fake = createFakeDb({
          exam: [lockedExam, { ...lockedExam, id: 'exam-10', date: newDate }, { ...lockedExam, id: 'other-department', department: 'DUIM', date: newDate }],
          examSupervisor: [
            ...lockedExam.supervisors, legacy,
            { examId: 'exam-10', assistantId: 'assistant-2' },
            { examId: 'exam-10', assistantId: 'assistant-4' },
            { examId: 'other-department', assistantId: 'assistant-1' },
          ],
          researchAssistant: assistantRows,
          task: [
            ownTask,
            duty('own-pending', 'assistant-1', 'assigned', { date: newDate }),
            duty('linked-other', 'assistant-2', 'assigned', { date: lockedExam.date, notes: '[SINAV] exam-10' }),
            duty('linked-duim', 'assistant-1', 'assigned', { date: newDate, notes: '[SINAV] other-department' }),
          ],
        })
        exam.findUnique.mockResolvedValue({ ...lockedExam, supervisors: [...lockedExam.supervisors, legacy], requiredSupervisors: 3 })
        exam.findMany.mockImplementation(fake.exam.findMany)
        task.findMany.mockImplementation(fake.task.findMany)
        researchAssistant.findMany.mockImplementation(fake.researchAssistant.findMany)

        const response = await patch({ date: '2026-12-09', expectedUpdatedAt: version })

        expect(response.status).toBe(200)
        expect(await response.json()).toMatchObject({ sameDay: ['Name assistant-2', 'Name assistant-4'], notified: 3 })
        expect(task.updateMany).toHaveBeenCalledWith({
          where: { id: { in: ['accepted', 'own-pending'] }, status: { not: 'rejected' } },
          data: { description: 'Gözetmenlik: ERS 1 - Engine Room Simulator', hoursWorked: '16:30-17:00', date: newDate },
        })
        expect(researchAssistant.update).not.toHaveBeenCalled()
        expect(notification.createMany).toHaveBeenCalledTimes(1)
      })

      it.each([['25:00-26:00', 400], ['10:00-09:00', 400], ['10:00-12:60', 400], ['0:00-23:59', 200]])(
        'PATCH validates exam time %s', async (timeSlot, status) => {
          const response = await patch({ timeSlot, expectedUpdatedAt: version })

          expect(response.status).toBe(status)
          expect(exam.updateMany).toHaveBeenCalledTimes(status === 200 ? 1 : 0)
        },
      )

      it('returns the version written by PATCH even when a later edit commits', async () => {
        const updatedAt = new Date('2026-12-01T09:00:00.000Z')
        const later = new Date('2026-12-01T09:01:00.000Z')
        let committed = false
        ;(db.$transaction as unknown as ReturnType<typeof vi.fn>).mockImplementationOnce(async (fn: (tx: typeof db) => unknown) => {
          const result = await fn(db)
          committed = true
          return result
        })
        exam.findMany.mockImplementation(async () => [{ ...lockedExam, updatedAt: committed ? later : updatedAt }])

        const body = await (await patch({ courseName: 'Yeni ad', expectedUpdatedAt: version })).json()

        expect(body.exam).toMatchObject({ id: 'exam-1', updatedAt: updatedAt.toISOString() })
        expect(body.barem).toBeNull()
      })
    })

    describe('barem change (kabul 6, 9c)', () => {
      const weekdayExam = { ...lockedExam, timeSlot: '10:00-12:00' }
      beforeEach(() => { exam.findUnique.mockResolvedValue(weekdayExam) })

      const weekendOffer = async () => {
        const response = await patch({ date: '2026-12-05', expectedUpdatedAt: version })
        expect(response.status).toBe(200)
        const body = await response.json()
        exam.findUnique.mockResolvedValue({ ...weekdayExam, day: 'Cumartesi', date: new Date('2026-12-05T00:00:00.000Z') })
        task.updateMany.mockClear()
        return body.barem
      }

      it('offers the new suggestion when a weekday 10:00 exam moves to Saturday 10:00', async () => {
        const body = await (await patch({ date: '2026-12-05', expectedUpdatedAt: version })).json()

        expect(body.barem).toEqual({
          impactToken: expect.stringMatching(/^[A-Za-z0-9_-]{43}$/),
          toId: 'cat-weekend',
          toName: 'Haftasonu sınavı',
          toPoints: 5,
          tasks: [
            { taskId: 't-pending', assistantId: 'assistant-1', assistantName: 'Name assistant-1', status: 'assigned', fromCategoryName: 'Gözetmenlik (1 sınav)', fromPoints: 4 },
            { taskId: 't-accepted', assistantId: 'assistant-2', assistantName: 'Name assistant-2', status: 'approved', fromCategoryName: 'Gözetmenlik (1 sınav)', fromPoints: 4 },
          ],
        })
        expect(task.updateMany).not.toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ points: expect.anything() }) }))
      })

      it('applies it on request: the accepted person moves by the difference, the pending one waits', async () => {
        const offer = await weekendOffer()
        queryRaw.mockClear()

        const response = await barem({ categoryId: 'cat-weekend', expectedUpdatedAt: version, impactToken: offer.impactToken })

        expect(response.status).toBe(200)
        expect(await response.json()).toMatchObject({ applied: ['t-pending', 't-accepted'], skipped: [] })
        expect(lockCalls()).toHaveLength(1)
        expect(task.updateMany).toHaveBeenCalledWith({
          where: { id: 't-accepted', points: 4, status: 'approved', categoryId: 'cat-weekday', notes: '[SINAV] exam-1', updatedAt: dutyUpdatedAt },
          data: expect.objectContaining({ points: 5, categoryId: 'cat-weekend' }),
        })
        expect(researchAssistant.update).toHaveBeenCalledTimes(1)
        expect(researchAssistant.update).toHaveBeenCalledWith({ where: { id: 'assistant-2' }, data: { totalPoints: { increment: 1 } } })
        expect(notification.create).toHaveBeenCalledTimes(2)
      })

      it('reoffers current impact after a supervisor accepts and waits for the second approval', async () => {
        const offer = await weekendOffer()
        serveTasks(duties.map((row) => row.id === 't-pending' ? { ...row, status: 'approved' } : row))
        const payload = { categoryId: 'cat-weekend', expectedUpdatedAt: version, impactToken: offer.impactToken }

        const stale = await barem(payload)

        expect(stale.status).toBe(409)
        const body = await stale.json()
        expect(body).toMatchObject({ error: 'BAREM_OFFER_CHANGED', barem: { toPoints: 5, tasks: [
          { taskId: 't-pending', status: 'approved', fromPoints: 4 },
          { taskId: 't-accepted', status: 'approved', fromPoints: 4 },
        ] } })
        expect(task.updateMany).not.toHaveBeenCalled()
        expect(researchAssistant.update).not.toHaveBeenCalled()
        expect(notification.create).not.toHaveBeenCalled()

        const approved = await barem({ ...payload, impactToken: body.barem.impactToken })

        expect(approved.status).toBe(200)
        expect(await approved.json()).toMatchObject({ applied: ['t-pending', 't-accepted'], skipped: [] })
        expect(researchAssistant.update).toHaveBeenCalledWith({ where: { id: 'assistant-1' }, data: { totalPoints: { increment: 1 } } })
        expect(researchAssistant.update).toHaveBeenCalledTimes(2)
      })

      it('reoffers when the target points change even if the same duties are affected', async () => {
        const offer = await weekendOffer()
        pointCategory.findMany.mockResolvedValue(baremCategories.map((category) => category.id === 'cat-weekend' ? { ...category, points: 9 } : category))
        const payload = { categoryId: 'cat-weekend', expectedUpdatedAt: version, impactToken: offer.impactToken }

        const stale = await barem(payload)

        expect(stale.status).toBe(409)
        const body = await stale.json()
        expect(body).toMatchObject({ error: 'BAREM_OFFER_CHANGED', barem: { toPoints: 9, tasks: offer.tasks } })
        expect(task.updateMany).not.toHaveBeenCalled()
        expect(researchAssistant.update).not.toHaveBeenCalled()
        expect(notification.create).not.toHaveBeenCalled()

        expect((await barem({ ...payload, impactToken: body.barem.impactToken })).status).toBe(200)
        expect(researchAssistant.update).toHaveBeenCalledWith({ where: { id: 'assistant-2' }, data: { totalPoints: { increment: 5 } } })
      })

      it('reoffers when a new duty replaces another with the same status and points', async () => {
        const offer = await weekendOffer()
        serveTasks(duties.map((row) => row.id === 't-pending' ? duty('t-replacement', 'assistant-5', 'assigned') : row))

        const response = await barem({ categoryId: 'cat-weekend', expectedUpdatedAt: version, impactToken: offer.impactToken })

        expect(response.status).toBe(409)
        expect(await response.json()).toMatchObject({ barem: { tasks: [
          { taskId: 't-replacement', assistantId: 'assistant-5', status: 'assigned' },
          { taskId: 't-accepted', assistantId: 'assistant-2', status: 'approved' },
        ] } })
        expect(task.updateMany).not.toHaveBeenCalled()
        expect(researchAssistant.update).not.toHaveBeenCalled()
        expect(notification.create).not.toHaveBeenCalled()
      })

      it('reapplying the same barem writes points and notices only once', async () => {
        const offer = await weekendOffer()
        const rows = duties.map((row) => ({ ...row }))
        serveTasks(rows)
        task.updateMany.mockImplementation(async ({ where, data }) => {
          const index = rows.findIndex((row) => row.id === where.id && row.status === where.status && row.points === where.points)
          if (index === -1) return { count: 0 }
          rows[index] = { ...rows[index], ...data }
          return { count: 1 }
        })
        const payload = { categoryId: 'cat-weekend', expectedUpdatedAt: version, impactToken: offer.impactToken }

        const first = await barem(payload)
        expect(first.status).toBe(200)
        expect(await first.json()).toMatchObject({ applied: ['t-pending', 't-accepted'], skipped: [] })
        expect(task.updateMany).toHaveBeenCalledTimes(2)
        expect(researchAssistant.update).toHaveBeenCalledTimes(1)
        expect(notification.create).toHaveBeenCalledTimes(2)
        task.updateMany.mockClear()
        researchAssistant.update.mockClear()
        notification.create.mockClear()

        const second = await barem(payload)
        expect(second.status).toBe(200)
        expect(await second.json()).toMatchObject({ applied: [], skipped: [] })
        expect(task.updateMany).not.toHaveBeenCalled()
        expect(researchAssistant.update).not.toHaveBeenCalled()
        expect(notification.create).not.toHaveBeenCalled()
      })

      it('writes zero points for a zero-point barem (kabul 9c)', async () => {
        pointCategory.findMany.mockResolvedValue(baremCategories.map((category) => category.id === 'cat-weekend' ? { ...category, points: 0 } : category))
        const offer = await weekendOffer()

        const response = await barem({ categoryId: 'cat-weekend', expectedUpdatedAt: version, impactToken: offer.impactToken })

        expect(response.status).toBe(200)
        expect(task.updateMany).toHaveBeenCalledWith(expect.objectContaining({ where: expect.objectContaining({ id: 't-accepted' }), data: expect.objectContaining({ points: 0 }) }))
        expect(researchAssistant.update).toHaveBeenCalledWith({ where: { id: 'assistant-2' }, data: { totalPoints: { increment: -4 } } })
      })

      it('reoffers after a period closes, then skips and reports the closed duty on approval', async () => {
        const offer = await weekendOffer()
        queryRaw.mockImplementation(async (sql: string[], ...values: unknown[]) => {
          const text = sql.join('?')
          if (text.includes('information_schema')) return [{ exists: true }]
          if (text.includes('AcademicPeriod')) return [{ status: values[0] === 't-accepted' ? 'closed' : 'open' }]
          return []
        })

        const payload = { categoryId: 'cat-weekend', expectedUpdatedAt: version, impactToken: offer.impactToken }
        const stale = await barem(payload)
        expect(stale.status).toBe(409)
        const current = await stale.json()
        expect(current.barem.tasks).toEqual([offer.tasks[0]])
        expect(task.updateMany).not.toHaveBeenCalled()
        expect(notification.create).not.toHaveBeenCalled()

        const body = await (await barem({ ...payload, impactToken: current.barem.impactToken })).json()

        expect(body.applied).toEqual(['t-pending'])
        expect(body.skipped).toEqual([{ taskId: 't-accepted', assistantName: 'Name assistant-2', reason: 'Kapalı dönemde görev değişikliği yapılamaz' }])
        expect(researchAssistant.update).not.toHaveBeenCalled()
      })

      it('refuses a stale version, an unknown or inactive barem, an Ar.Gör and the other department', async () => {
        const payload = { categoryId: 'cat-weekend', expectedUpdatedAt: version, impactToken: 'a'.repeat(43) }
        expect((await barem({ ...payload, expectedUpdatedAt: '2026-11-29T10:00:00.000Z' })).status).toBe(409)
        expect((await barem({ ...payload, categoryId: 'missing' })).status).toBe(400)
        requireSessionMock.mockResolvedValue(regularUser)
        expect((await barem(payload)).status).toBe(403)
        requireSessionMock.mockResolvedValue(adminUser)
        exam.findUnique.mockResolvedValue({ ...weekdayExam, department: 'DUIM' })
        expect((await barem(payload)).status).toBe(403)
        expect(task.updateMany).not.toHaveBeenCalled()
      })

      it('does not apply a barem without an impact token', async () => {
        const response = await barem({ categoryId: 'cat-weekend', expectedUpdatedAt: version })

        expect(response.status).toBe(400)
        expect(task.updateMany).not.toHaveBeenCalled()
      })
    })

    describe('existing exam writes take the exam lock first (spec 3.0)', () => {
      beforeEach(() => {
        exam.findUnique.mockResolvedValue(examRecord)
        task.findMany.mockResolvedValue([])
      })

      it('POST /api/exam-supervisors', async () => {
        const response = await addSupervisor(jsonRequest('/api/exam-supervisors', { examId: 'exam-1', assistantId: 'assistant-1' }))

        expect(response.status).toBe(201)
        expect(lockCalls()).toHaveLength(1)
        expect(queryRaw.mock.invocationCallOrder[0]).toBeLessThan(exam.findUnique.mock.invocationCallOrder[0])
        expect(db.$transaction).toHaveBeenCalledTimes(1)
      })

      it('POST /api/exam-supervisors writes zero points for a zero-point barem (kabul 9c)', async () => {
        pointCategory.findMany.mockResolvedValue([...baremCategories, { id: 'cat-zero', name: 'Gönüllü gözetmenlik', points: 0 }])

        await addSupervisor(jsonRequest('/api/exam-supervisors', { examId: 'exam-1', assistantId: 'assistant-1', categoryId: 'cat-zero' }))

        expect(task.create).toHaveBeenCalledWith({ data: expect.objectContaining({ points: 0, categoryId: 'cat-zero' }) })
      })

      it('POST /api/exam-supervisors sends no mail when the write fails', async () => {
        task.create.mockRejectedValue(new Error('db down'))

        const response = await addSupervisor(jsonRequest('/api/exam-supervisors', { examId: 'exam-1', assistantId: 'assistant-1' }))

        expect(response.status).toBe(500)
        expect(sendEmail).not.toHaveBeenCalled()
      })

      it('POST /api/supervisor-assign', async () => {
        await assignSupervisors(jsonRequest('/api/supervisor-assign', { examId: 'exam-1' }))

        expect(lockCalls()).toHaveLength(1)
        expect(queryRaw.mock.invocationCallOrder[0]).toBeLessThan(exam.findUnique.mock.invocationCallOrder[0])
        expect(db.$transaction).toHaveBeenCalledTimes(1)
      })

      it('DELETE /api/exams', async () => {
        await deleteExamRoute(new Request('http://localhost/api/exams?id=exam-1', { method: 'DELETE' }))

        expect(lockCalls()).toHaveLength(1)
        expect(queryRaw.mock.invocationCallOrder[0]).toBeLessThan(exam.findUnique.mock.invocationCallOrder[0])
      })
    })
  })
})
