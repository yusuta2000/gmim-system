import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/db', () => ({
  db: {
    $transaction: vi.fn(async (callback) => callback(db)),
    academicPeriod: {
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    researchAssistant: {
      findMany: vi.fn(),
      update: vi.fn(),
      updateMany: vi.fn(),
    },
    importLog: {
      create: vi.fn(),
    },
  },
}))

import { db } from '@/lib/db'
import { PeriodServiceError, assertPeriodAllowsMutation, resetPeriod } from '../period-service'
import type { SessionUser } from '@/lib/auth/session-repository'

const academicPeriod = db.academicPeriod as unknown as {
  findUnique: ReturnType<typeof vi.fn>
  findFirst: ReturnType<typeof vi.fn>
  create: ReturnType<typeof vi.fn>
  update: ReturnType<typeof vi.fn>
}
const researchAssistant = db.researchAssistant as unknown as {
  findMany: ReturnType<typeof vi.fn>
  update: ReturnType<typeof vi.fn>
  updateMany: ReturnType<typeof vi.fn>
}
const importLog = db.importLog as unknown as { create: ReturnType<typeof vi.fn> }

const admin: SessionUser = { id: 'admin-1', role: 'admin', department: 'GMIM' }

describe('period service', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    academicPeriod.findUnique.mockResolvedValue({ id: 'period-1', status: 'open' })
    academicPeriod.findFirst.mockResolvedValue(null)
    academicPeriod.create.mockResolvedValue({ id: 'period-new' })
    academicPeriod.update.mockResolvedValue({})
    researchAssistant.updateMany.mockResolvedValue({ count: 1 })
    researchAssistant.findMany.mockResolvedValue([
      { id: 'assistant-1', totalPoints: 12 },
      { id: 'assistant-2', totalPoints: 7 },
    ])
    importLog.create.mockResolvedValue({ id: 'audit-1' })
  })

  it('rejects mutations in closed periods', async () => {
    academicPeriod.findUnique.mockResolvedValue({ id: 'period-1', status: 'closed' })

    await expect(assertPeriodAllowsMutation('period-1')).rejects.toBeInstanceOf(PeriodServiceError)
  })

  it('reset closes the current period and zeroes department points in one transaction', async () => {
    academicPeriod.findFirst.mockResolvedValue({ id: 'period-current', status: 'open', endsAt: null })

    await resetPeriod({ action: 'reset', department: 'GMIM', requester: admin })

    expect(academicPeriod.update).toHaveBeenCalledWith(expect.objectContaining({
      where: { id: 'period-current' },
      data: expect.objectContaining({ status: 'closed', closedById: 'admin-1' }),
    }))
    expect(academicPeriod.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ department: 'GMIM', status: 'open' }),
    }))
    expect(researchAssistant.updateMany).toHaveBeenCalledWith({
      where: { department: 'GMIM' },
      data: { totalPoints: 0 },
    })
    expect(importLog.create).toHaveBeenCalledWith({ data: expect.objectContaining({ fileType: 'audit', recordCount: 1 }) })
  })

  it('carries over database totals even if the body sends forged points', async () => {
    // An old or hand-edited browser may still send totals; the service takes the input as it comes from the route.
    const forged = { action: 'archive' as const, department: 'GMIM' as const, requester: admin, carryOverPoints: { 'assistant-1': 999, 'assistant-x': 50 } }

    await resetPeriod(forged)

    expect(researchAssistant.updateMany).not.toHaveBeenCalled()
    expect(researchAssistant.update).not.toHaveBeenCalled()
    const audit = importLog.create.mock.calls[0][0].data
    expect(audit).toEqual(expect.objectContaining({ fileType: 'audit', recordCount: 2 }))
    expect(JSON.parse(audit.error)).toEqual(expect.objectContaining({ action: 'archive', affected: 2, carriedPoints: 19 }))
  })

  it('touches only the requested department', async () => {
    academicPeriod.findFirst.mockResolvedValue({ id: 'period-current', status: 'open', endsAt: null })

    await resetPeriod({ action: 'archive', department: 'GMIM', requester: admin })
    await resetPeriod({ action: 'reset', department: 'GMIM', requester: admin })

    expect(academicPeriod.findFirst).toHaveBeenCalledWith(expect.objectContaining({ where: { department: 'GMIM', status: 'open' } }))
    for (const [args] of researchAssistant.findMany.mock.calls) expect(args.where).toEqual(expect.objectContaining({ department: 'GMIM' }))
    for (const [args] of researchAssistant.updateMany.mock.calls) expect(args.where).toEqual({ department: 'GMIM' })
    for (const [args] of academicPeriod.create.mock.calls) expect(args.data.department).toBe('GMIM')
    expect(researchAssistant.findMany).toHaveBeenCalled()
  })
})
