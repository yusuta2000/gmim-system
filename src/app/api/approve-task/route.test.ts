import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/db', () => ({
  db: {
    $transaction: vi.fn(async (callback) => callback(db)),
    $queryRaw: vi.fn(),
    task: { findUnique: vi.fn(), findUniqueOrThrow: vi.fn(), updateMany: vi.fn() },
    researchAssistant: { update: vi.fn() },
    notification: { create: vi.fn() },
  },
}))
vi.mock('@/lib/auth/session', () => {
  class UnauthenticatedError extends Error {
    constructor() { super('UNAUTHENTICATED') }
  }
  return { requireSession: vi.fn(), UnauthenticatedError }
})
vi.mock('@/lib/email', () => ({ sendEmail: vi.fn() }))

import { db } from '@/lib/db'
import { requireSession } from '@/lib/auth/session'
import { PUT } from '@/app/api/approve-task/route'
import { applyWhere } from '@/test/apply-where'

type Fn = ReturnType<typeof vi.fn>
const tx = db.$transaction as unknown as Fn
const queryRaw = db.$queryRaw as unknown as Fn
const task = db.task as unknown as { findUnique: Fn; findUniqueOrThrow: Fn; updateMany: Fn }
const people = db.researchAssistant as unknown as { update: Fn }
const notification = db.notification as unknown as { create: Fn }
const session = requireSession as unknown as Fn

const gmim = { id: 'p-can', name: 'Can Öztürk', department: 'GMIM', role: 'user', email: 'can@example.test' }
const duim = { id: 'p-deniz', name: 'Deniz Kaya', department: 'DUIM', role: 'user', email: 'deniz@example.test' }
const rows: Record<string, { id: string; description: string; points: number; status: string; notes: string | null; assistantId: string; assistant: typeof gmim; categoryId: null; category: null }> = {
  't-1': { id: 't-1', description: 'Laboratuvar dersi saat çizelgesi', points: 2, status: 'pending', notes: null, assistantId: 'p-can', assistant: gmim, categoryId: null, category: null },
  't-2': { id: 't-2', description: 'Bölüm kurulu tutanağı', points: 3, status: 'pending', notes: 'ek not', assistantId: 'p-can', assistant: gmim, categoryId: null, category: null },
  't-3': { id: 't-3', description: 'MÜDEK tablo girişi', points: 0, status: 'pending', notes: null, assistantId: 'p-can', assistant: gmim, categoryId: null, category: null },
  't-duim': { id: 't-duim', description: 'DUİM işi', points: 4, status: 'pending', notes: null, assistantId: 'p-deniz', assistant: duim, categoryId: null, category: null },
}
const put = async (body: unknown) => {
  const response = await PUT(new Request('http://localhost/api/approve-task', { method: 'PUT', body: JSON.stringify(body) }))
  return { status: response.status, body: await response.json() }
}
const writes = () => [...task.updateMany.mock.calls, ...people.update.mock.calls, ...notification.create.mock.calls]

beforeEach(() => {
  vi.clearAllMocks()
  session.mockResolvedValue({ id: 'admin-1', role: 'admin', department: 'GMIM' })
  queryRaw.mockResolvedValue([{ exists: false }])
  task.findUnique.mockImplementation(async ({ where }: { where: { id: string } }) => rows[where.id] ?? null)
  task.findUniqueOrThrow.mockImplementation(async ({ where }: { where: { id: string } }) => rows[where.id])
  task.updateMany.mockResolvedValue({ count: 1 })
})

describe('PUT /api/approve-task, several tasks (D4)', () => {
  it('approves several tasks in one transaction', async () => {
    const { status, body } = await put({ taskIds: ['t-1', 't-2'], action: 'approve' })

    expect(status).toBe(200)
    expect(body.count).toBe(2)
    expect(tx).toHaveBeenCalledTimes(1)
    expect(task.updateMany.mock.calls.map(([args]) => [args.where.id, args.data])).toEqual([
      ['t-1', { status: 'approved', assignedBy: 'admin-1' }],
      ['t-2', { status: 'approved', assignedBy: 'admin-1' }],
    ])
    expect(people.update.mock.calls.map(([args]) => args.data.totalPoints.increment)).toEqual([2, 3])
  })

  it('uses the points the reviewer set for each task', async () => {
    task.findUniqueOrThrow
      .mockResolvedValueOnce({ ...rows['t-1'], status: 'approved' })
      .mockResolvedValueOnce({ ...rows['t-3'], status: 'approved', points: 6 })

    const { body } = await put({ taskIds: ['t-1', 't-3'], action: 'approve', points: { 't-3': 6 } })
    expect(body.tasks).toMatchObject([{ id: 't-1', points: 2 }, { id: 't-3', points: 6 }])
    expect(task.updateMany.mock.calls[1][0].data).toEqual({ status: 'approved', assignedBy: 'admin-1', points: 6 })
    expect(people.update.mock.calls.map(([args]) => args.data.totalPoints.increment)).toEqual([2, 6])
  })

  it('rejects the whole batch if one task belongs to another department (admin)', async () => {
    const { status } = await put({ taskIds: ['t-1', 't-duim'], action: 'approve' })
    expect(status).toBe(403)
    expect(writes()).toEqual([])
  })

  it('rejects the whole batch if one task was already reviewed, before writing anything', async () => {
    rows['t-2'] = { ...rows['t-2'], status: 'approved' }
    const { status } = await put({ taskIds: ['t-1', 't-2'], action: 'approve' })
    rows['t-2'] = { ...rows['t-2'], status: 'pending' }
    expect(status).toBe(409)
    expect(writes()).toEqual([])
  })

  it('user gets 403 and nothing is written', async () => {
    session.mockResolvedValue({ id: 'user-1', role: 'user', department: 'GMIM' })
    const { status } = await put({ taskIds: ['t-1', 't-2'], action: 'approve' })
    expect(status).toBe(403)
    expect(tx).not.toHaveBeenCalled()
    expect(writes()).toEqual([])
  })

  it('a reject needs a reason, and the reason is kept on the task and told to the person', async () => {
    expect((await put({ taskIds: ['t-1'], action: 'reject' })).status).toBe(400)
    expect((await put({ taskIds: ['t-1'], action: 'reject', rejectionReason: 'x'.repeat(501) })).status).toBe(400)
    expect(writes()).toEqual([])

    const { status } = await put({ taskIds: ['t-3', 't-2'], action: 'reject', rejectionReason: 'Barem dışı iş' })
    expect(status).toBe(200)
    expect(task.updateMany.mock.calls.map(([args]) => args.data)).toEqual([
      { status: 'rejected', assignedBy: 'admin-1', notes: '[RET_SEBEBI]\nBarem dışı iş' },
      { status: 'rejected', assignedBy: 'admin-1', notes: 'ek not\n\n[RET_SEBEBI]\nBarem dışı iş' },
    ])
    expect(people.update).not.toHaveBeenCalled()
    expect(notification.create.mock.calls[0][0].data.message).toContain('Barem dışı iş')
  })

  it('refuses an empty or oversized batch and bad points', async () => {
    expect((await put({ taskIds: [], action: 'approve' })).status).toBe(400)
    // 25 at most: one transaction must finish well inside its time limit on the remote database.
    expect((await put({ taskIds: Array.from({ length: 26 }, (_, i) => `t-${i}`), action: 'approve' })).status).toBe(400)
    expect((await put({ taskIds: ['t-1'], action: 'approve', points: { 't-1': -1 } })).status).toBe(400)
    expect(writes()).toEqual([])
  })

  it('gives the transaction room to finish a full batch', async () => {
    await put({ taskIds: ['t-1'], action: 'approve' })
    expect(tx.mock.calls[0][1]).toEqual(expect.objectContaining({ timeout: 20000 }))
  })

  it('decides a task named twice once, and ignores points for a task not in the batch', async () => {
    task.findUniqueOrThrow.mockResolvedValueOnce({ ...rows['t-1'], status: 'approved', points: 3 })
    const { body } = await put({ taskIds: ['t-1', 't-1'], action: 'approve', points: { 't-1': 3, 't-duim': 9 } })
    expect(body.count).toBe(1)
    expect(task.updateMany).toHaveBeenCalledTimes(1)
    expect(task.findUnique.mock.calls.map(([args]) => args.where.id)).toEqual(['t-1'])
    expect(people.update.mock.calls.map(([args]) => args.data.totalPoints.increment)).toEqual([3])
  })

  it('single taskId body still works', async () => {
    task.findUniqueOrThrow.mockResolvedValueOnce({ ...rows['t-1'], status: 'approved', points: 5 })
    const { status, body } = await put({ taskId: 't-1', action: 'approve', points: 5 })
    expect(status).toBe(200)
    expect(body.message).toBe('Görev onaylandı')
    expect(body.task).toMatchObject({ id: 't-1', points: 5, status: 'approved' })
  })

  it('requires the reviewer to enter points before approving a categoryless zero-point task', async () => {
    const { status, body } = await put({ taskId: 't-3', action: 'approve' })

    expect(status).toBe(400)
    expect(body).toMatchObject({ error: 'BAD_REQUEST', message: expect.stringContaining('puan') })
    expect(writes()).toEqual([])
  })

  it('validates every approval in a batch before writing any of them', async () => {
    const { status } = await put({ taskIds: ['t-1', 't-3'], action: 'approve', points: { 't-1': 5 } })

    expect(status).toBe(400)
    expect(writes()).toEqual([])
  })

  it.each([
    { taskId: 't-3', action: 'approve', points: 0 },
    { taskIds: ['t-3'], action: 'approve', points: { 't-3': 0 } },
  ])('accepts explicit zero for a task requiring reviewer points with request %j', async (request) => {
    task.findUniqueOrThrow.mockResolvedValueOnce({ ...rows['t-3'], status: 'approved' })

    const { status, body } = await put(request)

    expect(status).toBe(200)
    expect(body.task ?? body.tasks[0]).toMatchObject({ points: 0, status: 'approved' })
    expect(task.updateMany.mock.calls[0][0].data).toMatchObject({ points: 0 })
    expect(people.update).not.toHaveBeenCalled()
  })

  it.each([
    {
      scenario: 'a task starts requiring reviewer points',
      request: { taskId: 't-1', action: 'approve' },
      current: { ...rows['t-1'], points: 0 },
    },
    {
      scenario: 'a task gains a category while the reviewer sets points',
      request: { taskId: 't-3', action: 'approve', points: 4 },
      current: { ...rows['t-3'], categoryId: 'cat-1' },
    },
    {
      scenario: 'a task gets new points while the reviewer sets points',
      request: { taskId: 't-1', action: 'approve', points: 4 },
      current: { ...rows['t-1'], points: 6 },
    },
  ])('returns a conflict if $scenario between reading and approving it', async ({ request, current }) => {
    task.updateMany.mockImplementationOnce(async ({ where }) => ({ count: applyWhere({}, 'task', current, where) ? 1 : 0 }))

    const { status } = await put(request)

    expect(status).toBe(409)
    expect(people.update).not.toHaveBeenCalled()
    expect(notification.create).not.toHaveBeenCalled()
  })

  it('approves a categorized zero-point task without increasing the total', async () => {
    const pending = { ...rows['t-3'], categoryId: 'cat-1', category: { id: 'cat-1', name: 'Rapor' } }
    task.findUnique.mockResolvedValueOnce(pending)
    task.findUniqueOrThrow.mockResolvedValueOnce({ ...pending, status: 'approved' })

    const { status, body } = await put({ taskId: 't-3', action: 'approve' })

    expect(status).toBe(200)
    expect(body.task).toMatchObject({ points: 0, status: 'approved' })
    expect(task.updateMany.mock.calls[0][0].data).toEqual({ status: 'approved', assignedBy: 'admin-1' })
    expect(people.update).not.toHaveBeenCalled()
    expect(notification.create.mock.calls[0][0].data.message).toContain('+0 puan eklendi.')
  })
})
