import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/db', () => ({
  db: {
    researchAssistant: { findUnique: vi.fn(), findMany: vi.fn(), count: vi.fn() },
    task: { count: vi.fn(), findMany: vi.fn(), findFirst: vi.fn() },
    exam: { findMany: vi.fn() },
    pendingDutyChange: { count: vi.fn() },
  },
}))

vi.mock('@/lib/auth/session', () => ({
  requireSession: vi.fn(),
  UnauthenticatedError: class UnauthenticatedError extends Error {},
}))

import { db } from '@/lib/db'
import { requireSession } from '@/lib/auth/session'
import { GET } from '@/app/api/dashboard/route'

const session = requireSession as unknown as ReturnType<typeof vi.fn>
const assistants = db.researchAssistant as unknown as {
  findUnique: ReturnType<typeof vi.fn>
  findMany: ReturnType<typeof vi.fn>
  count: ReturnType<typeof vi.fn>
}
const tasks = db.task as unknown as {
  count: ReturnType<typeof vi.fn>
  findMany: ReturnType<typeof vi.fn>
  findFirst: ReturnType<typeof vi.fn>
}
const exams = db.exam as unknown as { findMany: ReturnType<typeof vi.fn> }
const pendingDutyChanges = db.pendingDutyChange as unknown as { count: ReturnType<typeof vi.fn> }

describe('dashboard route', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    assistants.findUnique.mockResolvedValue({ id: 'user-1', name: 'Ada', role: 'user', department: 'GMIM', totalPoints: 14, order: 1 })
    assistants.findMany.mockResolvedValue([
      { id: 'user-1', name: 'Ada', totalPoints: 14, order: 1, isActive: true },
      { id: 'user-2', name: 'Bora', totalPoints: 20, order: 2, isActive: true },
    ])
    tasks.count.mockResolvedValue(2)
    tasks.findMany.mockResolvedValue([{
      id: 'task-1', description: 'Rapor', status: 'approved', date: new Date('2026-07-10'), points: 4,
      assistant: { name: 'Ada' },
    }])
    tasks.findFirst.mockResolvedValue(null)
    exams.findMany.mockResolvedValue([])
    pendingDutyChanges.count.mockResolvedValue(0)
  })

  it('returns a research-assistant dashboard scoped to the session user', async () => {
    session.mockResolvedValue({ id: 'user-1', name: 'Ada', role: 'user', department: 'GMIM' })
    tasks.findFirst.mockResolvedValue({ id: 'task-assigned', description: 'Yeni görev', points: 5 })

    const response = await GET(new Request('http://localhost/api/dashboard'))
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.kind).toBe('assistant')
    expect(data.priority).toEqual(expect.objectContaining({ href: '/tasks', label: 'Görevi incele' }))
    expect(data.metrics).toEqual(expect.arrayContaining([expect.objectContaining({ label: 'Toplam puan', value: 14 })]))
    expect(data.metrics).toEqual(expect.arrayContaining([expect.objectContaining({ label: 'Görevlendirme önceliği', value: '1 / 2' })]))
    expect(tasks.findMany).toHaveBeenCalledWith(expect.objectContaining({ where: { assistantId: 'user-1' }, take: 5 }))
  })

  it('does not tell a research assistant how many supervisors are missing on their exams (ADR-0002)', async () => {
    session.mockResolvedValue({ id: 'user-1', name: 'Ada', role: 'user', department: 'GMIM' })
    exams.findMany.mockResolvedValue([{ id: 'exam-1', courseCode: 'GMI 211', date: new Date('2026-12-08'), requiredSupervisors: 3, supervisors: [{ assistantId: 'user-1' }] }])

    const data = await (await GET(new Request('http://localhost/api/dashboard'))).json()

    expect(data.upcomingExams).toEqual([expect.objectContaining({ courseCode: 'GMI 211', supervisorGap: 0 })])
  })

  it('returns a department manager dashboard with pending work as the priority', async () => {
    session.mockResolvedValue({ id: 'admin-1', name: 'Yönetici', role: 'admin', department: 'GMIM' })
    tasks.count
      .mockResolvedValueOnce(24)
      .mockResolvedValueOnce(3)
    exams.findMany.mockResolvedValue([
      { id: 'exam-1', courseCode: 'GM101', date: new Date('2026-07-20'), requiredSupervisors: 2, supervisors: [] },
    ])
    pendingDutyChanges.count.mockResolvedValue(2)

    const response = await GET(new Request('http://localhost/api/dashboard?department=GMIM'))
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.kind).toBe('manager')
    expect(data.priority).toEqual(expect.objectContaining({ href: '/management/approvals', count: 3 }))
    expect(data.metrics).toEqual(expect.arrayContaining([
      expect.objectContaining({ label: 'Onay bekleyen', value: 3 }),
      expect.objectContaining({ label: 'Gözetmen açığı', value: 1 }),
    ]))
  })

  it('sends a supervisor gap to the exams view of the calendar, not a missing /exams page', async () => {
    session.mockResolvedValue({ id: 'admin-1', name: 'Yönetici', role: 'admin', department: 'GMIM' })
    tasks.count
      .mockResolvedValueOnce(24)
      .mockResolvedValueOnce(0)
    exams.findMany.mockResolvedValue([
      { id: 'exam-1', courseCode: 'GM101', date: new Date('2026-12-20'), requiredSupervisors: 2, supervisors: [] },
    ])

    const response = await GET(new Request('http://localhost/api/dashboard?department=GMIM'))
    const data = await response.json()

    expect(data.priority).toEqual(expect.objectContaining({ href: '/calendar?domain=exams', label: 'Sınavları aç', count: 1 }))
  })

  // Brief §4 demo totals, given in a scrambled order: the rank must come from the points, not the row order.
  const department = [
    { id: 'deniz', name: 'Deniz Çelik', totalPoints: 17, order: 10, isActive: true },
    { id: 'can', name: 'Can Öztürk', totalPoints: 10, order: 3, isActive: true },
    { id: 'emre', name: 'Emre Aydın', totalPoints: 8, order: 1, isActive: true },
    { id: 'selin', name: 'Selin Korkmaz', totalPoints: 10, order: 5, isActive: true },
    { id: 'mehmet', name: 'Mehmet Kaplan', totalPoints: 10, order: 2, isActive: true },
    { id: 'burak', name: 'Burak Demir', totalPoints: 10, order: 4, isActive: true },
    { id: 'ayse', name: 'Ayşe Yıldırım', totalPoints: 12, order: 6, isActive: true },
  ]

  it('lists the manager ranking ascending', async () => {
    session.mockResolvedValue({ id: 'admin-1', name: 'Yönetici', role: 'admin', department: 'GMIM' })
    assistants.findMany.mockResolvedValue(department)

    const data = await (await GET(new Request('http://localhost/api/dashboard'))).json()

    expect(data.ranking).toEqual([
      { id: 'emre', name: 'Emre Aydın', totalPoints: 8, rank: 1 },
      { id: 'mehmet', name: 'Mehmet Kaplan', totalPoints: 10, rank: 2 },
      { id: 'can', name: 'Can Öztürk', totalPoints: 10, rank: 3 },
      { id: 'burak', name: 'Burak Demir', totalPoints: 10, rank: 4 },
      { id: 'selin', name: 'Selin Korkmaz', totalPoints: 10, rank: 5 },
    ])
  })

  it('shows the user the same rank as the points table', async () => {
    session.mockResolvedValue({ id: 'can', name: 'Can Öztürk', role: 'user', department: 'GMIM' })
    assistants.findUnique.mockResolvedValue({ id: 'can', name: 'Can Öztürk', role: 'user', department: 'GMIM', totalPoints: 10, order: 3 })
    assistants.findMany.mockResolvedValue(department)

    const data = await (await GET(new Request('http://localhost/api/dashboard'))).json()

    expect(data.metrics).toEqual(expect.arrayContaining([expect.objectContaining({ label: 'Görevlendirme önceliği', value: '3 / 7' })]))
  })

  it('counts all assigned tasks for the user banner', async () => {
    session.mockResolvedValue({ id: 'user-1', name: 'Ada', role: 'user', department: 'GMIM' })
    tasks.findFirst.mockResolvedValue({ id: 'task-assigned', description: 'Yeni görev', points: 5 })
    tasks.count.mockImplementation(async (args: { where: { status?: string } }) => (args.where.status === 'assigned' ? 3 : 9))

    const data = await (await GET(new Request('http://localhost/api/dashboard'))).json()

    expect(data.priority).toEqual(expect.objectContaining({ count: 3, href: '/tasks' }))
  })

  it('counts missing supervisors across all upcoming exams', async () => {
    session.mockResolvedValue({ id: 'admin-1', name: 'Yönetici', role: 'admin', department: 'GMIM' })
    tasks.count.mockResolvedValue(0)
    const sevenExams = Array.from({ length: 7 }, (_, index) => ({
      id: `exam-${index}`, courseCode: `GMI 10${index}`, date: new Date(`2026-12-1${index}`), requiredSupervisors: 2, supervisors: [{ assistantId: 'user-1' }],
    }))
    exams.findMany.mockImplementation(async (args: { take?: number }) => sevenExams.slice(0, args.take ?? sevenExams.length))

    const data = await (await GET(new Request('http://localhost/api/dashboard'))).json()

    expect(data.metrics).toEqual(expect.arrayContaining([expect.objectContaining({ label: 'Gözetmen açığı', value: 7 })]))
    expect(data.priority).toEqual(expect.objectContaining({ href: '/calendar?domain=exams', count: 7 }))
  })

  it('rejects a cross-department dashboard request', async () => {
    session.mockResolvedValue({ id: 'admin-1', name: 'Yönetici', role: 'admin', department: 'GMIM' })

    const response = await GET(new Request('http://localhost/api/dashboard?department=DUIM'))

    expect(response.status).toBe(403)
    expect(tasks.count).not.toHaveBeenCalled()
  })
})
