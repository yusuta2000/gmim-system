import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/db', () => ({
  db: {
    researchAssistant: { findMany: vi.fn() },
    exam: { findMany: vi.fn() },
    pointCategory: { findMany: vi.fn() },
    task: { findMany: vi.fn() },
  },
}))

vi.mock('@/lib/auth/session', () => {
  class UnauthenticatedError extends Error {}
  return { requireSession: vi.fn(), UnauthenticatedError }
})

import { db } from '@/lib/db'
import { requireSession } from '@/lib/auth/session'
import { GET } from './route'

const requireSessionMock = requireSession as unknown as ReturnType<typeof vi.fn>
const mocks = db as unknown as Record<'researchAssistant' | 'exam' | 'pointCategory' | 'task', { findMany: ReturnType<typeof vi.fn> }>

describe('GET /api/reports/exam-supervision', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    for (const model of Object.values(mocks)) model.findMany.mockResolvedValue([])
  })

  it('is only for managers of the requested department', async () => {
    requireSessionMock.mockResolvedValue({ id: 'u', role: 'user', department: 'GMIM' })
    expect((await GET(new Request('http://localhost/api/reports/exam-supervision?department=GMIM'))).status).toBe(403)

    requireSessionMock.mockResolvedValue({ id: 'a', role: 'admin', department: 'GMIM' })
    expect((await GET(new Request('http://localhost/api/reports/exam-supervision?department=DUIM'))).status).toBe(403)
  })

  it('reads only the department data and returns the report', async () => {
    requireSessionMock.mockResolvedValue({ id: 'a', role: 'admin', department: 'GMIM' })

    const response = await GET(new Request('http://localhost/api/reports/exam-supervision?department=GMIM'))

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ checkedTasks: 0, duplicates: [], sameDay: [], mismatches: [] })
    expect(mocks.task.findMany).toHaveBeenCalledWith(expect.objectContaining({ where: expect.objectContaining({ assistant: { department: 'GMIM' } }) }))
  })

  it('returns checklist records without the fix plan’s internal matching details', async () => {
    requireSessionMock.mockResolvedValue({ id: 'a', role: 'admin', department: 'GMIM' })
    mocks.researchAssistant.findMany.mockResolvedValue([{ id: 'a1', name: 'Deneme' }])
    const date = new Date('2026-10-01')
    mocks.exam.findMany.mockResolvedValue([{ id: 'exam-1', courseCode: 'MAT101E', courseName: 'Matematik I', day: 'Salı', timeSlot: '10:00' }])
    mocks.pointCategory.findMany.mockResolvedValue([{ id: 'pool', name: 'Tuzla haftaiçi 1 sınav (havuz dersleri)', points: 2 }])
    const calendar = { id: 'calendar', number: 1, assistantId: 'a1', date, description: 'MAT101E gözetmenlik', hoursWorked: null, points: 4, status: 'approved', notes: '[SINAV] exam-1', categoryId: null, category: null }
    mocks.task.findMany.mockResolvedValue([calendar, { ...calendar, id: 'manual', number: 2, notes: null }])

    const body = await (await GET(new Request('http://localhost/api/reports/exam-supervision?department=GMIM'))).json()
    expect(body.duplicates[0]).not.toHaveProperty('matches')
    expect(body.mismatches[0].exam).not.toHaveProperty('id')
    expect(body.mismatches[0].task).toEqual({
      id: 'calendar', number: 1, description: 'MAT101E gözetmenlik', hoursWorked: null, points: 4, status: 'approved', fromCalendar: true, categoryName: null,
    })
  })
})
