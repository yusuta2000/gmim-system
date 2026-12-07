import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/db', () => {
  const db = {
    $transaction: vi.fn(),
    $queryRaw: vi.fn(),
    task: { findUnique: vi.fn(), updateMany: vi.fn() },
    exam: { findUnique: vi.fn() },
    researchAssistant: { update: vi.fn() },
    notification: { create: vi.fn() },
  }
  db.$transaction.mockImplementation(async (fn: (tx: typeof db) => unknown) => fn(db))
  return { db }
})
vi.mock('@/lib/email', () => ({ sendEmail: vi.fn() }))

import { db } from '@/lib/db'
import { correctTaskPoints } from './task-service'

const mock = db as unknown as {
  $queryRaw: ReturnType<typeof vi.fn>
  task: { findUnique: ReturnType<typeof vi.fn>; updateMany: ReturnType<typeof vi.fn> }
  exam: { findUnique: ReturnType<typeof vi.fn> }
  researchAssistant: { update: ReturnType<typeof vi.fn> }
  notification: { create: ReturnType<typeof vi.fn> }
}
const requester = { id: 'tarik', role: 'admin' as const, department: 'GMIM' as const, name: 'Y.Tarık MUTLU' }
const version = { updatedAt: new Date('2026-12-03T12:00:00Z'), categoryId: 'original', notes: '[SINAV] exam-1', points: 4, status: 'approved' }
const expectedTask = { ...version, id: 't1', assistantId: 'a1', date: new Date('2026-12-03'), description: 'Gözetmenlik: MAT101E - Matematik I', source: 'auto_assigned', categoryName: 'Eski barem' }
const expectedExam = { id: 'exam-1', updatedAt: new Date('2026-12-03T11:00:00Z') }
const baseTask = { ...expectedTask, id: 't1', assistantId: 'a1', description: 'Gözetmenlik: MAT101E - Matematik I', source: 'auto_assigned', assistant: { department: 'GMIM' } }
const input = { taskId: 't1', expectedTask, expectedExam, expectedPoints: 4, points: 2, categoryId: 'cat-pool', categoryName: 'Tuzla haftaiçi 1 sınav (havuz dersleri)', requester }

describe('correctTaskPoints', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mock.$queryRaw.mockImplementation(async (query: TemplateStringsArray) => {
      if (query[0].includes('"PointCategory"')) return [
        { id: input.categoryId, name: input.categoryName, points: input.points, isActive: true },
        { id: expectedTask.categoryId, name: expectedTask.categoryName, points: expectedTask.points, isActive: true },
      ]
      return [{ exists: false }]
    })
    mock.task.findUnique.mockResolvedValue(baseTask)
    mock.exam.findUnique.mockResolvedValue(expectedExam)
    mock.task.updateMany.mockResolvedValue({ count: 1 })
  })

  it('sets the barem points, keeps the exam link, moves the total by the difference and notifies the person', async () => {
    await correctTaskPoints(input)

    expect(mock.task.updateMany).toHaveBeenCalledWith({
      where: { id: 't1', ...version },
      data: expect.objectContaining({ points: 2, categoryId: 'cat-pool', notes: expect.stringMatching(/^\[SINAV\] exam-1\n\nPuan düzeltmesi .*4 → 2 puan/) }),
    })
    expect(mock.researchAssistant.update).toHaveBeenCalledWith({ where: { id: 'a1' }, data: { totalPoints: { increment: -2 } } })
    expect(mock.notification.create).toHaveBeenCalledWith({ data: expect.objectContaining({ assistantId: 'a1', title: 'Puan Düzeltildi' }) })
  })

  // DESIGN.md "Tarih tek biçim": the note's day is the list date in Istanbul ("7 Ara 2026"), never "07.12.2026".
  it('dates the correction note in the one list format, by the Istanbul day', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2026-12-06T22:30:00Z'))
    try {
      await correctTaskPoints(input)
    } finally {
      vi.useRealTimers()
    }
    expect(mock.task.updateMany).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ notes: expect.stringContaining('Puan düzeltmesi (7 Ara 2026, ') }),
    }))
  })

  it('does not touch the total of a task that was not accepted yet', async () => {
    mock.task.findUnique.mockResolvedValue({ ...baseTask, status: 'assigned' })

    await correctTaskPoints({ ...input, expectedTask: { ...expectedTask, status: 'assigned' } })

    expect(mock.task.updateMany).toHaveBeenCalled()
    expect(mock.researchAssistant.update).not.toHaveBeenCalled()
  })

  it('refuses when the task changed in the meantime', async () => {
    mock.task.findUnique.mockResolvedValue({ ...baseTask, points: 5 })

    await expect(correctTaskPoints(input)).rejects.toMatchObject({ code: 'CONFLICT' })
    expect(mock.task.updateMany).not.toHaveBeenCalled()
  })

  it('skips an equal-points correction when the exam lock reveals a newer barem and note', async () => {
    const after = { ...baseTask, categoryId: 'same-points', notes: `${baseTask.notes}\n\nBarem değişti` }
    mock.task.findUnique.mockResolvedValueOnce(baseTask).mockResolvedValueOnce(after)

    await expect(correctTaskPoints(input)).rejects.toMatchObject({ code: 'CONFLICT' })
    expect(mock.task.updateMany).not.toHaveBeenCalled()
    expect(mock.researchAssistant.update).not.toHaveBeenCalled()
    expect(mock.notification.create).not.toHaveBeenCalled()
  })

  it.each([
    { updatedAt: new Date('2026-12-03T12:05:00Z') },
    null,
  ])('skips an unchanged task when the exam suggestion is stale (%j)', async (exam) => {
    mock.exam.findUnique.mockResolvedValue(exam)

    await expect(correctTaskPoints(input)).rejects.toMatchObject({ code: 'CONFLICT' })
    expect(mock.task.updateMany).not.toHaveBeenCalled()
    expect(mock.notification.create).not.toHaveBeenCalled()
  })

  it('refuses tasks of a closed period', async () => {
    mock.$queryRaw.mockResolvedValueOnce([{ id: 'exam-1' }]).mockResolvedValueOnce([{ exists: true }]).mockResolvedValueOnce([{ status: 'closed' }])

    await expect(correctTaskPoints(input)).rejects.toMatchObject({ code: 'CONFLICT' })
    expect(mock.researchAssistant.update).not.toHaveBeenCalled()
  })

  it.each([{ points: 3, isActive: true }, { points: 2, isActive: false }])('skips without writing after finding the approved barem changed (%j)', async (change) => {
    mock.$queryRaw.mockImplementation(async (query: TemplateStringsArray) => {
      if (query[0].includes('"PointCategory"')) return [{ id: input.categoryId, name: input.categoryName, ...change }]
      return [{ exists: false }]
    })

    await expect(correctTaskPoints(input)).rejects.toMatchObject({ code: 'CONFLICT' })
    expect(mock.task.updateMany).not.toHaveBeenCalled()
    expect(mock.researchAssistant.update).not.toHaveBeenCalled()
    expect(mock.notification.create).not.toHaveBeenCalled()
  })

  it('refuses non-managers and other departments', async () => {
    await expect(correctTaskPoints({ ...input, requester: { ...requester, role: 'user' } })).rejects.toMatchObject({ code: 'FORBIDDEN' })
    mock.task.findUnique.mockResolvedValue({ ...baseTask, assistant: { department: 'DUIM' } })
    await expect(correctTaskPoints(input)).rejects.toThrow()
    expect(mock.task.updateMany).not.toHaveBeenCalled()
  })
})
