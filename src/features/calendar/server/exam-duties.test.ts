import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/db', () => ({ db: {} }))
vi.mock('@/lib/email', () => ({ sendEmail: vi.fn() }))

import type { Prisma } from '@prisma/client'
import { findAutomaticSupervisorCandidates, removeSupervisor, type LockedExam } from '@/features/calendar/server/exam-duties'
import { applyWhere } from '@/test/apply-where'

// A transaction client whose task rows answer the duty query like the database would.
function fakeTx(rows: Array<Record<string, unknown>>) {
  return {
    $queryRaw: vi.fn(async () => [{ exists: false }]),
    task: {
      findMany: vi.fn(async (args: { where: Record<string, unknown> }) =>
        rows.filter((row) => applyWhere({}, 'task', row, args.where))),
      deleteMany: vi.fn(async () => ({ count: 1 })),
    },
    researchAssistant: { update: vi.fn(), findMany: vi.fn() },
    examSupervisor: { deleteMany: vi.fn(async () => ({ count: 1 })) },
    notification: { create: vi.fn() },
  }
}
const asTx = (tx: ReturnType<typeof fakeTx>) => tx as unknown as Prisma.TransactionClient
const exam = { id: 'exam-1', courseCode: 'ERS 1', courseName: 'Engine Room Simulator' }
const duty = (id: string, status: string, notes = '[SINAV] exam-1') => ({ id, assistantId: 'a1', status, points: 4, source: 'auto_assigned', notes, assistant: { department: 'GMIM' } })

it('keeps an automatic candidate who declined a similarly named exam, while honoring the exact rejection', async () => {
  const candidate = { id: 'a1', name: 'Ada', email: 'ada@example.test' }
  const target = { ...exam, department: 'GMIM', supervisors: [] } as unknown as LockedExam
  const otherRejection = duty('other', 'rejected', '[SINAV] exam-10\n\n[RET_SEBEBI]\nDersim var')
  const ownRejection = duty('own', 'rejected', '[SINAV] exam-1\n\n[RET_SEBEBI]\nDersim var')

  const other = fakeTx([otherRejection])
  other.researchAssistant.findMany.mockResolvedValue([candidate])
  expect(await findAutomaticSupervisorCandidates(asTx(other), target)).toEqual([candidate])

  const own = fakeTx([ownRejection])
  own.researchAssistant.findMany.mockResolvedValue([candidate])
  expect(await findAutomaticSupervisorCandidates(asTx(own), target)).toEqual([])
})

it.each(['\r\n', ' ', '\t'])('keeps the existing exam link with separator %j', async (separator) => {
  const candidate = { id: 'a1', name: 'Ada', email: 'ada@example.test' }
  const target = { ...exam, department: 'GMIM', supervisors: [] } as unknown as LockedExam
  const tx = fakeTx([duty('old-rejection', 'rejected', `[SINAV] exam-1${separator}Eski ret notu`)])
  tx.researchAssistant.findMany.mockResolvedValue([candidate])

  expect(await findAutomaticSupervisorCandidates(asTx(tx), target)).toEqual([])
})

describe('removeSupervisor (spec 3.0 tek aktif bağ, 3.3)', () => {
  let tx: ReturnType<typeof fakeTx>
  beforeEach(() => { tx = fakeTx([duty('t-old', 'rejected'), duty('t-other', 'approved', '[SINAV] exam-10')]) })

  it('takes an accepted person off: their points go, the duty and the supervisor row are deleted, they are told', async () => {
    tx = fakeTx([duty('t-old', 'rejected'), duty('t-live', 'approved')])

    expect(await removeSupervisor(asTx(tx), { exam, assistantId: 'a1' })).toMatchObject({ taskId: 't-live', pointsRemoved: 4 })
    expect(tx.task.deleteMany).toHaveBeenCalledWith({ where: { id: 't-live', status: 'approved', points: 4 } })
    expect(tx.researchAssistant.update).toHaveBeenCalledWith({ where: { id: 'a1' }, data: { totalPoints: { decrement: 4 } } })
    expect(tx.examSupervisor.deleteMany).toHaveBeenCalledWith({ where: { examId: 'exam-1', assistantId: 'a1' } })
    expect(tx.notification.create).toHaveBeenCalledWith({ data: expect.objectContaining({
      title: 'Gözetmenlik Kaldırıldı',
      message: 'ERS 1 - Engine Room Simulator sınavındaki gözetmenliğiniz temsilci tarafından kaldırıldı. 4 puan düşürüldü.',
      assistantId: 'a1',
    }) })
  })

  it('takes a pending person off without touching points', async () => {
    tx = fakeTx([duty('t-live', 'assigned')])

    expect(await removeSupervisor(asTx(tx), { exam, assistantId: 'a1' })).toMatchObject({ taskId: 't-live', pointsRemoved: 0 })
    expect(tx.researchAssistant.update).not.toHaveBeenCalled()
    expect(tx.notification.create).toHaveBeenCalledWith({ data: expect.objectContaining({ message: 'ERS 1 - Engine Room Simulator sınavındaki gözetmenliğiniz temsilci tarafından kaldırıldı.' }) })
  })

  it('refuses when the person has two live duties on the exam, changing nothing (kabul 9)', async () => {
    tx = fakeTx([duty('t-1', 'assigned'), duty('t-2', 'approved')])

    await expect(removeSupervisor(asTx(tx), { exam, assistantId: 'a1' })).rejects.toMatchObject({ code: 'CONFLICT' })
    expect(tx.task.deleteMany).not.toHaveBeenCalled()
    expect(tx.examSupervisor.deleteMany).not.toHaveBeenCalled()
    expect(tx.notification.create).not.toHaveBeenCalled()
  })

  it('refuses when the duty was accepted in the meantime, without moving points (kabul 9a)', async () => {
    tx = fakeTx([duty('t-live', 'assigned')])
    tx.task.deleteMany.mockResolvedValue({ count: 0 })

    await expect(removeSupervisor(asTx(tx), { exam, assistantId: 'a1' })).rejects.toMatchObject({ code: 'CONFLICT' })
    expect(tx.researchAssistant.update).not.toHaveBeenCalled()
    expect(tx.notification.create).not.toHaveBeenCalled()
  })

  it('removes only the supervisor row of an old manual entry without a duty, ignoring a rejected one', async () => {
    expect(await removeSupervisor(asTx(tx), { exam, assistantId: 'a1' })).toMatchObject({ taskId: null, pointsRemoved: 0 })
    expect(tx.task.deleteMany).not.toHaveBeenCalled()
    expect(tx.examSupervisor.deleteMany).toHaveBeenCalledWith({ where: { examId: 'exam-1', assistantId: 'a1' } })
  })

  it('is 404 for someone who is not on the exam', async () => {
    tx.examSupervisor.deleteMany.mockResolvedValue({ count: 0 })

    await expect(removeSupervisor(asTx(tx), { exam, assistantId: 'a1' })).rejects.toMatchObject({ code: 'NOT_FOUND' })
    expect(tx.notification.create).not.toHaveBeenCalled()
  })
})
