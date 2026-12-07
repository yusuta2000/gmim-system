import { beforeEach, describe, expect, it, vi } from 'vitest'
import { project, storedAssistant } from '@/test/prisma-projection'
import { applyWhere } from '@/test/apply-where'

vi.mock('@/lib/db', () => ({
  db: {
    task: { findUnique: vi.fn(), findFirst: vi.fn() },
    exam: { findUnique: vi.fn() },
    researchAssistant: { findUnique: vi.fn(), findMany: vi.fn() },
  },
}))

vi.mock('@/lib/auth/session', () => {
  class UnauthenticatedError extends Error {
    constructor() { super('UNAUTHENTICATED') }
  }
  return { requireSession: vi.fn(), UnauthenticatedError }
})

import { db } from '@/lib/db'
import { requireSession, UnauthenticatedError } from '@/lib/auth/session'
import { GET } from '@/app/api/tasks/[id]/route'

type Fn = ReturnType<typeof vi.fn>
const session = requireSession as unknown as Fn
const tasks = db.task as unknown as { findUnique: Fn; findFirst: Fn }
const exams = db.exam as unknown as { findUnique: Fn }
const people = db.researchAssistant as unknown as { findUnique: Fn; findMany: Fn }

const owner = { ...storedAssistant, id: 'user-1', name: 'Ada Yılmaz', department: 'GMIM', totalPoints: 10, order: 3 }
const assigner = { ...storedAssistant, id: 'admin-1', name: 'Can Öztürk', role: 'admin', email: 'can@example.com', phone: '5551112233' }
const exam = {
  id: 'exam-1', courseCode: 'GMI 211', courseName: 'Termodinamik', instructor: 'Hoca', date: new Date('2026-12-08T00:00:00.000Z'),
  day: 'Salı', timeSlot: '09:30-11:30', department: 'GMIM', classroom: 'D-104', requiredSupervisors: 3, notes: null,
  supervisors: [{ assistantId: 'user-1', assistant: owner }, { assistantId: 'user-2', assistant: { ...storedAssistant, id: 'user-2', name: 'Bora' } }],
}

function taskRow(overrides: Record<string, unknown> = {}) {
  return {
    id: 'task-1', number: 3, description: 'Gözetmenlik: GMI 211 - Termodinamik', status: 'assigned', points: 4,
    date: new Date('2026-12-08T00:00:00.000Z'), hoursWorked: '09:30-11:30', createdAt: new Date('2026-11-30T10:00:00.000Z'),
    source: 'auto_assigned', assignedBy: 'admin-1', notes: '[SINAV] exam-1', assistantId: 'user-1', categoryId: 'cat-1',
    category: { id: 'cat-1', name: 'Gözetmenlik (1 sınav)', points: 4 }, assistant: owner,
    ...overrides,
  }
}

const rows = new Map<string, ReturnType<typeof taskRow>>()

async function get(id: string) {
  const response = await GET(new Request(`http://localhost/api/tasks/${id}`), { params: Promise.resolve({ id }) })
  return { status: response.status, body: await response.json() }
}

describe('GET /api/tasks/[id]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    rows.clear()
    rows.set('task-1', taskRow())
    rows.set('task-other', taskRow({ id: 'task-other', assistantId: 'user-2', assistant: { ...storedAssistant, id: 'user-2', name: 'Bora' }, notes: null }))
    rows.set('task-duim', taskRow({ id: 'task-duim', assistantId: 'user-9', assistant: { ...storedAssistant, id: 'user-9', name: 'Deniz', department: 'DUIM' }, notes: null }))
    tasks.findUnique.mockImplementation(async (args: { where: { id: string }; select?: Record<string, unknown> }) => {
      const row = rows.get(args.where.id)
      return row ? project(row, args) : null
    })
    tasks.findFirst.mockImplementation(async (args: { where: Record<string, unknown>; select?: Record<string, unknown> }) => {
      const row = [...rows.values()].find((candidate) => applyWhere({}, 'task', candidate, args.where))
      return row ? project(row, args) : null
    })
    exams.findUnique.mockImplementation(async (args: { where: { id: string }; select?: Record<string, unknown> }) => (args.where.id === exam.id ? project(exam, args) : null))
    people.findUnique.mockImplementation(async (args: { where: { id: string }; select?: Record<string, unknown> }) => (args.where.id === assigner.id ? project(assigner, args) : null))

    people.findMany.mockResolvedValue([])
  })

  it("returns the user's own task", async () => {
    session.mockResolvedValue({ id: 'user-1', role: 'user', department: 'GMIM' })
    const { status, body } = await get('task-1')
    expect(status).toBe(200)
    expect(body).toEqual(expect.objectContaining({
      id: 'task-1', description: 'Gözetmenlik: GMI 211 - Termodinamik', status: 'assigned', points: 4,
      assignedBy: { id: 'admin-1', name: 'Can Öztürk' }, assistant: { id: 'user-1', name: 'Ada Yılmaz' },
      category: { name: 'Gözetmenlik (1 sınav)' }, notes: null, rejectionReason: null,
    }))
  })

  it("says how the task came, so an answered assignment reads as the person's own answer", async () => {
    session.mockResolvedValue({ id: 'user-1', role: 'user', department: 'GMIM' })
    expect((await get('task-1')).body.source).toBe('auto_assigned')
  })

  it("returns 404 and no task fields when a user asks for another user's task", async () => {
    session.mockResolvedValue({ id: 'user-1', role: 'user', department: 'GMIM' })
    const { status, body } = await get('task-other')
    expect(status).toBe(404)
    expect(body).toEqual({ error: 'NOT_FOUND' })
    expect(JSON.stringify(body)).not.toContain('Bora')
  })

  it('returns 404 to a user for a task id that does not exist', async () => {
    session.mockResolvedValue({ id: 'user-1', role: 'user', department: 'GMIM' })
    expect((await get('missing')).status).toBe(404)
  })

  it('returns 403 to an admin of the other department', async () => {
    session.mockResolvedValue({ id: 'admin-d', role: 'admin', department: 'DUIM' })
    const { status, body } = await get('task-1')
    expect(status).toBe(403)
    expect(JSON.stringify(body)).not.toContain('Ada')
  })

  it('returns 403 to a baskan of the other department', async () => {
    session.mockResolvedValue({ id: 'baskan-g', role: 'baskan', department: 'GMIM' })
    expect((await get('task-duim')).status).toBe(403)
  })

  it("lets an admin read another person's task in their own department", async () => {
    session.mockResolvedValue({ id: 'admin-1', role: 'admin', department: 'GMIM' })
    const { status, body } = await get('task-other')
    expect(status).toBe(200)
    expect(body.assistant).toEqual({ id: 'user-2', name: 'Bora' })
  })

  it('lets dekan read both departments', async () => {
    session.mockResolvedValue({ id: 'dekan-1', role: 'dekan', department: 'GMIM' })
    expect((await get('task-1')).status).toBe(200)
    expect((await get('task-duim')).status).toBe(200)
  })

  it("says the task's department, so a queue can tell a record of the other department (E1)", async () => {
    session.mockResolvedValue({ id: 'dekan-1', role: 'dekan', department: 'GMIM' })
    expect((await get('task-1')).body.department).toBe('GMIM')
    expect((await get('task-duim')).body.department).toBe('DUIM')
  })

  it('returns 401 without a session', async () => {
    session.mockRejectedValue(new UnauthenticatedError())
    const { status, body } = await get('task-1')
    expect(status).toBe(401)
    expect(body).toEqual({ error: 'UNAUTHENTICATED' })
    expect(tasks.findUnique).not.toHaveBeenCalled()
  })

  it('never returns password, passwordHash, email or phone', async () => {
    for (const user of [{ id: 'user-1', role: 'user', department: 'GMIM' }, { id: 'dekan-1', role: 'dekan', department: 'GMIM' }]) {
      session.mockResolvedValue(user)
      const text = JSON.stringify((await get('task-1')).body)
      for (const key of ['password', 'passwordHash', 'email', 'phone']) expect(text).not.toContain(`"${key}"`)
      for (const value of ['plain-secret', 'hash-secret', 'example.com', '555']) expect(text).not.toContain(value)
    }
  })

  it('adds course, date, time slot and classroom from the linked exam of a supervision task', async () => {
    session.mockResolvedValue({ id: 'user-1', role: 'user', department: 'GMIM' })
    const { body } = await get('task-1')
    expect(body.exam).toEqual({
      id: 'exam-1', courseCode: 'GMI 211', courseName: 'Termodinamik', date: '2026-12-08T00:00:00.000Z', timeSlot: '09:30-11:30', classroom: 'D-104',
    })
    expect(JSON.stringify(body)).not.toContain('[SINAV]')
  })

  it('adds no other supervisors or counts to the exam', async () => {
    session.mockResolvedValue({ id: 'user-1', role: 'user', department: 'GMIM' })
    const { body } = await get('task-1')
    const text = JSON.stringify(body)
    expect(text).not.toContain('Bora')
    expect(text).not.toContain('supervisors')
    expect(text).not.toContain('requiredSupervisors')
    expect(text).not.toContain('instructor')
  })

  it('returns exam: null for a task without a linked exam', async () => {
    session.mockResolvedValue({ id: 'admin-1', role: 'admin', department: 'GMIM' })
    expect((await get('task-other')).body.exam).toBeNull()
  })

  it('separates a rejection reason from the notes', async () => {
    rows.set('task-1', taskRow({ status: 'rejected', notes: '[SINAV] exam-1\n\n[RET_SEBEBI]\nDers çakışıyor' }))
    session.mockResolvedValue({ id: 'user-1', role: 'user', department: 'GMIM' })
    const { body } = await get('task-1')
    expect(body.rejectionReason).toBe('Ders çakışıyor')
    expect(body.notes).toBeNull()
  })

  it("resolves an exam id to the user's own supervision task", async () => {
    session.mockResolvedValue({ id: 'user-1', role: 'user', department: 'GMIM' })
    const { status, body } = await get('exam-1')
    expect(status).toBe(200)
    expect(body.id).toBe('task-1')
    expect(tasks.findFirst).toHaveBeenCalledWith(expect.objectContaining({ where: expect.objectContaining({ assistantId: 'user-1' }) }))
  })

  it('resolves an old notification to the exact exam task with an appended rejection reason', async () => {
    rows.clear()
    rows.set('task-other-exam', taskRow({ id: 'task-other-exam', notes: '[SINAV] exam-10\n\n[RET_SEBEBI]\nBaşka ders' }))
    rows.set('task-1', taskRow({ status: 'rejected', notes: '[SINAV] exam-1\n\n[RET_SEBEBI]\nDers çakışıyor' }))
    session.mockResolvedValue({ id: 'user-1', role: 'user', department: 'GMIM' })
    const { status, body } = await get('exam-1')
    expect(status).toBe(200)
    expect(body).toMatchObject({ id: 'task-1', rejectionReason: 'Ders çakışıyor' })
  })

  it('returns 404 for an exam id the user does not supervise', async () => {
    session.mockResolvedValue({ id: 'user-2', role: 'user', department: 'GMIM' })
    const { status, body } = await get('exam-1')
    expect(status).toBe(404)
    expect(body).toEqual({ error: 'NOT_FOUND' })
  })

  it('ignores an exam marker the user wrote into their own task notes', async () => {
    rows.set('task-forged', taskRow({ id: 'task-forged', source: 'external', assignedBy: null, notes: '[SINAV] exam-1' }))
    session.mockResolvedValue({ id: 'user-1', role: 'user', department: 'GMIM' })
    const { status, body } = await get('task-forged')
    expect(status).toBe(200)
    expect(body.exam).toBeNull()
    expect(JSON.stringify(body)).not.toContain('D-104')
    expect(exams.findUnique).not.toHaveBeenCalled()
  })

  it('does not resolve an exam id through a forged own task', async () => {
    rows.set('task-1', taskRow({ notes: null }))
    rows.set('task-forged', taskRow({ id: 'task-forged', source: 'external', assignedBy: null, notes: '[SINAV] exam-1' }))
    session.mockResolvedValue({ id: 'user-1', role: 'user', department: 'GMIM' })
    const { status, body } = await get('exam-1')
    expect(status).toBe(404)
    expect(body).toEqual({ error: 'NOT_FOUND' })
  })

  describe('consequence (D2b)', () => {
    // Ada has 10 points and is third: two people have fewer. Ranking is 1 = lowest points.
    const department = [
      { id: 'p-a', totalPoints: 1, order: 1, isActive: true },
      { id: 'p-b', totalPoints: 2, order: 2, isActive: true },
      { id: 'user-1', totalPoints: 10, order: 3, isActive: true },
      { id: 'p-c', totalPoints: 11, order: 4, isActive: true },
      { id: 'p-d', totalPoints: 12, order: 5, isActive: true },
      { id: 'p-e', totalPoints: 13, order: 6, isActive: true },
      { id: 'p-f', totalPoints: 14, order: 7, isActive: true },
      { id: 'p-g', totalPoints: 14, order: 8, isActive: true },
      { id: 'p-h', totalPoints: 14, order: 9, isActive: true },
      { id: 'p-i', totalPoints: 16, order: 10, isActive: true },
      { id: 'p-passive', totalPoints: 0, order: 11, isActive: false },
    ]
    beforeEach(() => { people.findMany.mockResolvedValue(department) })

    it("returns the accept consequence for the user's own waiting task", async () => {
      rows.set('task-1', taskRow({ points: 5 }))
      session.mockResolvedValue({ id: 'user-1', role: 'user', department: 'GMIM' })
      const { body } = await get('task-1')
      // 10 + 5 = 15: eight active people have fewer, so Ada becomes ninth of ten.
      expect(body.consequence).toEqual({ kind: 'accept', points: 5, rankNow: 3, rankAfter: 9, total: 10 })
      expect(people.findMany).toHaveBeenCalledWith(expect.objectContaining({ where: expect.objectContaining({ department: 'GMIM' }) }))
    })

    it('returns the approval consequence to a manager', async () => {
      rows.set('task-1', taskRow({ status: 'pending', points: 4, source: 'external' }))
      session.mockResolvedValue({ id: 'admin-1', role: 'admin', department: 'GMIM' })
      expect((await get('task-1')).body.consequence).toEqual({ kind: 'approve', points: 4, totalAfter: 14 })
    })

    it('lets a manager decide a pending zero-point task with a category', async () => {
      rows.set('task-1', taskRow({ status: 'pending', points: 0, source: 'external' }))
      session.mockResolvedValue({ id: 'admin-1', role: 'admin', department: 'GMIM' })

      expect((await get('task-1')).body.consequence).toEqual({ kind: 'approve', points: 0, totalAfter: 10 })
    })

    it('does not offer a manager decision to the owner of a pending task', async () => {
      rows.set('task-1', taskRow({ status: 'pending', points: 0, source: 'external' }))
      session.mockResolvedValue({ id: 'user-1', role: 'user', department: 'GMIM' })

      expect((await get('task-1')).body.consequence).toBeNull()
    })

    it('returns no consequence when the reviewer sets the points', async () => {
      rows.set('task-1', taskRow({ status: 'pending', points: 0, category: null, source: 'external' }))
      session.mockResolvedValue({ id: 'admin-1', role: 'admin', department: 'GMIM' })
      expect((await get('task-1')).body.consequence).toBeNull()
    })

    it("returns the on-behalf accept consequence to a manager on another person's assigned task (Q3)", async () => {
      session.mockResolvedValue({ id: 'admin-1', role: 'admin', department: 'GMIM' })
      expect((await get('task-1')).body.consequence).toEqual({ kind: 'accept_on_behalf', points: 4, totalAfter: 14 })
      expect(people.findMany).not.toHaveBeenCalled()
    })
  })
})
