import { db } from '@/lib/db'
import { ABSENCE_SOURCE } from '@/features/tasks/server/absence-compensation'
import { findPeriodStart } from '@/features/periods/server/period-service'
import { istanbulDay } from '@/lib/format'

export type PeriodTasks = { periodStart: string | null; byPerson: Map<string, { count: number; last: string | null }> }

// "Bu dönem" for the Görevlendirme sırası (ADR-0025): each person's approved tasks dated on or after the period start,
// compared by the Istanbul day of that start (that day included). Task dates are calendar days stored at UTC midnight.
// Yurtdışı Telafisi is not a task done, so it is left out here (its points stay in the total). One grouped read for
// everyone, separate from the breakdown's.
export async function readPeriodTasks(department: 'GMIM' | 'DUIM', assistantIds: string[]): Promise<PeriodTasks> {
  const start = await findPeriodStart(department)
  const periodStart = start ? istanbulDay(start) : null
  if (!assistantIds.length) return { periodStart, byPerson: new Map() }
  const groups = await db.task.groupBy({
    by: ['assistantId'],
    where: {
      assistantId: { in: assistantIds },
      status: 'approved',
      source: { not: ABSENCE_SOURCE },
      ...(periodStart ? { date: { gte: new Date(`${periodStart}T00:00:00.000Z`) } } : {}),
    },
    _count: { _all: true },
    _max: { date: true },
  })
  return { periodStart, byPerson: new Map(groups.map((group) => [group.assistantId, { count: group._count._all, last: group._max.date?.toISOString() ?? null }])) }
}
