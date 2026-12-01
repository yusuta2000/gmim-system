import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/db', () => {
  const db = {
    exam: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      delete: vi.fn(),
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
    },
    notification: {
      create: vi.fn(),
      createMany: vi.fn(),
    },
    $transaction: vi.fn(),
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
import { POST as addSupervisor } from '@/app/api/exam-supervisors/route'
import type { SessionUser } from '@/lib/auth/session-repository'
import { hasPasswordKey, project, storedAssistant } from '@/test/prisma-projection'

const exam = db.exam as unknown as {
  findMany: ReturnType<typeof vi.fn>
  findUnique: ReturnType<typeof vi.fn>
  create: ReturnType<typeof vi.fn>
  delete: ReturnType<typeof vi.fn>
}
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
const task = db.task as unknown as { findFirst: ReturnType<typeof vi.fn>; findMany: ReturnType<typeof vi.fn>; create: ReturnType<typeof vi.fn>; deleteMany: ReturnType<typeof vi.fn> }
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
            assistant: { select: { id: true, name: true } },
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
    expect(examSupervisor.create).not.toHaveBeenCalled()
  })

  it('supervisor assignment passes the new task id to the mail', async () => {
    task.create.mockResolvedValue({ id: 'task-new' })

    await assignSupervisors(jsonRequest('/api/supervisor-assign', { examId: 'exam-1' }))

    expect(sendEmail).toHaveBeenCalledWith('assistant@example.com', 'Gözetmenlik Ataması', expect.any(String), { link: '/tasks/task-new?department=GMIM' })
  })

  it('schedules e-mail with after() instead of awaiting it', async () => {
    afterState.deferred = true
    task.create.mockResolvedValue({ id: 'task-new' })

    const response = await assignSupervisors(jsonRequest('/api/supervisor-assign', { examId: 'exam-1' }))

    expect(response.status).toBe(200)
    expect(sendEmail).not.toHaveBeenCalled()
    expect(afterState.queued).toHaveLength(1)
    await afterState.queued[0]()
    expect(sendEmail).toHaveBeenCalledWith('assistant@example.com', 'Gözetmenlik Ataması', expect.any(String), { link: '/tasks/task-new?department=GMIM' })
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

    expect(sendEmail).toHaveBeenCalledWith('assistant@example.com', 'Gözetmenlik Ataması', expect.any(String), { link: '/tasks/task-new?department=GMIM' })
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
      { assistantId: 'assistant-1', status: 'assigned', notes: '[SINAV] exam-1', assistant: { id: 'assistant-1', name: 'Assistant' } },
      { assistantId: 'assistant-2', status: 'rejected', notes: '[SINAV] exam-1\n\n[RET_SEBEBI]\nRaporluyum', assistant: { id: 'assistant-2', name: 'Other' } },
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
      { assistantId: 'user-1', status: 'assigned', notes: '[SINAV] exam-1', categoryId: 'cat-weekday', assistant: { id: 'user-1', name: 'Me' } },
      { assistantId: 'assistant-2', status: 'rejected', notes: '[SINAV] exam-1', categoryId: 'cat-weekday', assistant: { id: 'assistant-2', name: 'Other' } },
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
      { assistantId: 'assistant-2', status: 'rejected', notes: '[SINAV] exam-1', categoryId: 'cat-weekday', assistant: { id: 'assistant-2', name: 'Other' } },
      { assistantId: 'assistant-3', status: 'approved', notes: '[SINAV] exam-1', categoryId: 'cat-weekend', assistant: { id: 'assistant-3', name: 'Someone Else' } },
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
    researchAssistant.findUnique.mockResolvedValue({ ...assistant, department: 'DUIM' })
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
    task.findMany.mockResolvedValue([{ assistantId: 'assistant-1', description: 'Gözetmenlik: FIZ101 - Fizik', hoursWorked: '13:00-15:00', notes: '[SINAV] exam-9', category: null }])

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

  it('auto assignment skips someone who already has the same course that day', async () => {
    task.findMany.mockResolvedValue([{ assistantId: 'assistant-1', description: 'ABC gözetmenlik', hoursWorked: null, notes: null, category: null }])

    await assignSupervisors(jsonRequest('/api/supervisor-assign', { examId: 'exam-1' }))

    expect(examSupervisor.create).not.toHaveBeenCalled()
  })

  it('deleting an exam removes pending duties but keeps accepted ones and their points', async () => {
    task.findMany.mockResolvedValue([
      { id: 't-pending', assistantId: 'assistant-1', status: 'assigned', notes: '[SINAV] exam-1' },
      { id: 't-accepted', assistantId: 'assistant-2', status: 'approved', notes: '[SINAV] exam-1' },
      { id: 't-other', assistantId: 'assistant-3', status: 'assigned', notes: '[SINAV] exam-10' },
    ])

    const response = await deleteExamRoute(new Request('http://localhost/api/exams?id=exam-1', { method: 'DELETE' }))

    expect(response.status).toBe(200)
    expect(await response.json()).toMatchObject({ removedPending: 1, keptAccepted: 1 })
    expect(task.deleteMany).toHaveBeenCalledWith({ where: { id: { in: ['t-pending'] }, status: 'assigned' } })
    expect(researchAssistant.update).not.toHaveBeenCalled()
    expect(examSupervisor.deleteMany).toHaveBeenCalledWith({ where: { examId: 'exam-1' } })
    expect(exam.delete).toHaveBeenCalledWith({ where: { id: 'exam-1' } })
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
})
