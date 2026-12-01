import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/db', () => ({
  db: {
    pendingDutyChange: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    researchAssistant: {
      findUnique: vi.fn(),
      findMany: vi.fn(),
    },
    permanentDuty: {
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    notification: {
      create: vi.fn(),
      createMany: vi.fn(),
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

import { db } from '@/lib/db'
import { requireSession, UnauthenticatedError } from '@/lib/auth/session'
import { GET, POST, PUT } from '@/app/api/pending-duty/route'
import type { SessionUser } from '@/lib/auth/session-repository'
import { hasPasswordKey, project, storedAssistant } from '@/test/prisma-projection'

const pendingDutyChange = db.pendingDutyChange as unknown as {
  findMany: ReturnType<typeof vi.fn>
  findUnique: ReturnType<typeof vi.fn>
  create: ReturnType<typeof vi.fn>
  update: ReturnType<typeof vi.fn>
}
const researchAssistant = db.researchAssistant as unknown as {
  findUnique: ReturnType<typeof vi.fn>
  findMany: ReturnType<typeof vi.fn>
}
const permanentDuty = db.permanentDuty as unknown as {
  findUnique: ReturnType<typeof vi.fn>
  create: ReturnType<typeof vi.fn>
  update: ReturnType<typeof vi.fn>
  delete: ReturnType<typeof vi.fn>
}
const notification = db.notification as unknown as {
  create: ReturnType<typeof vi.fn>
  createMany: ReturnType<typeof vi.fn>
}
const requireSessionMock = requireSession as unknown as ReturnType<typeof vi.fn>

const adminUser: SessionUser = { id: 'admin-1', role: 'admin', department: 'GMIM' }
const regularUser: SessionUser = { id: 'user-1', role: 'user', department: 'GMIM' }
const assistant = { id: 'user-1', name: 'User One', department: 'GMIM' }
const change = {
  id: 'change-1',
  assistantId: 'user-1',
  changeType: 'add',
  dutyName: 'Duty',
  description: null,
  dutyId: null,
  assistant,
}

function postRequest(body: unknown) {
  return new Request('http://localhost/api/pending-duty', {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

describe('pending-duty route', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    requireSessionMock.mockResolvedValue(adminUser)
    researchAssistant.findUnique.mockResolvedValue(assistant)
    researchAssistant.findMany.mockResolvedValue([{ id: 'admin-1' }])
    pendingDutyChange.findMany.mockResolvedValue([change])
    pendingDutyChange.findUnique.mockResolvedValue(change)
    pendingDutyChange.create.mockResolvedValue(change)
    pendingDutyChange.update.mockResolvedValue(change)
    permanentDuty.findUnique.mockImplementation(async ({ where }) => ({ 'duty-own': { id: 'duty-own', assistantId: 'user-1' }, 'duty-other': { id: 'duty-other', assistantId: 'other-user' } })[where.id as string] ?? null)
    permanentDuty.create.mockResolvedValue({})
    permanentDuty.update.mockResolvedValue({})
    permanentDuty.delete.mockResolvedValue({})
    notification.create.mockResolvedValue({})
  })

  it('GET rejects unauthenticated and non-manager access', async () => {
    requireSessionMock.mockRejectedValue(new UnauthenticatedError())
    const unauthenticated = await GET(new Request('http://localhost/api/pending-duty?department=GMIM'))
    expect(unauthenticated.status).toBe(401)

    requireSessionMock.mockResolvedValue(regularUser)
    const forbidden = await GET(new Request('http://localhost/api/pending-duty?department=GMIM'))
    expect(forbidden.status).toBe(403)
  })

  it('GET filters pending changes by an authorized department', async () => {
    const response = await GET(new Request('http://localhost/api/pending-duty?department=GMIM'))

    expect(response.status).toBe(200)
    expect(pendingDutyChange.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { status: 'pending', assistant: { department: 'GMIM' } },
    }))
  })

  it('GET rejects cross-department access for department managers', async () => {
    const response = await GET(new Request('http://localhost/api/pending-duty?department=DUIM'))

    expect(response.status).toBe(403)
    expect(pendingDutyChange.findMany).not.toHaveBeenCalled()
  })

  it('POST lets a user submit only their own duty change and ignores submittedBy', async () => {
    requireSessionMock.mockResolvedValue(regularUser)

    const response = await POST(postRequest({
      assistantId: 'user-1',
      changeType: 'add',
      dutyName: 'Duty',
      submittedBy: 'forged-user',
    }))

    expect(response.status).toBe(200)
    expect(pendingDutyChange.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ assistantId: 'user-1', submittedBy: 'user-1' }),
    })
  })

  it('POST notifies every manager with a single createMany', async () => {
    requireSessionMock.mockResolvedValue(regularUser)
    researchAssistant.findMany.mockResolvedValue([{ id: 'manager-1' }, { id: 'manager-2' }])

    const response = await POST(postRequest({ assistantId: 'user-1', changeType: 'add', dutyName: 'Duty' }))

    expect(response.status).toBe(200)
    expect(notification.create).not.toHaveBeenCalled()
    expect(notification.createMany).toHaveBeenCalledTimes(1)
    expect(notification.createMany).toHaveBeenCalledWith({
      data: [
        expect.objectContaining({ assistantId: 'manager-1', type: 'task_pending' }),
        expect.objectContaining({ assistantId: 'manager-2', type: 'task_pending' }),
      ],
    })
  })

  it('POST rejects user submissions for another assistant', async () => {
    requireSessionMock.mockResolvedValue(regularUser)
    researchAssistant.findUnique.mockResolvedValue({ ...assistant, id: 'other-user' })

    const response = await POST(postRequest({
      assistantId: 'other-user',
      changeType: 'add',
      dutyName: 'Duty',
      submittedBy: 'user-1',
    }))

    expect(response.status).toBe(403)
    expect(pendingDutyChange.create).not.toHaveBeenCalled()
  })

  it('POST direct admin changes require a manager and department access', async () => {
    const response = await POST(postRequest({
      assistantId: 'user-1',
      changeType: 'add',
      dutyName: 'Duty',
      isDirectAdmin: true,
    }))

    expect(response.status).toBe(200)
    expect(permanentDuty.create).toHaveBeenCalledWith({
      data: { name: 'Duty', description: null, assistantId: 'user-1' },
    })
  })

  it('PUT ignores reviewerId and rejects cross-department review', async () => {
    pendingDutyChange.findUnique.mockResolvedValue({
      ...change,
      assistant: { ...assistant, department: 'DUIM' },
    })

    const response = await PUT(postRequest({
      changeId: 'change-1',
      action: 'approve',
      reviewerId: 'forged-admin',
    }))

    expect(response.status).toBe(403)
    expect(pendingDutyChange.update).not.toHaveBeenCalled()
  })

  it('PUT applies an approved change for an authorized manager', async () => {
    const response = await PUT(postRequest({
      changeId: 'change-1',
      action: 'approve',
      reviewerId: 'forged-admin',
    }))

    expect(response.status).toBe(200)
    expect(permanentDuty.create).toHaveBeenCalledWith({
      data: { name: 'Duty', description: null, assistantId: 'user-1' },
    })
    expect(pendingDutyChange.update).toHaveBeenCalledWith({
      where: { id: 'change-1' },
      data: { status: 'approved' },
    })
  })

  it('GET never sends password material (G4)', async () => {
    pendingDutyChange.findMany.mockImplementation(async (args) => [project({ ...change, assistant: storedAssistant }, args)])

    const body = await (await GET(new Request('http://localhost/api/pending-duty?department=GMIM'))).json()

    expect(body[0].assistant.name).toBe('User One')
    expect(hasPasswordKey(body)).toBe(false)
  })

  it.each(['edit', 'delete'])('POST direct admin %s rejects a duty that belongs to someone else (G5)', async (changeType) => {
    const response = await POST(postRequest({ assistantId: 'user-1', changeType, dutyName: 'Duty', dutyId: 'duty-other', isDirectAdmin: true }))

    expect(response.status).toBe(403)
    expect(permanentDuty.update).not.toHaveBeenCalled()
    expect(permanentDuty.delete).not.toHaveBeenCalled()
  })

  it('POST direct admin edit works on the person\'s own duty (G5)', async () => {
    const response = await POST(postRequest({ assistantId: 'user-1', changeType: 'edit', dutyName: 'Duty', dutyId: 'duty-own', isDirectAdmin: true }))

    expect(response.status).toBe(200)
    expect(permanentDuty.update).toHaveBeenCalledWith({ where: { id: 'duty-own' }, data: { name: 'Duty', description: null } })
  })

  it('POST user request rejects another person\'s dutyId (G5)', async () => {
    requireSessionMock.mockResolvedValue(regularUser)

    const response = await POST(postRequest({ assistantId: 'user-1', changeType: 'delete', dutyName: 'Duty', dutyId: 'duty-other' }))

    expect(response.status).toBe(403)
    expect(pendingDutyChange.create).not.toHaveBeenCalled()
  })

  it('POST user request accepts their own dutyId (G5)', async () => {
    requireSessionMock.mockResolvedValue(regularUser)

    const response = await POST(postRequest({ assistantId: 'user-1', changeType: 'delete', dutyName: 'Duty', dutyId: 'duty-own' }))

    expect(response.status).toBe(200)
    expect(pendingDutyChange.create).toHaveBeenCalledWith({ data: expect.objectContaining({ dutyId: 'duty-own' }) })
  })

  it('PUT approve rejects a change pointing at someone else\'s duty (G5)', async () => {
    pendingDutyChange.findUnique.mockResolvedValue({ ...change, changeType: 'delete', dutyId: 'duty-other' })

    const response = await PUT(postRequest({ changeId: 'change-1', action: 'approve' }))

    expect(response.status).toBe(403)
    expect(permanentDuty.delete).not.toHaveBeenCalled()
    expect(pendingDutyChange.update).not.toHaveBeenCalled()
  })

  it('PUT approve applies a change on the person\'s own duty (G5)', async () => {
    pendingDutyChange.findUnique.mockResolvedValue({ ...change, changeType: 'delete', dutyId: 'duty-own' })

    const response = await PUT(postRequest({ changeId: 'change-1', action: 'approve' }))

    expect(response.status).toBe(200)
    expect(permanentDuty.delete).toHaveBeenCalledWith({ where: { id: 'duty-own' } })
  })
})
