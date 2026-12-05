import type { AcademicPeriod, Prisma } from '@prisma/client'
import { db } from '@/lib/db'
import type { SessionUser } from '@/lib/auth/session-repository'
import { assertDepartmentAccess } from '@/lib/authorization/department'

export class PeriodServiceError extends Error {
  constructor(
    public readonly code: 'NOT_FOUND' | 'CONFLICT' | 'BAD_REQUEST',
    message: string,
  ) {
    super(message)
    this.name = 'PeriodServiceError'
  }
}

// The period table (AcademicPeriod) is not in production yet (its migration is a draft). Prisma then answers P2021
// (no table) or P2022 (no column); callers fall back to the audit log instead of failing.
export function isMissingPeriodStorage(error: unknown) {
  const candidate = error as { code?: string; message?: string }
  return candidate?.code === 'P2021' || candidate?.code === 'P2022' || /AcademicPeriod|does not exist|column .* does not exist/i.test(candidate?.message ?? '')
}

export function periodErrorStatus(error: PeriodServiceError) {
  if (error.code === 'NOT_FOUND') return 404
  if (error.code === 'CONFLICT') return 409
  return 400
}

type PeriodClient = Pick<Prisma.TransactionClient, 'academicPeriod'>

export async function assertPeriodAllowsMutation(
  periodId: string | null | undefined,
  client: PeriodClient = db,
) {
  if (!periodId) return
  const period = await client.academicPeriod.findUnique({ where: { id: periodId } })
  if (!period) {
    throw new PeriodServiceError('NOT_FOUND', 'Dönem bulunamadı')
  }
  if (period.status === 'closed') {
    throw new PeriodServiceError('CONFLICT', 'Kapalı dönemde görev değişikliği yapılamaz')
  }
}

export async function getOpenPeriod(input: {
  department: SessionUser['department']
  date?: Date
}) {
  const date = input.date ?? new Date()
  return db.academicPeriod.findFirst({
    where: {
      department: input.department,
      status: 'open',
      startsAt: { lte: date },
      OR: [{ endsAt: null }, { endsAt: { gte: date } }],
    },
    orderBy: { startsAt: 'desc' },
  })
}

// "Bu dönem"in başı (ADR-0025): the newer of the department's open period start and its last Dönem Yönetimi action
// (sıfırla or taşı) in the audit log. Both log forms (the period service's and the legacy path's) are named
// `period:<department>:<action>:<requester>`. Without the period table the log alone decides; null when neither exists.
export async function findPeriodStart(department: SessionUser['department']): Promise<Date | null> {
  const [open, lastAction] = await Promise.all([
    getOpenPeriod({ department }).catch((error: unknown) => {
      if (isMissingPeriodStorage(error)) return null
      throw error
    }),
    db.importLog.findFirst({
      where: { fileType: 'audit', fileName: { startsWith: `period:${department}:` } },
      orderBy: { createdAt: 'desc' },
      select: { createdAt: true },
    }),
  ])
  const starts = [open?.startsAt, lastAction?.createdAt].filter((date): date is Date => Boolean(date))
  return starts.length ? new Date(Math.max(...starts.map((date) => date.getTime()))) : null
}

export async function resetPeriod(input: {
  action: 'reset' | 'archive'
  department: SessionUser['department']
  requester: SessionUser
}) {
  assertDepartmentAccess(input.requester, input.department)

  return db.$transaction(async (tx) => {
    const current = await tx.academicPeriod.findFirst({
      where: { department: input.department, status: 'open' },
      orderBy: { startsAt: 'desc' },
    })

    if (current) {
      await tx.academicPeriod.update({
        where: { id: current.id },
        data: {
          status: 'closed',
          closedAt: new Date(),
          closedById: input.requester.id,
          endsAt: current.endsAt ?? new Date(),
        },
      })
    }

    const nextPeriodName = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`
    const nextPeriod = await tx.academicPeriod.create({
      data: {
        name: `${input.department}-${nextPeriodName}`,
        department: input.department,
        startsAt: new Date(),
        status: 'open',
      },
    })

    if (input.action === 'reset') {
      const result = await tx.researchAssistant.updateMany({
        where: { department: input.department },
        data: { totalPoints: 0 },
      })
      await tx.importLog.create({
        data: {
          fileName: `period:${input.department}:reset:${input.requester.id}`,
          fileType: 'audit',
          recordCount: result.count,
          status: 'completed',
          error: JSON.stringify({ action: 'reset', department: input.department, requesterId: input.requester.id, affected: result.count }),
        },
      })
      return { action: input.action, period: nextPeriod }
    }

    // Carrying over keeps every total as the database holds it inside this transaction: nothing is written to
    // people, and totals sent by a browser (possibly stale or edited) are never used (K02).
    const { affected, carriedPoints } = await carriedTotals(tx, input.department)
    await tx.importLog.create({
      data: {
        fileName: `period:${input.department}:archive:${input.requester.id}`,
        fileType: 'audit',
        recordCount: affected,
        status: 'completed',
        error: JSON.stringify({ action: 'archive', department: input.department, requesterId: input.requester.id, affected, carriedPoints }),
      },
    })
    return { action: input.action, period: nextPeriod }
  })
}

// The active people of a department whose totals move into the new period, read from the database.
export async function carriedTotals(client: Pick<Prisma.TransactionClient, 'researchAssistant'>, department: SessionUser['department']) {
  const people = await client.researchAssistant.findMany({
    where: { department, isActive: true, role: { in: ['admin', 'user'] } },
    select: { id: true, totalPoints: true },
  })
  return { affected: people.length, carriedPoints: people.reduce((sum, person) => sum + person.totalPoints, 0) }
}

export function summarizePeriodMapping(tasks: Array<{ id: string; date: Date }>, periods: AcademicPeriod[]) {
  return tasks.map((task) => {
    const period = periods.find((candidate) => (
      candidate.startsAt <= task.date && (!candidate.endsAt || candidate.endsAt >= task.date)
    ))
    return {
      taskId: task.id,
      date: task.date.toISOString(),
      periodId: period?.id ?? null,
      periodName: period?.name ?? null,
    }
  })
}
