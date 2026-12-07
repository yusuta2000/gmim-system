import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/db', () => ({
  db: {
    $transaction: vi.fn(async (callback) => callback(db)),
    $queryRaw: vi.fn(),
    $executeRaw: vi.fn(),
    task: {
      count: vi.fn(),
      findMany: vi.fn(),
      findFirst: vi.fn(),
      findUnique: vi.fn(),
      findUniqueOrThrow: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      updateMany: vi.fn(),
      delete: vi.fn(),
      deleteMany: vi.fn(),
    },
    researchAssistant: {
      findUnique: vi.fn(),
      findMany: vi.fn(),
      update: vi.fn(),
    },
    notification: {
      create: vi.fn(),
    },
    pointCategory: {
      findUnique: vi.fn(),
    },
    examSupervisor: {
      deleteMany: vi.fn(),
    },
  },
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

vi.mock('@/lib/email', () => ({ sendEmail: vi.fn() }))

import { db } from '@/lib/db'
import { sendEmail } from '@/lib/email'
import { requireSession, UnauthenticatedError } from '@/lib/auth/session'
import { GET as getTasks, POST as createTask } from '@/app/api/tasks/route'
import { GET as getPendingTasks, PUT as approveTask } from '@/app/api/approve-task/route'
import { PUT as respondTask } from '@/app/api/respond-task/route'
import { DELETE as deleteTask } from '@/app/api/delete-task/route'
import type { SessionUser } from '@/lib/auth/session-repository'
import { hasPasswordKey, project, storedAssistant } from '@/test/prisma-projection'
import { applyWhere } from '@/test/apply-where'

const task = db.task as unknown as {
  count: ReturnType<typeof vi.fn>
  findMany: ReturnType<typeof vi.fn>
  findFirst: ReturnType<typeof vi.fn>
  findUnique: ReturnType<typeof vi.fn>
  findUniqueOrThrow: ReturnType<typeof vi.fn>
  create: ReturnType<typeof vi.fn>
  update: ReturnType<typeof vi.fn>
  updateMany: ReturnType<typeof vi.fn>
  delete: ReturnType<typeof vi.fn>
  deleteMany: ReturnType<typeof vi.fn>
}
const queryRaw = db.$queryRaw as unknown as ReturnType<typeof vi.fn>
const executeRaw = db.$executeRaw as unknown as ReturnType<typeof vi.fn>
const researchAssistant = db.researchAssistant as unknown as {
  findUnique: ReturnType<typeof vi.fn>
  findMany: ReturnType<typeof vi.fn>
  update: ReturnType<typeof vi.fn>
}
const notification = db.notification as unknown as {
  create: ReturnType<typeof vi.fn>
}
const pointCategory = db.pointCategory as unknown as {
  findUnique: ReturnType<typeof vi.fn>
}
const requireSessionMock = requireSession as unknown as ReturnType<typeof vi.fn>
const sendEmailMock = sendEmail as unknown as ReturnType<typeof vi.fn>

const adminUser: SessionUser = { id: 'admin-1', role: 'admin', department: 'GMIM' }
const regularUser: SessionUser = { id: 'user-1', role: 'user', department: 'GMIM' }
const targetAssistant = { id: 'target-1', name: 'Target User', department: 'GMIM' }
const baseTask = {
  id: 'task-1',
  assistantId: 'target-1',
  description: 'Task',
  points: 5,
  status: 'pending',
  updatedAt: new Date('2026-12-03T12:00:00Z'),
  assistant: targetAssistant,
  categoryId: null,
  category: null,
}
const createBody = {
  description: 'Task',
  date: '2026-01-01',
  assistantId: 'target-1',
  points: 5,
  source: 'temsilci_assigned',
  assignedBy: 'forged-admin',
}

function jsonRequest(path: string, body: unknown) {
  return new Request(`http://localhost${path}`, {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

describe('task routes', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    requireSessionMock.mockResolvedValue(adminUser)
    task.findMany.mockResolvedValue([baseTask])
    task.count.mockResolvedValue(1)
    task.findFirst.mockResolvedValue({ number: 3 })
    task.findUnique.mockResolvedValue(baseTask)
    task.findUniqueOrThrow.mockResolvedValue(baseTask)
    task.create.mockResolvedValue({ ...baseTask, status: 'assigned' })
    task.update.mockResolvedValue(baseTask)
    task.updateMany.mockResolvedValue({ count: 1 })
    task.delete.mockResolvedValue({})
    task.deleteMany.mockResolvedValue({ count: 1 })
    queryRaw.mockResolvedValue([{ exists: false }])
    executeRaw.mockResolvedValue(1)
    researchAssistant.findUnique.mockResolvedValue(targetAssistant)
    researchAssistant.findMany.mockResolvedValue([{ id: 'manager-1' }])
    researchAssistant.update.mockResolvedValue({})
    notification.create.mockResolvedValue({})
    pointCategory.findUnique.mockResolvedValue({ id: 'category-1', name: 'Category', points: 5, isActive: true })
  })

  it('tasks GET rejects unauthenticated requests', async () => {
    requireSessionMock.mockRejectedValue(new UnauthenticatedError())

    const response = await getTasks(new Request('http://localhost/api/tasks?department=GMIM'))

    expect(response.status).toBe(401)
    expect(task.findMany).not.toHaveBeenCalled()
  })

  it('tasks GET limits regular users to their own tasks', async () => {
    requireSessionMock.mockResolvedValue(regularUser)

    const response = await getTasks(new Request('http://localhost/api/tasks?department=GMIM'))

    expect(response.status).toBe(200)
    expect(task.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { assistant: { department: 'GMIM' }, assistantId: 'user-1' },
      skip: 0,
      take: 20,
      orderBy: [{ date: 'desc' }, { createdAt: 'desc' }, { id: 'desc' }],
    }))
    await expect(response.json()).resolves.toEqual({
      items: [{ ...baseTask, updatedAt: baseTask.updatedAt.toISOString(), notes: null, rejectionReason: null }],
      page: 1,
      pageSize: 20,
      total: 1,
      totalPages: 1,
    })
  })

  it('tasks GET applies manager filters and bounded pagination', async () => {
    const response = await getTasks(new Request(
      'http://localhost/api/tasks?department=GMIM&page=2&pageSize=10&search=rapor&status=approved&assistantId=target-1&categoryId=category-1&dateFrom=2026-01-01&dateTo=2026-01-31',
    ))

    expect(response.status).toBe(200)
    expect(task.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: {
        assistant: { department: 'GMIM' },
        assistantId: 'target-1',
        categoryId: 'category-1',
        status: { in: ['approved'] },
        description: { contains: 'rapor', mode: 'insensitive' },
        date: {
          gte: new Date('2026-01-01T00:00:00.000Z'),
          lte: new Date('2026-01-31T23:59:59.999Z'),
        },
      },
      skip: 10,
      take: 10,
    }))
  })

  it('tasks GET rejects invalid filter values without querying the database', async () => {
    const response = await getTasks(new Request('http://localhost/api/tasks?page=0&pageSize=500&status=unknown'))

    expect(response.status).toBe(400)
    await expect(response.json()).resolves.toEqual(expect.objectContaining({ error: 'VALIDATION_ERROR' }))
    expect(task.findMany).not.toHaveBeenCalled()
  })

  it('tasks GET rejects cross-department access for department managers', async () => {
    const response = await getTasks(new Request('http://localhost/api/tasks?department=DUIM'))

    expect(response.status).toBe(403)
    await expect(response.json()).resolves.toEqual({ error: 'FORBIDDEN' })
    expect(task.findMany).not.toHaveBeenCalled()
  })

  it('tasks POST rejects creating tasks for another assistant by a regular user', async () => {
    requireSessionMock.mockResolvedValue(regularUser)

    const response = await createTask(jsonRequest('/api/tasks', createBody))

    expect(response.status).toBe(403)
    expect(task.create).not.toHaveBeenCalled()
  })

  it('tasks POST ignores forged assignedBy and uses the session manager', async () => {
    const response = await createTask(jsonRequest('/api/tasks', createBody))

    expect(response.status).toBe(201)
    expect(task.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({
        assignedBy: 'admin-1',
        assistantId: 'target-1',
        status: 'assigned',
      }),
    }))
    expect(executeRaw).toHaveBeenCalled()
    expect(db.$transaction).toHaveBeenCalled()
  })

  it('tasks POST derives category points on the server', async () => {
    const response = await createTask(jsonRequest('/api/tasks', {
      ...createBody,
      categoryId: 'category-1',
      points: 999,
    }))

    expect(response.status).toBe(201)
    expect(task.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ categoryId: 'category-1', points: 5 }),
    }))
  })

  it('tasks POST rejects cross-department target assignment', async () => {
    researchAssistant.findUnique.mockResolvedValue({ ...targetAssistant, department: 'DUIM' })

    const response = await createTask(jsonRequest('/api/tasks', createBody))

    expect(response.status).toBe(403)
    expect(task.create).not.toHaveBeenCalled()
  })

  it('tasks POST kind=accepted lets a manager record an accepted task in one step, adds points, notes the recorder and skips email (Q3)', async () => {
    requireSessionMock.mockResolvedValue({ ...adminUser, name: 'Sinan Coşkun' })
    task.create.mockResolvedValue({ ...baseTask, status: 'approved', points: 5, assistant: { ...targetAssistant, email: 'target@example.com', role: 'user' } })

    const response = await createTask(jsonRequest('/api/tasks', {
      ...createBody,
      kind: 'accepted',
      notes: 'Telefonda konuşuldu',
    }))

    expect(response.status).toBe(201)
    expect(task.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({
        status: 'approved',
        source: 'temsilci_assigned',
        assignedBy: 'admin-1',
        assistantId: 'target-1',
        points: 5,
        notes: expect.stringMatching(/^Telefonda konuşuldu\n\nKabul kaydı: Sinan Coşkun \(.+\)$/),
      }),
    }))
    expect(researchAssistant.update).toHaveBeenCalledWith({
      where: { id: 'target-1' },
      data: { totalPoints: { increment: 5 } },
    })
    expect(notification.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({
        assistantId: 'target-1',
        type: 'success',
        relatedId: 'task-1',
      }),
    }))
    expect(sendEmailMock).not.toHaveBeenCalled()
  })

  it('tasks POST kind=accepted with 0 points does not increment totalPoints', async () => {
    requireSessionMock.mockResolvedValue({ ...adminUser, name: 'Sinan Coşkun' })
    task.create.mockResolvedValue({ ...baseTask, status: 'approved', points: 0 })

    const response = await createTask(jsonRequest('/api/tasks', {
      ...createBody,
      points: 0,
      kind: 'accepted',
    }))

    expect(response.status).toBe(201)
    expect(researchAssistant.update).not.toHaveBeenCalled()
    expect(sendEmailMock).not.toHaveBeenCalled()
  })

  it('tasks POST kind=accepted returns 403 for a regular user (even for themselves)', async () => {
    requireSessionMock.mockResolvedValue(regularUser)
    researchAssistant.findUnique.mockResolvedValue({ id: 'user-1', name: 'User One', department: 'GMIM' })

    const response = await createTask(jsonRequest('/api/tasks', {
      ...createBody,
      assistantId: 'user-1',
      kind: 'accepted',
    }))

    expect(response.status).toBe(403)
    expect(task.create).not.toHaveBeenCalled()
    expect(researchAssistant.update).not.toHaveBeenCalled()
  })

  it('tasks POST kind=accepted returns 403 when a manager tries to record their own task as directly accepted', async () => {
    requireSessionMock.mockResolvedValue({ ...adminUser, name: 'Sinan Coşkun' })
    researchAssistant.findUnique.mockResolvedValue({ id: 'admin-1', name: 'Sinan Coşkun', department: 'GMIM' })

    const response = await createTask(jsonRequest('/api/tasks', {
      ...createBody,
      assistantId: 'admin-1',
      kind: 'accepted',
    }))

    expect(response.status).toBe(403)
    expect(task.create).not.toHaveBeenCalled()
    expect(researchAssistant.update).not.toHaveBeenCalled()
  })

  it('approve-task GET requires a manager session and department access', async () => {
    requireSessionMock.mockResolvedValue(regularUser)

    const forbidden = await getPendingTasks(new Request('http://localhost/api/approve-task?department=GMIM'))
    expect(forbidden.status).toBe(403)

    requireSessionMock.mockResolvedValue(adminUser)
    const crossDepartment = await getPendingTasks(new Request('http://localhost/api/approve-task?department=DUIM'))
    expect(crossDepartment.status).toBe(403)

    const allowed = await getPendingTasks(new Request('http://localhost/api/approve-task?department=GMIM'))
    expect(allowed.status).toBe(200)
    expect(task.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { status: 'pending', assistant: { department: 'GMIM' } },
    }))
  })

  it('approve-task PUT ignores reviewerId and records the session reviewer', async () => {
    const response = await approveTask(jsonRequest('/api/approve-task', {
      taskId: 'task-1',
      action: 'approve',
      reviewerId: 'forged-admin',
    }))

    expect(response.status).toBe(200)
    expect(task.updateMany).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({ id: 'task-1', status: 'pending' }),
      data: { status: 'approved', assignedBy: 'admin-1' },
    }))
    expect(researchAssistant.update).toHaveBeenCalledWith({
      where: { id: 'target-1' },
      data: { totalPoints: { increment: 5 } },
    })
  })

  it('approve-task PUT rejects cross-department task review', async () => {
    task.findUnique.mockResolvedValue({ ...baseTask, assistant: { ...targetAssistant, department: 'DUIM' } })

    const response = await approveTask(jsonRequest('/api/approve-task', {
      taskId: 'task-1',
      action: 'approve',
      reviewerId: 'forged-admin',
    }))

    expect(response.status).toBe(403)
    expect(task.updateMany).not.toHaveBeenCalled()
  })

  it('approve-task PUT awards the points on the written row when they change before the review update', async () => {
    const current = { ...baseTask, points: 6 }
    task.updateMany.mockImplementationOnce(async ({ where }) => ({ count: applyWhere({}, 'task', current, where) ? 1 : 0 }))
    task.findUniqueOrThrow.mockResolvedValueOnce({ ...current, status: 'approved' })

    const response = await approveTask(jsonRequest('/api/approve-task', { taskId: 'task-1', action: 'approve' }))

    expect(response.status).toBe(200)
    expect(await response.json()).toMatchObject({ count: 1, task: { id: 'task-1', points: 6 } })
    expect(researchAssistant.update).toHaveBeenCalledWith({ where: { id: 'target-1' }, data: { totalPoints: { increment: 6 } } })
    expect(notification.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ message: expect.stringContaining('+6 puan') }),
    }))
  })

  it('approve-task PUT returns conflict and does not increment points after a previous review', async () => {
    task.updateMany.mockResolvedValue({ count: 0 })

    const response = await approveTask(jsonRequest('/api/approve-task', {
      taskId: 'task-1',
      action: 'approve',
    }))

    expect(response.status).toBe(409)
    expect(researchAssistant.update).not.toHaveBeenCalled()
    expect(notification.create).not.toHaveBeenCalled()
  })

  it('approve-task PUT rejects closed-period tasks before changing points', async () => {
    queryRaw
      .mockResolvedValueOnce([{ exists: true }])
      .mockResolvedValueOnce([{ status: 'closed' }])

    const response = await approveTask(jsonRequest('/api/approve-task', {
      taskId: 'task-1',
      action: 'approve',
    }))

    expect(response.status).toBe(409)
    expect(task.updateMany).not.toHaveBeenCalled()
    expect(researchAssistant.update).not.toHaveBeenCalled()
    expect(notification.create).not.toHaveBeenCalled()
  })

  it('respond-task PUT rejects forged responderId when session user is not assigned', async () => {
    requireSessionMock.mockResolvedValue(regularUser)
    task.findUnique.mockResolvedValue({ ...baseTask, status: 'assigned', assistantId: 'other-user' })

    const response = await respondTask(jsonRequest('/api/respond-task', {
      taskId: 'task-1',
      action: 'accept',
      responderId: 'other-user',
    }))

    expect(response.status).toBe(403)
    expect(task.update).not.toHaveBeenCalled()
  })

  it('respond-task PUT lets a same-department manager accept an assigned task on behalf of the assistant, notes the recorder and skips email (Q3)', async () => {
    requireSessionMock.mockResolvedValue({ ...adminUser, name: 'Sinan Coşkun' })
    const assigned = {
      ...baseTask,
      points: 5,
      status: 'assigned',
      notes: 'Sınav notu',
      assistantId: 'target-1',
      assistant: { ...storedAssistant, id: 'target-1', name: 'Target User', department: 'GMIM' },
    }
    task.findUnique.mockResolvedValue(assigned)
    task.findUniqueOrThrow.mockResolvedValue({ id: 'task-1', points: 5, assistant: { department: 'GMIM' } })

    const response = await respondTask(jsonRequest('/api/respond-task', {
      taskId: 'task-1',
      action: 'accept',
    }))

    expect(response.status).toBe(200)
    expect(task.updateMany).toHaveBeenCalledWith({
      where: { id: 'task-1', assistantId: 'target-1', status: 'assigned', points: 5 },
      data: {
        status: 'approved',
        notes: expect.stringMatching(/^Sınav notu\n\nKabul kaydı: Sinan Coşkun \(.+\)$/),
      },
    })
    expect(researchAssistant.update).toHaveBeenCalledWith({
      where: { id: 'target-1' },
      data: { totalPoints: { increment: 5 } },
    })
    expect(notification.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({
        assistantId: 'target-1',
        type: 'success',
        relatedId: 'task-1',
      }),
    }))
    expect(sendEmailMock).not.toHaveBeenCalled()
  })

  it('respond-task PUT lets a same-department manager reject an assigned task on behalf of the assistant with a reason and skips email', async () => {
    requireSessionMock.mockResolvedValue({ ...adminUser, name: 'Sinan Coşkun' })
    const assigned = {
      ...baseTask,
      points: 5,
      status: 'assigned',
      source: 'auto_assigned',
      notes: '[SINAV] exam-7',
      assistantId: 'target-1',
      assistant: { ...storedAssistant, id: 'target-1', name: 'Target User', department: 'GMIM' },
    }
    task.findUnique.mockResolvedValue(assigned)
    task.findUniqueOrThrow.mockResolvedValue({ id: 'task-1', points: 5, assistant: { department: 'GMIM' } })

    const response = await respondTask(jsonRequest('/api/respond-task', {
      taskId: 'task-1',
      action: 'reject',
      rejectionReason: 'Telefonda ders çakışması bildirdi',
    }))

    expect(response.status).toBe(200)
    expect(task.updateMany).toHaveBeenCalledWith({
      where: { id: 'task-1', assistantId: 'target-1', status: 'assigned', points: 5 },
      data: {
        status: 'rejected',
        notes: expect.stringMatching(/^\[SINAV\] exam-7\n\n\[RET_SEBEBI\]\nTelefonda ders çakışması bildirdi \(Kaydeden: Sinan Coşkun, .+\)$/),
      },
    })
    expect(db.examSupervisor.deleteMany).toHaveBeenCalledWith({ where: { examId: 'exam-7', assistantId: 'target-1' } })
    expect(notification.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({
        assistantId: 'target-1',
        type: 'warning',
        relatedId: 'task-1',
      }),
    }))
    expect(sendEmailMock).not.toHaveBeenCalled()
  })

  it('respond-task PUT returns 403 when a manager of another department responds on behalf of an assistant', async () => {
    requireSessionMock.mockResolvedValue({ id: 'admin-duim', role: 'admin', department: 'DUIM', name: 'DUIM Temsilci' })
    task.findUnique.mockResolvedValue({
      ...baseTask,
      status: 'assigned',
      assistantId: 'target-1',
      assistant: { ...storedAssistant, id: 'target-1', department: 'GMIM' },
    })

    const response = await respondTask(jsonRequest('/api/respond-task', {
      taskId: 'task-1',
      action: 'accept',
    }))

    expect(response.status).toBe(403)
    expect(task.updateMany).not.toHaveBeenCalled()
    expect(researchAssistant.update).not.toHaveBeenCalled()
  })

  it.each([6, 0])('respond-task PUT returns the assigned user only the task id and written points (%i)', async (points) => {
    requireSessionMock.mockResolvedValue(regularUser)
    const assigned = {
      ...baseTask,
      points,
      status: 'assigned',
      assistantId: 'user-1',
      assistant: { ...storedAssistant, id: 'user-1', department: 'GMIM' },
    }
    task.findUnique.mockResolvedValue(assigned)
    task.findUniqueOrThrow.mockResolvedValue({ ...assigned, status: 'approved' })

    const response = await respondTask(jsonRequest('/api/respond-task', {
      taskId: 'task-1',
      action: 'accept',
      responderId: 'forged-user',
    }))

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({
      message: 'Görev kabul edildi, puan eklendi',
      task: { id: 'task-1', points },
    })
    expect(task.updateMany).toHaveBeenCalledWith({
      where: { id: 'task-1', assistantId: 'user-1', status: 'assigned', points },
      data: { status: 'approved' },
    })
    if (points > 0) {
      expect(researchAssistant.update).toHaveBeenCalledWith({ where: { id: 'user-1' }, data: { totalPoints: { increment: points } } })
    } else {
      expect(researchAssistant.update).not.toHaveBeenCalled()
    }
  })

  it('respond-task PUT requires a rejection reason before changing the task', async () => {
    requireSessionMock.mockResolvedValue(regularUser)

    const response = await respondTask(jsonRequest('/api/respond-task', {
      taskId: 'task-1',
      action: 'reject',
      rejectionReason: '   ',
    }))

    expect(response.status).toBe(400)
    expect(task.updateMany).not.toHaveBeenCalled()
  })

  it('respond-task PUT stores and notifies managers about the rejection reason', async () => {
    requireSessionMock.mockResolvedValue(regularUser)
    task.findUnique.mockResolvedValue({
      ...baseTask,
      notes: 'Planlama notu',
      status: 'assigned',
      assistantId: 'user-1',
      assistant: { id: 'user-1', name: 'User One', department: 'GMIM' },
    })

    const response = await respondTask(jsonRequest('/api/respond-task', {
      taskId: 'task-1',
      action: 'reject',
      rejectionReason: 'Ders programımla çakışıyor',
    }))

    expect(response.status).toBe(200)
    expect(task.updateMany).toHaveBeenCalledWith({
      where: { id: 'task-1', assistantId: 'user-1', status: 'assigned', points: 5 },
      data: {
        status: 'rejected',
        notes: 'Planlama notu\n\n[RET_SEBEBI]\nDers programımla çakışıyor',
      },
    })
    expect(notification.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({
        type: 'task_rejected',
        message: expect.stringContaining('Ders programımla çakışıyor'),
      }),
    }))
  })

  it('respond-task PUT rejects already processed assigned tasks without points', async () => {
    requireSessionMock.mockResolvedValue(regularUser)
    task.findUnique.mockResolvedValue({
      ...baseTask,
      status: 'approved',
      assistantId: 'user-1',
      assistant: { id: 'user-1', name: 'User One', department: 'GMIM' },
    })
    task.updateMany.mockResolvedValue({ count: 0 })

    const response = await respondTask(jsonRequest('/api/respond-task', {
      taskId: 'task-1',
      action: 'accept',
    }))

    expect(response.status).toBe(409)
    expect(researchAssistant.update).not.toHaveBeenCalled()
  })

  it.each(['accept', 'reject'] as const)('locks the exam before %s and treats changed points as a conflict', async (action) => {
    requireSessionMock.mockResolvedValue(regularUser)
    task.findUnique.mockResolvedValue({
      ...baseTask, assistantId: regularUser.id, status: 'assigned', source: 'auto_assigned', notes: '[SINAV] exam-9',
    })
    task.updateMany.mockImplementationOnce(async ({ where }) => ({ count: where.points === 5 ? 0 : 1 }))

    const response = await respondTask(jsonRequest('/api/respond-task', { taskId: 'task-1', action, rejectionReason: 'Raporluyum' }))

    expect(response.status).toBe(409)
    expect(await response.json()).toMatchObject({ error: 'CONFLICT' })
    const lock = queryRaw.mock.calls.findIndex(([sql, id]) => sql.join('?').includes('FOR UPDATE') && id === 'exam-9')
    expect(lock).toBeGreaterThanOrEqual(0)
    expect(queryRaw.mock.invocationCallOrder[lock]).toBeLessThan(task.updateMany.mock.invocationCallOrder[0])
    expect(researchAssistant.update).not.toHaveBeenCalled()
    expect(notification.create).not.toHaveBeenCalled()
  })

  it('locks the exam before deleting its task', async () => {
    task.findUnique.mockResolvedValue({ ...baseTask, source: 'auto_assigned', notes: '[SINAV] exam-9' })

    const response = await deleteTask(new Request('http://localhost/api/delete-task?id=task-1', { method: 'DELETE' }))

    expect(response.status).toBe(200)
    const lock = queryRaw.mock.calls.findIndex(([sql, id]) => sql.join('?').includes('FOR UPDATE') && id === 'exam-9')
    expect(lock).toBeGreaterThanOrEqual(0)
    expect(queryRaw.mock.invocationCallOrder[lock]).toBeLessThan(task.deleteMany.mock.invocationCallOrder[0])
  })

  it('delete-task rejects non-manager sessions', async () => {
    requireSessionMock.mockResolvedValue(regularUser)

    const response = await deleteTask(new Request('http://localhost/api/delete-task?id=task-1&requesterId=forged-admin'))

    expect(response.status).toBe(403)
    expect(task.deleteMany).not.toHaveBeenCalled()
  })

  it('delete-task rejects cross-department deletion and ignores requesterId', async () => {
    task.findUnique.mockResolvedValue({ ...baseTask, assistant: { ...targetAssistant, department: 'DUIM' } })

    const response = await deleteTask(new Request('http://localhost/api/delete-task?id=task-1&requesterId=forged-admin'))

    expect(response.status).toBe(403)
    expect(task.deleteMany).not.toHaveBeenCalled()
  })

  it('delete-task deletes a session-authorized task and adjusts approved points', async () => {
    task.findUnique.mockResolvedValue({ ...baseTask, status: 'approved' })

    const response = await deleteTask(new Request('http://localhost/api/delete-task?id=task-1&requesterId=forged-admin'))

    expect(response.status).toBe(200)
    expect(researchAssistant.update).toHaveBeenCalledWith({
      where: { id: 'target-1' },
      data: { totalPoints: { decrement: 5 } },
    })
    expect(task.deleteMany).toHaveBeenCalledWith({ where: { id: 'task-1', status: 'approved', points: 5 } })
  })

  it('delete-task is conditional: when the task was accepted or changed meanwhile, 409 and the total is not touched (kabul 9a)', async () => {
    task.findUnique.mockResolvedValue({ ...baseTask, status: 'assigned', source: 'auto_assigned', notes: '[SINAV] exam-9' })
    task.deleteMany.mockResolvedValue({ count: 0 })

    const response = await deleteTask(new Request('http://localhost/api/delete-task?id=task-1', { method: 'DELETE' }))

    expect(response.status).toBe(409)
    expect(task.deleteMany).toHaveBeenCalledWith({ where: { id: 'task-1', status: 'assigned', points: 5 } })
    expect(researchAssistant.update).not.toHaveBeenCalled()
    expect(notification.create).not.toHaveBeenCalled()
  })

  it('deleting an old rejected supervision task keeps the re-added supervisor row (kabul 9b)', async () => {
    const examSupervisor = (db as unknown as { examSupervisor: { deleteMany: ReturnType<typeof vi.fn> } }).examSupervisor
    task.findUnique.mockResolvedValue({ ...baseTask, status: 'rejected', source: 'auto_assigned', notes: '[SINAV] exam-9\n\n[RET_SEBEBI]\nRaporluyum' })

    const response = await deleteTask(new Request('http://localhost/api/delete-task?id=task-1', { method: 'DELETE' }))

    expect(response.status).toBe(200)
    expect(task.deleteMany).toHaveBeenCalledWith({ where: { id: 'task-1', status: 'rejected', points: 5 } })
    expect(examSupervisor.deleteMany).not.toHaveBeenCalled()
  })

  it('mails a task assignment to the assistant but never to başkan or dekan', async () => {
    task.create.mockResolvedValue({ ...baseTask, status: 'assigned', assistant: { ...targetAssistant, role: 'user', email: 'target@example.com' } })
    await createTask(jsonRequest('/api/tasks', createBody))
    expect(sendEmailMock).toHaveBeenCalledWith('target@example.com', expect.any(String), expect.any(String), expect.anything())

    sendEmailMock.mockClear()
    task.create.mockResolvedValue({ ...baseTask, status: 'assigned', assistant: { ...targetAssistant, role: 'baskan', email: 'hoca@example.com' } })
    await createTask(jsonRequest('/api/tasks', createBody))
    expect(sendEmailMock).not.toHaveBeenCalled()
  })

  it('task assignment mail links to /tasks/<id>', async () => {
    task.create.mockResolvedValue({ ...baseTask, status: 'assigned', assistant: { ...targetAssistant, role: 'user', email: 'target@example.com' } })
    await createTask(jsonRequest('/api/tasks', createBody))
    expect(sendEmailMock).toHaveBeenCalledWith('target@example.com', expect.any(String), expect.any(String), { link: '/tasks/task-1?department=GMIM' })
  })

  it('rejecting or deleting a supervision task frees the exam slot', async () => {
    const examSupervisor = (db as unknown as { examSupervisor: { deleteMany: ReturnType<typeof vi.fn> } }).examSupervisor
    const supervisionTask = {
      ...baseTask,
      status: 'assigned',
      source: 'auto_assigned',
      assistantId: 'user-1',
      notes: '[SINAV] exam-9',
      assistant: { id: 'user-1', name: 'User One', department: 'GMIM' },
    }
    task.findUnique.mockResolvedValue(supervisionTask)
    requireSessionMock.mockResolvedValue(regularUser)
    await respondTask(jsonRequest('/api/respond-task', { taskId: 'task-1', action: 'reject', rejectionReason: 'Raporluyum' }))
    expect(examSupervisor.deleteMany).toHaveBeenCalledWith({ where: { examId: 'exam-9', assistantId: 'user-1' } })

    examSupervisor.deleteMany.mockClear()
    requireSessionMock.mockResolvedValue(adminUser)
    await deleteTask(new Request('http://localhost/api/delete-task?id=task-1', { method: 'DELETE' }))
    expect(examSupervisor.deleteMany).toHaveBeenCalledWith({ where: { examId: 'exam-9', assistantId: 'user-1' } })
  })

  it('a forged exam marker in the notes of a task that is not a supervision duty frees no exam slot', async () => {
    const examSupervisor = (db as unknown as { examSupervisor: { deleteMany: ReturnType<typeof vi.fn> } }).examSupervisor
    // A self-reported or manager-assigned task whose free-text notes mimic the supervision marker of a real exam.
    const forged = {
      ...baseTask,
      status: 'assigned',
      source: 'temsilci_assigned',
      assistantId: 'user-1',
      notes: '[SINAV] exam-9',
      assistant: { id: 'user-1', name: 'User One', department: 'GMIM' },
    }
    task.findUnique.mockResolvedValue(forged)
    requireSessionMock.mockResolvedValue(regularUser)
    expect((await respondTask(jsonRequest('/api/respond-task', { taskId: 'task-1', action: 'reject', rejectionReason: 'Raporluyum' }))).status).toBe(200)

    requireSessionMock.mockResolvedValue(adminUser)
    task.findUnique.mockResolvedValue({ ...forged, source: 'external', status: 'pending' })
    expect((await deleteTask(new Request('http://localhost/api/delete-task?id=task-1', { method: 'DELETE' }))).status).toBe(200)

    expect(examSupervisor.deleteMany).not.toHaveBeenCalled()
  })

  it('mails the department temsilciler when a task is reported for approval', async () => {
    researchAssistant.findMany.mockResolvedValue([{ id: 'admin-1', role: 'admin', email: 'temsilci@example.com' }])
    task.create.mockResolvedValue({
      ...baseTask,
      status: 'pending',
      points: 0,
      categoryId: null,
      hoursWorked: '3 saat',
      assistant: { ...targetAssistant, role: 'user', email: 'target@example.com' },
    })

    await createTask(jsonRequest('/api/tasks', { ...createBody, points: 0, kind: 'report' }))

    expect(researchAssistant.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { isActive: true, role: 'admin', department: 'GMIM' },
    }))
    expect(sendEmailMock).toHaveBeenCalledWith(
      ['temsilci@example.com'],
      expect.stringContaining('Onay bekleyen görev'),
      expect.stringContaining('Puanı temsilci belirleyecek'),
      { link: '/management/approvals?department=GMIM&kayit=task:task-1' },
    )
  })

  it('approve-task PUT applies the points the reviewer sets', async () => {
    task.findUniqueOrThrow.mockResolvedValueOnce({ ...baseTask, status: 'approved', points: 12 })
    const response = await approveTask(jsonRequest('/api/approve-task', { taskId: 'task-1', action: 'approve', points: 12 }))

    expect(response.status).toBe(200)
    expect(task.updateMany).toHaveBeenCalledWith({
      where: expect.objectContaining({ id: 'task-1', status: 'pending' }),
      data: { status: 'approved', assignedBy: 'admin-1', points: 12 },
    })
    expect(researchAssistant.update).toHaveBeenCalledWith({ where: { id: 'target-1' }, data: { totalPoints: { increment: 12 } } })
    expect(notification.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ message: expect.stringContaining('+12 puan') }),
    }))
  })

  it('approve-task PUT rejects invalid reviewer points', async () => {
    for (const points of [-1, 1.5, 1001, '5']) {
      const response = await approveTask(jsonRequest('/api/approve-task', { taskId: 'task-1', action: 'approve', points }))
      expect(response.status).toBe(400)
    }
    expect(task.updateMany).not.toHaveBeenCalled()
  })

  it('mails the assistant when their task is approved, self-approval included', async () => {
    task.findUniqueOrThrow.mockResolvedValue({ ...baseTask, status: 'approved', assistant: { ...targetAssistant, role: 'admin', email: 'target@example.com' } })
    requireSessionMock.mockResolvedValue({ ...adminUser, id: 'target-1' })
    await approveTask(jsonRequest('/api/approve-task', { taskId: 'task-1', action: 'approve' }))
    expect(sendEmailMock).toHaveBeenCalledWith('target@example.com', expect.any(String), expect.stringContaining('+5 puan'), { link: '/tasks/task-1?department=GMIM' })
  })

  it('mails task responses only to the department temsilci, the responding temsilci included', async () => {
    requireSessionMock.mockResolvedValue({ ...regularUser, id: 'admin-1', role: 'admin' })
    task.findUnique.mockResolvedValue({
      ...baseTask,
      status: 'assigned',
      assistantId: 'admin-1',
      assistant: { id: 'admin-1', name: 'Temsilci', department: 'GMIM' },
    })
    researchAssistant.findMany.mockResolvedValue([
      { id: 'admin-1', role: 'admin', email: 'temsilci@example.com' },
      { id: 'baskan-1', role: 'baskan', email: 'baskan@example.com' },
      { id: 'dekan-1', role: 'dekan', email: 'dekan@example.com' },
    ])

    await respondTask(jsonRequest('/api/respond-task', { taskId: 'task-1', action: 'accept' }))

    expect(sendEmailMock).toHaveBeenCalledWith(['temsilci@example.com'], expect.any(String), expect.any(String), { link: '/tasks/task-1?department=GMIM' })
  })

  it('approve-task GET never sends password material (G4)', async () => {
    task.findMany.mockImplementation(async (args) => [project({ ...baseTask, assistant: storedAssistant }, args)])

    const body = await (await getPendingTasks(new Request('http://localhost/api/approve-task?department=GMIM'))).json()

    expect(body[0].assistant.name).toBe('User One')
    expect(hasPasswordKey(body)).toBe(false)
  })

  it('approve-task PUT never sends password material (G4)', async () => {
    task.findUnique.mockImplementation(async (args) => project({ ...baseTask, assistant: storedAssistant }, args))
    task.findUniqueOrThrow.mockImplementation(async (args) => project({ ...baseTask, status: 'approved', assistant: storedAssistant }, args))

    const response = await approveTask(jsonRequest('/api/approve-task', { taskId: 'task-1', action: 'approve' }))

    expect(response.status).toBe(200)
    expect(hasPasswordKey(await response.json())).toBe(false)
    expect(sendEmailMock).toHaveBeenCalledWith('user1@example.com', expect.any(String), expect.any(String), expect.anything())
  })

  it('tasks POST never sends password material (G4)', async () => {
    researchAssistant.findUnique.mockResolvedValue({ ...storedAssistant, id: 'target-1' })
    task.create.mockImplementation(async (args) => project({ ...baseTask, status: 'assigned', assistant: { ...storedAssistant, id: 'target-1' } }, args))

    const response = await createTask(jsonRequest('/api/tasks', createBody))

    expect(response.status).toBe(201)
    expect(hasPasswordKey(await response.json())).toBe(false)
    expect(sendEmailMock).toHaveBeenCalledWith('user1@example.com', expect.any(String), expect.any(String), expect.anything())
  })
})
