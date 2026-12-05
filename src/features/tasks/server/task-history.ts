import type { Prisma } from '@prisma/client'
import type { SessionUser } from '@/lib/auth/session-repository'
import { assertDepartmentAccess } from '@/lib/authorization/department'
import { isManager } from '@/lib/authorization/roles'
import { db } from '@/lib/db'
import type { TaskListQuery } from '@/features/tasks/schemas'
import { splitTaskNotes } from '@/features/tasks/task-notes'
import { arrangePeriodTasks, periodRange } from '@/features/tasks/period-tasks'
import { findPeriodStart } from '@/features/periods/server/period-service'
import { ABSENCE_SOURCE } from '@/features/tasks/server/absence-compensation'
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

// "This period" starts where the Görevlendirme sırası says (E2, ADR-0025): one source for every count and list.
async function periodStartDay(department: SessionUser['department']) {
  const start = await findPeriodStart(department)
  return start ? istanbulDay(start) : null
}

// A person's tasks of the period, in two modes (E3 bilet 04):
// - bildirim (Onaylar, `benzer`): from the earlier of the period start and 30 days before the notice, to today; the
//   tasks like the notice first;
// - kişi (the person record): from the period start with no end (future assignments too), every task when there is no
//   period start. A reader who may not see the person (an Ar.Gör asking for someone else, another department) gets 404.
// Both say how many are approved without Yurtdışı Telafisi, the Görevlendirme sırası's own count (readPeriodTasks).
async function listPeriodTasks(actor: SessionUser, query: TaskListQuery) {
  const notice = query.benzer ? await readNotice(actor, query) : null
  const person = notice ? null : await readPerson(actor, query)
  const department = (notice?.assistant.department ?? person?.department ?? query.department ?? actor.department) as SessionUser['department']
  const assistantId = notice?.assistantId ?? person?.id ?? query.assistantId
  const scope = historyScope(actor, department, assistantId)
  const today = istanbulDay()
  const periodStart = await periodStartDay(department)
  const range = notice
    ? periodRange({ periodStart, noticeDay: istanbulDay(notice.date), today })
    : { from: periodStart, to: null }
  const dates = {
    ...(range.from ? { gte: new Date(`${range.from}T00:00:00.000Z`) } : {}),
    ...(range.to ? { lte: new Date(`${range.to}T23:59:59.999Z`) } : {}),
  }
  const [tasks, onayliSayi] = await Promise.all([
    db.task.findMany({
      where: {
        ...scope,
        ...(query.categoryId ? { categoryId: query.categoryId } : {}),
        ...(query.status ? { status: { in: query.status } } : {}),
        ...(query.search ? { description: { contains: query.search, mode: 'insensitive' } } : {}),
        ...(range.from || range.to ? { date: dates } : {}),
      },
      select: listTaskSelect,
    }),
    db.task.count({
      where: {
        ...scope,
        status: 'approved',
        source: { not: ABSENCE_SOURCE },
        ...(periodStart ? { date: { gte: new Date(`${periodStart}T00:00:00.000Z`) } } : {}),
      },
    }),
  ])
  const { page, pageSize } = query
  const { items, total } = arrangePeriodTasks({ notice, tasks, page, pageSize })
  return {
    items: items.map((item) => ({ ...item, ...splitTaskNotes(item.notes) })),
    page,
    pageSize,
    total,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
    kip: notice ? 'bildirim' as const : 'kisi' as const,
    donemAcik: periodStart !== null,
    aralik: range,
    onayliSayi,
  }
}

// The person of a kişi-mode list: a manager reads their department (the Dekan both, by the person's own department);
// an Ar.Gör only themselves. Anything else is 404, so whether the person exists does not leak.
async function readPerson(actor: SessionUser, query: TaskListQuery) {
  const id = query.assistantId ?? actor.id
  if (!isManager(actor) && id !== actor.id) throw new TaskServiceError('NOT_FOUND', 'Kişi bulunamadı')
  const person = await db.researchAssistant.findUnique({ where: { id }, select: { id: true, department: true } })
  if (!person || (actor.role !== 'dekan' && person.department !== actor.department)) throw new TaskServiceError('NOT_FOUND', 'Kişi bulunamadı')
  return person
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
