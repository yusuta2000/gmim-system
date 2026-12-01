import { beforeEach, describe, expect, it, vi } from 'vitest'

// A fake transaction: writes made through `tx` are kept aside and land in `committed` only when the callback finishes,
// as a database transaction does. A write made on `db` directly would land at once (and is a bug here).
const state = vi.hoisted(() => ({ committed: [] as string[], failOn: null as string | null }))
vi.mock('@/lib/db', () => {
  const models = ['notification', 'pendingDutyChange', 'permanentDuty', 'weeklySchedule', 'examSupervisor', 'task', 'announcementComment'] as const
  const writer = (sink: string[]) => {
    const client: Record<string, Record<string, (args: unknown) => Promise<unknown>>> = {}
    for (const model of models) {
      client[model] = {
        deleteMany: async () => {
          if (state.failOn === model) throw new Error(`${model} failed`)
          sink.push(`${model}.deleteMany`)
          return { count: 1 }
        },
      }
    }
    client.researchAssistant = { delete: async () => { sink.push('researchAssistant.delete'); return {} } }
    return client
  }
  const direct = writer(state.committed)
  return {
    db: {
      ...direct,
      researchAssistant: { ...direct.researchAssistant, findUnique: vi.fn() },
      $transaction: vi.fn(async (work: (tx: unknown) => Promise<unknown>) => {
        const pending: string[] = []
        const result = await work(writer(pending))
        state.committed.push(...pending)
        return result
      }),
    },
  }
})
vi.mock('@/lib/auth/session', () => {
  class UnauthenticatedError extends Error {
    constructor() { super('UNAUTHENTICATED') }
  }
  return { requireSession: vi.fn(), UnauthenticatedError }
})

import { db } from '@/lib/db'
import { requireSession } from '@/lib/auth/session'
import { DELETE } from '@/app/api/remove-assistant/route'

type Fn = ReturnType<typeof vi.fn>
const findUnique = (db.researchAssistant as unknown as { findUnique: Fn }).findUnique
const transaction = db.$transaction as unknown as Fn
const session = requireSession as unknown as Fn

const can = { id: 'user-can', name: 'Can Öztürk', role: 'user', department: 'GMIM', _count: { tasks: 12, permanentDuties: 2, announcements: 0 } }
const remove = async (id = 'user-can') => {
  const response = await DELETE(new Request(`http://localhost/api/remove-assistant?id=${id}`, { method: 'DELETE' }))
  return { status: response.status, body: await response.json() }
}

beforeEach(() => {
  vi.clearAllMocks()
  state.committed.length = 0
  state.failOn = null
  session.mockResolvedValue({ id: 'admin-1', role: 'admin', department: 'GMIM' })
  findUnique.mockResolvedValue(can)
})

describe('DELETE /api/remove-assistant (D9, K08)', () => {
  it('removes everything in one transaction', async () => {
    const { status } = await remove()
    expect(status).toBe(200)
    expect(transaction).toHaveBeenCalledTimes(1)
    // Every table that points at the person, so the last delete cannot fail on a foreign key (review D9).
    expect(state.committed).toEqual([
      'notification.deleteMany', 'pendingDutyChange.deleteMany', 'permanentDuty.deleteMany', 'weeklySchedule.deleteMany',
      'examSupervisor.deleteMany', 'task.deleteMany', 'announcementComment.deleteMany', 'researchAssistant.delete',
    ])
  })

  it('leaves all records when a step fails', async () => {
    state.failOn = 'examSupervisor'
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const { status } = await remove()
    expect(status).toBe(500)
    expect(state.committed).toEqual([])
  })

  it('counts tasks without loading them', async () => {
    const { body } = await remove()
    const args = findUnique.mock.calls[0][0]
    expect(args.include).toBeUndefined()
    expect(args.select._count).toEqual({ select: { tasks: true, permanentDuties: true, announcements: true } })
    expect(args.select).not.toHaveProperty('tasks')
    expect(body.message).toBe('Can Öztürk sistemden kaldırıldı (12 görev, 2 daimi görev de silindi)')
  })

  it("refuses someone who wrote announcements (they would lose everyone's comments) and writes nothing", async () => {
    findUnique.mockResolvedValue({ ...can, _count: { ...can._count, announcements: 1 } })
    const { status, body } = await remove()
    expect(status).toBe(409)
    expect(body.error).toContain('pasife alın')
    expect(transaction).not.toHaveBeenCalled()
    expect(state.committed).toEqual([])
  })

  it('refuses a manager account and writes nothing', async () => {
    findUnique.mockResolvedValue({ ...can, role: 'admin' })
    expect((await remove()).status).toBe(400)
    expect(transaction).not.toHaveBeenCalled()
    expect(state.committed).toEqual([])
  })
})
