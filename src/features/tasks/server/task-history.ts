import type { Prisma } from '@prisma/client'
import type { SessionUser } from '@/lib/auth/session-repository'
import { assertDepartmentAccess } from '@/lib/authorization/department'
import { isManager } from '@/lib/authorization/roles'
import { db } from '@/lib/db'
import type { TaskListQuery } from '@/features/tasks/schemas'
import { splitTaskNotes } from '@/features/tasks/task-notes'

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

export async function listTaskHistory(actor: SessionUser, query: TaskListQuery) {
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
