import type { Prisma } from '@prisma/client'
import type { SessionUser } from '@/lib/auth/session-repository'
import { assertDepartmentAccess } from '@/lib/authorization/department'
import { isManager } from '@/lib/authorization/roles'
import { db } from '@/lib/db'
import type { TaskListQuery } from '@/features/tasks/schemas'
import { splitTaskNotes } from '@/features/tasks/task-notes'
import { arrangePeriodTasks, periodRange } from '@/features/tasks/period-tasks'
import { getOpenPeriod } from '@/features/periods/server/period-service'
import { TaskServiceError } from '@/features/tasks/server/errors'
import { istanbulDay } from '@/lib/format'

function historyScope(actor: SessionUser, department: SessionUser['department'], assistantId?: string): Prisma.TaskWhereInput {
  assertDepartmentAccess(actor, department)
  return {
    assistant: { department },
    assistantId: isManager(actor) ? assistantId : actor.id,
  }
}

const orderBy: Prisma.TaskOrderByWithRelationInput[] = [{ date: 'desc' }, { createdAt: 'desc' }, { id: 'desc' }]

const recentTaskSelect = {
  id: true,
  description: true,
  status: true,
  date: true,
  points: true,
  source: true,
} satisfies Prisma.TaskSelect

const listTaskSelect = {
  ...recentTaskSelect,
  number: true,
  hoursWorked: true,
  notes: true,
  assistantId: true,
  categoryId: true,
  createdAt: true,
  assistant: {
    select: { id: true, name: true, department: true, totalPoints: true, isActive: true },
  },
  category: {
    select: { id: true, name: true, points: true },
  },
} satisfies Prisma.TaskSelect

export function recentTaskHistory(actor: SessionUser, department: SessionUser['department'], assistantId: string) {
  return db.task.findMany({ where: historyScope(actor, department, assistantId), orderBy, take: 5, select: recentTaskSelect })
}

// The notice task is read with the history's own scope: an Ar.Gör reads only their own, a manager the department of
// the record (the Dekan either). Anything else, or a person id that is not the notice's, is 404 and nothing is ranked.
async function readNotice(actor: SessionUser, query: TaskListQuery) {
  const departments: SessionUser['department'][] = actor.role === 'dekan' ? ['GMIM', 'DUIM'] : [actor.department]
  const notice = await db.task.findFirst({
    where: { id: query.benzer, OR: departments.map((department) => historyScope(actor, department, query.assistantId)) },
    select: { id: true, description: true, date: true, categoryId: true, createdAt: true, assistantId: true, assistant: { select: { department: true } } },
  })
  if (!notice || (query.assistantId && query.assistantId !== notice.assistantId)) {
    throw new TaskServiceError('NOT_FOUND', 'Görev bulunamadı')
  }
  return notice
}

async function listPeriodTasks(actor: SessionUser, query: TaskListQuery) {
  const notice = query.benzer ? await readNotice(actor, query) : null
  const department = (notice?.assistant.department ?? query.department ?? actor.department) as SessionUser['department']
  const scope = historyScope(actor, department, notice?.assistantId ?? query.assistantId)
  const today = istanbulDay()
  const openPeriod = await getOpenPeriod({ department }).catch((error) => {
    // Some databases have no AcademicPeriod table yet (Prisma P2021): no open period.
    if ((error as { code?: string }).code === 'P2021') return null
    throw error
  })
  const range = periodRange({
    openPeriodStart: openPeriod?.startsAt ?? null,
    noticeDay: notice ? istanbulDay(notice.date) : today,
    today,
  })
  const tasks = await db.task.findMany({
    where: {
      ...scope,
      ...(query.categoryId ? { categoryId: query.categoryId } : {}),
      ...(query.status ? { status: { in: query.status } } : {}),
      ...(query.search ? { description: { contains: query.search, mode: 'insensitive' } } : {}),
      date: { gte: new Date(`${range.from}T00:00:00.000Z`), lte: new Date(`${range.to}T23:59:59.999Z`) },
    },
    select: listTaskSelect,
  })
  const { page, pageSize } = query
  const { items, total } = arrangePeriodTasks({ notice, tasks, page, pageSize })
  return {
    items: items.map((item) => ({ ...item, ...splitTaskNotes(item.notes) })),
    page,
    pageSize,
    total,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
    donemAcik: openPeriod !== null,
    aralik: range,
  }
}

export async function listTaskHistory(actor: SessionUser, query: TaskListQuery) {
  if (query.donem) return listPeriodTasks(actor, query)
  const where: Prisma.TaskWhereInput = {
    ...historyScope(actor, query.department ?? actor.department, query.assistantId),
    ...(query.categoryId ? { categoryId: query.categoryId } : {}),
    ...(query.status ? { status: { in: query.status } } : {}),
    ...(query.search ? { description: { contains: query.search, mode: 'insensitive' } } : {}),
    ...(query.dateFrom || query.dateTo ? {
      date: {
        ...(query.dateFrom ? { gte: new Date(`${query.dateFrom}T00:00:00.000Z`) } : {}),
        ...(query.dateTo ? { lte: new Date(`${query.dateTo}T23:59:59.999Z`) } : {}),
      },
    } : {}),
  }
  const { page, pageSize } = query
  const [items, total] = await Promise.all([
    db.task.findMany({ where, orderBy, skip: (page - 1) * pageSize, take: pageSize, select: listTaskSelect }),
    db.task.count({ where }),
  ])
  return {
    items: items.map((item) => ({ ...item, ...splitTaskNotes(item.notes) })),
    page,
    pageSize,
    total,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  }
}
