// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/db', () => ({
  db: {
    $transaction: vi.fn(async (callback) => callback(db)),
    academicPeriod: { findFirst: vi.fn(), update: vi.fn(), create: vi.fn() },
    researchAssistant: { findUnique: vi.fn(), findMany: vi.fn(), update: vi.fn(), updateMany: vi.fn() },
    importLog: { create: vi.fn() },
  },
}))
vi.mock('@/lib/auth/session', () => ({
  requireSession: vi.fn(),
  UnauthenticatedError: class UnauthenticatedError extends Error {},
}))
vi.mock('@/lib/auth/password', () => ({ verifyPassword: vi.fn(async () => true) }))

import { db } from '@/lib/db'
import { requireSession } from '@/lib/auth/session'
import { POST } from '@/app/api/reset-period/route'

const session = requireSession as unknown as ReturnType<typeof vi.fn>
const academicPeriod = db.academicPeriod as unknown as Record<'findFirst' | 'update' | 'create', ReturnType<typeof vi.fn>>
const researchAssistant = db.researchAssistant as unknown as Record<'findUnique' | 'findMany' | 'update' | 'updateMany', ReturnType<typeof vi.fn>>
const importLog = db.importLog as unknown as { create: ReturnType<typeof vi.fn> }

// An older or hand-edited page still sends totals, including one for the other department.
const forgedArchive = {
  action: 'archive', department: 'GMIM', confirmation: 'GMIM TAŞI', currentPassword: 'parola',
  carryOverPoints: { 'user-1': 999, 'user-2': 0, 'duim-1': 999 },
}
const post = (body: unknown) => POST(new Request('http://localhost/api/reset-period', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }))

describe('reset-period POST, carrying over', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    session.mockResolvedValue({ id: 'admin-1', name: 'Temsilci', role: 'admin', department: 'GMIM' })
    researchAssistant.findUnique.mockResolvedValue({ passwordHash: 'hash' })
    // What the database holds now: 12 + 7.
    researchAssistant.findMany.mockResolvedValue([{ id: 'user-1', totalPoints: 12 }, { id: 'user-2', totalPoints: 7 }])
    academicPeriod.findFirst.mockResolvedValue(null)
    academicPeriod.create.mockResolvedValue({ id: 'period-new' })
    importLog.create.mockResolvedValue({ id: 'audit-1' })
  })

  it('ignores totals sent in the body and writes no points', async () => {
    const response = await post(forgedArchive)

    expect(response.status).toBe(200)
    expect(researchAssistant.update).not.toHaveBeenCalled()
    expect(researchAssistant.updateMany).not.toHaveBeenCalled()
    expect(JSON.parse(importLog.create.mock.calls[0][0].data.error)).toEqual(expect.objectContaining({ action: 'archive', affected: 2, carriedPoints: 19 }))
  })

  it('without the period table, the fallback also counts from the database and writes no points', async () => {
    academicPeriod.findFirst.mockRejectedValue(Object.assign(new Error('The table AcademicPeriod does not exist'), { code: 'P2021' }))

    const response = await post(forgedArchive)

    expect(response.status).toBe(200)
    expect(researchAssistant.update).not.toHaveBeenCalled()
    expect(researchAssistant.updateMany).not.toHaveBeenCalled()
    expect(researchAssistant.findMany).toHaveBeenCalledWith(expect.objectContaining({ where: expect.objectContaining({ department: 'GMIM', isActive: true }) }))
    const audit = importLog.create.mock.calls[0][0].data
    expect(audit.recordCount).toBe(2)
    expect(JSON.parse(audit.error)).toEqual(expect.objectContaining({ action: 'archive', affected: 2, storage: 'legacy' }))
  })
})
