// @vitest-environment node
import { randomUUID } from 'node:crypto'
import { setTimeout as delay } from 'node:timers/promises'
import { PrismaClient } from '@prisma/client'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

const { databaseUrl, afterPlanRead, requester } = vi.hoisted(() => {
  const value = process.env.GMIM_REPORTS_RACE_DATABASE_URL
  const url = value ? new URL(value) : null
  if (url && (url.protocol !== 'postgresql:' || url.hostname !== '127.0.0.1' || !/^\/gmim_reports_race_[a-z0-9_]+$/.test(url.pathname))) {
    throw new Error('The race test requires a disposable PostgreSQL database on loopback named gmim_reports_race_*')
  }
  url?.searchParams.set('connection_limit', '1')
  return {
    databaseUrl: url?.toString(),
    afterPlanRead: vi.fn<() => Promise<void>>(),
    requester: { id: '', name: 'Deneme Temsilcisi', department: 'GMIM', role: 'admin' },
  }
})

vi.mock('@/lib/db', async (importOriginal) => {
  if (!databaseUrl) return importOriginal()
  const { PrismaClient } = await import('@prisma/client')
  return { db: new PrismaClient({ datasourceUrl: databaseUrl }) }
})
vi.mock('@/lib/auth/session', () => ({ requireSession: async () => requester, UnauthenticatedError: class extends Error {} }))
vi.mock('./load-report', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./load-report')>()
  return {
    ...actual,
    loadExamSupervisionSnapshot: async (...args: Parameters<typeof actual.loadExamSupervisionSnapshot>) => {
      const snapshot = await actual.loadExamSupervisionSnapshot(...args)
      await afterPlanRead()
      return snapshot
    },
  }
})

import { db } from '@/lib/db'
import { GET } from '@/app/api/reports/fix-plan/route'
import { POST } from '@/app/api/reports/fix-plan/apply/route'
import type { ConfirmedFix, FixPlan } from '@/features/reports/fix-plan'

const post = (row: ConfirmedFix) => POST(new Request('http://localhost/api/reports/fix-plan/apply', {
  method: 'POST', body: JSON.stringify({ rows: [{ taskId: row.taskId, impactToken: row.impactToken }] }),
}))

async function preview(taskId: string) {
  const response = await GET()
  expect(response.status).toBe(200)
  const plan: FixPlan = await response.json()
  const row = plan.actions.find((action) => action.taskId === taskId)
  expect(row).toBeDefined()
  return row!
}

describe.skipIf(!databaseUrl)('Raporlar düzeltme planı PostgreSQL yarışı', () => {
  const fixtureId = randomUUID()
  const assistantId = `assistant-${fixtureId}`
  const email = `${fixtureId}@example.test`
  const categoryId = `barem-${fixtureId}`
  const examId = `exam-${fixtureId}`
  const taskId = `task-${fixtureId}`
  const date = new Date('2026-10-06T10:00:00Z')
  let writer: PrismaClient

  beforeAll(async () => {
    writer = new PrismaClient({ datasourceUrl: databaseUrl })
    vi.stubEnv('FIX_PLAN_EMAILS', email)
    requester.id = await db.researchAssistant.create({ data: { name: requester.name, email, role: requester.role }, select: { id: true } }).then(({ id }) => id)
    await db.researchAssistant.create({ data: { id: assistantId, name: 'Deneme Araştırma Görevlisi', email: `assistant-${email}` } })
    await db.pointCategory.create({ data: { id: categoryId, name: 'Tuzla haftaiçi 1 sınav (havuz dersleri)', points: 2 } })
    await db.exam.create({ data: { id: examId, courseCode: 'MAT101E', courseName: 'Matematik I', instructor: 'Deneme', date, day: 'Salı', timeSlot: '10:00–12:00' } })
  })

  beforeEach(async () => {
    await db.pointCategory.update({ where: { id: categoryId }, data: { isActive: true, points: 2 } })
    await db.researchAssistant.update({ where: { id: assistantId }, data: { totalPoints: 4 } })
    await db.task.create({ data: { id: taskId, assistantId, number: 1, description: 'MAT101E sınav gözetmenliği', date, points: 4, status: 'approved', source: 'auto_assigned', notes: `[SINAV] ${examId}` } })
  })

  afterEach(async () => {
    afterPlanRead.mockReset()
    await db.notification.deleteMany({ where: { assistantId } })
    await db.task.deleteMany({ where: { assistantId } })
    await db.examSupervisor.deleteMany({ where: { examId, assistantId } })
  })

  afterAll(async () => {
    try {
      await db.exam.deleteMany({ where: { id: examId } })
      await db.pointCategory.deleteMany({ where: { id: categoryId } })
      await db.researchAssistant.deleteMany({ where: { email: { in: [email, `assistant-${email}`] } } })
    } finally {
      vi.unstubAllEnvs()
      await Promise.all([writer.$disconnect(), db.$disconnect()])
    }
  })

  it.each([{ points: 3 }, { isActive: false }])('skips the approved effect after a concurrent barem change (%j)', async (change) => {
    const row = await preview(taskId)
    expect(row.fix).toMatchObject({ expectedPoints: 4, points: 2, categoryId })
    const original = await db.task.findUniqueOrThrow({ where: { id: taskId } })
    const read = Promise.withResolvers<void>()
    const resume = Promise.withResolvers<void>()
    afterPlanRead.mockImplementationOnce(async () => { read.resolve(); await resume.promise })
    const result = post(row)
    await Promise.race([read.promise, result.then(() => { throw new Error('The apply request returned before reading its plan') })])

    try {
      await writer.$transaction(async (tx) => {
        await tx.pointCategory.update({ where: { id: categoryId }, data: change })
        resume.resolve()
        // The applying connection must actually wait for this transaction before seeing the new row.
        for (let attempt = 0; attempt < 150; attempt += 1) {
          const [{ waiting }] = await tx.$queryRaw<{ waiting: boolean }[]>`
            SELECT EXISTS (SELECT 1 FROM pg_stat_activity WHERE pg_backend_pid() = ANY(pg_blocking_pids(pid))) AS waiting
          `
          if (waiting) return
          await delay(10)
        }
        throw new Error('The applying connection never waited for the concurrent barem edit')
      })
    } finally {
      resume.resolve()
    }

    const response = await result
    expect(response.status).toBe(200)
    expect(await response.json()).toMatchObject({ applied: [], skipped: [{ taskId, reason: expect.stringContaining('Barem') }] })
    expect(await db.task.findUniqueOrThrow({ where: { id: taskId } })).toEqual(original)
    expect(await db.researchAssistant.findUniqueOrThrow({ where: { id: assistantId }, select: { totalPoints: true } })).toEqual({ totalPoints: 4 })
    expect(await db.notification.count({ where: { assistantId } })).toBe(0)
  }, 10_000)

  it('applies a newly confirmed effect once with its note, total and notification', async () => {
    const old = await preview(taskId)
    await db.pointCategory.update({ where: { id: categoryId }, data: { isActive: true, points: 3 } })
    expect(await (await post(old)).json()).toMatchObject({ applied: [], skipped: [{ taskId, reason: expect.any(String) }] })
    const row = await preview(taskId)
    expect(row.fix).toMatchObject({ expectedPoints: 4, points: 3, categoryId })
    expect(await (await post(row)).json()).toMatchObject({ applied: [taskId], skipped: [] })
    expect(await (await post(row)).json()).toMatchObject({ applied: [], skipped: [{ taskId, reason: expect.any(String) }] })
    expect(await db.task.findUniqueOrThrow({ where: { id: taskId } })).toMatchObject({ points: 3, categoryId, notes: expect.stringContaining('4 → 3 puan') })
    expect(await db.researchAssistant.findUniqueOrThrow({ where: { id: assistantId }, select: { totalPoints: true } })).toEqual({ totalPoints: 3 })
    expect(await db.notification.count({ where: { assistantId, relatedId: taskId } })).toBe(1)
  })

  it('keeps the exam assignment when removing a duplicate linked to the same exam', async () => {
    const duplicateId = `duplicate-${fixtureId}`
    await db.examSupervisor.create({ data: { examId, assistantId } })
    await db.task.create({ data: { id: duplicateId, assistantId, number: 2, description: 'MAT101E eski gözetmenlik kaydı', date, points: 4, status: 'approved', source: 'auto_assigned', notes: `[SINAV] ${examId}` } })
    await db.researchAssistant.update({ where: { id: assistantId }, data: { totalPoints: { increment: 4 } } })
    const row = await preview(duplicateId)
    expect(row.fix).toEqual({ type: 'delete' })

    expect(await (await post(row)).json()).toMatchObject({ applied: [duplicateId], skipped: [] })
    expect(await db.task.findUnique({ where: { id: duplicateId } })).toBeNull()
    expect(await db.examSupervisor.count({ where: { examId, assistantId } })).toBe(1)
    expect(await db.researchAssistant.findUniqueOrThrow({ where: { id: assistantId }, select: { totalPoints: true } })).toEqual({ totalPoints: 4 })
    expect(await db.notification.count({ where: { assistantId, title: 'Görev Silindi' } })).toBe(1)
  })

  it('skips a duplicate when its kept task is replaced after the server reads the plan', async () => {
    const duplicateId = `manual-${fixtureId}`
    const replacementId = `replacement-${fixtureId}`
    const original = await db.task.create({ data: { id: duplicateId, assistantId, number: 2, description: 'MAT101E eski gözetmenlik kaydı', date, points: 4, status: 'approved' } })
    await db.researchAssistant.update({ where: { id: assistantId }, data: { totalPoints: { increment: 4 } } })
    const row = await preview(duplicateId)
    expect(row.fix).toEqual({ type: 'delete' })
    const notificationCount = await db.notification.count({ where: { assistantId } })

    afterPlanRead.mockImplementationOnce(async () => {
      await writer.$transaction(async (tx) => {
        const { id: _id, ...kept } = await tx.task.delete({ where: { id: taskId } })
        await tx.task.create({ data: { ...kept, id: replacementId } })
      })
    })
    expect(await (await post(row)).json()).toMatchObject({ applied: [], skipped: [{ taskId: duplicateId, reason: expect.stringContaining('Kalacak görev') }] })
    expect(await db.task.findUniqueOrThrow({ where: { id: duplicateId } })).toEqual(original)
    expect(await db.researchAssistant.findUniqueOrThrow({ where: { id: assistantId }, select: { totalPoints: true } })).toEqual({ totalPoints: 8 })
    expect(await db.notification.count({ where: { assistantId } })).toBe(notificationCount)
    expect((await preview(duplicateId)).impactToken).not.toBe(row.impactToken)
  })

  it.each(['notes', 'category'])('skips a duplicate if the kept task’s %s changes after reading the plan', async (field) => {
    await db.task.update({ where: { id: taskId }, data: { categoryId } })
    const duplicateId = `manual-${fixtureId}`
    const original = await db.task.create({ data: { id: duplicateId, assistantId, number: 2, description: 'MAT101E eski gözetmenlik kaydı', date, points: 4, status: 'approved' } })
    await db.researchAssistant.update({ where: { id: assistantId }, data: { totalPoints: { increment: 4 } } })
    const row = await preview(duplicateId)

    afterPlanRead.mockImplementationOnce(async () => {
      if (field === 'notes') {
        await writer.task.update({ where: { id: taskId }, data: { notes: `[SINAV] ${examId}\nEl ile düzenlendi` } })
      } else {
        await writer.pointCategory.update({ where: { id: categoryId }, data: { name: 'Tuzla haftaiçi yeni sınav baremi' } })
      }
    })
    expect(await (await post(row)).json()).toMatchObject({ applied: [], skipped: [{ taskId: duplicateId, reason: expect.any(String) }] })
    expect(await db.task.findUniqueOrThrow({ where: { id: duplicateId } })).toEqual(original)
    expect(await db.researchAssistant.findUniqueOrThrow({ where: { id: assistantId }, select: { totalPoints: true } })).toEqual({ totalPoints: 8 })
    expect(await db.notification.count({ where: { assistantId } })).toBe(0)
  })
})
