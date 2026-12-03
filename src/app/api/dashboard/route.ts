import type { Prisma } from '@prisma/client'
import { NextResponse } from 'next/server'
import { z } from 'zod'
import { db } from '@/lib/db'
import { requireSession, UnauthenticatedError } from '@/lib/auth/session'
import type { PortalSessionUser, SessionUser } from '@/lib/auth/session-repository'
import { assertDepartmentAccess } from '@/lib/authorization/department'
import { AuthorizationError } from '@/lib/authorization/errors'
import { isManager } from '@/lib/authorization/roles'
import type { AssistantFocus, DashboardData, InboxUpdate, ManagerFocus } from '@/features/dashboard/types'
import { linkedExamId } from '@/features/calendar/server/supervision'
import { rankPeople } from '@/features/points/rank'
import { reviewerSetsPoints } from '@/features/tasks/task-review'
import { taskOrigin, type Status } from '@/lib/format'

// The inbox (spec D1): what waits for the reader first, then the latest finished updates. An Ar.Gör reads only their
// own tasks; exam gaps, approvals and the ranking strip are manager data (ADR-0002).
const querySchema = z.object({ department: z.enum(['GMIM', 'DUIM']).optional() })

const RECENT_SHOWN = 5
const RANKING_SHOWN = 5
// Waiting tasks live in the focus card and its "more" link; the updates list only what has finished.
const FINISHED: Status[] = ['approved', 'rejected', 'completed']
// Only addSupervisor writes a real supervision task; a marker in a hand-written note links nothing (A2a).
const SUPERVISION_SOURCE = 'auto_assigned'

const updateSelect = {
  id: true,
  description: true,
  status: true,
  source: true,
  points: true,
  updatedAt: true,
  assistant: { select: { name: true } },
} satisfies Prisma.TaskSelect

type UpdateRow = Prisma.TaskGetPayload<{ select: typeof updateSelect }>

const recentQuery = (where: Prisma.TaskWhereInput) => ({
  where: { ...where, status: { in: FINISHED } },
  orderBy: [{ updatedAt: 'desc' }, { id: 'desc' }],
  take: RECENT_SHOWN,
  select: updateSelect,
}) satisfies Prisma.TaskFindManyArgs

function serializeUpdates(rows: UpdateRow[]): InboxUpdate[] {
  return rows.map((row) => ({
    id: row.id,
    description: row.description,
    status: row.status as Status,
    origin: taskOrigin(row.source),
    points: row.points,
    updatedAt: row.updatedAt.toISOString(),
    assistantName: row.assistant.name,
  }))
}

// A day is stored as midnight UTC (format.ts), so today's exam is still ahead until the day ends.
function startOfToday() {
  const now = new Date()
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()))
}

export async function GET(request: Request) {
  try {
    const user = await requireSession()
    const parsed = querySchema.safeParse(Object.fromEntries(new URL(request.url).searchParams))
    if (!parsed.success) return NextResponse.json({ error: 'VALIDATION_ERROR' }, { status: 400 })

    const department = parsed.data.department || user.department
    assertDepartmentAccess(user, department)

    const data = isManager(user) ? await managerInbox(department) : await assistantInbox(user)
    return NextResponse.json(data)
  } catch (error) {
    if (error instanceof UnauthenticatedError) return NextResponse.json({ error: 'UNAUTHENTICATED' }, { status: 401 })
    if (error instanceof AuthorizationError) return NextResponse.json({ error: error.code }, { status: 403 })
    console.error('Error fetching dashboard', error)
    return NextResponse.json({ error: 'SERVER_ERROR' }, { status: 500 })
  }
}

async function assistantInbox(user: PortalSessionUser): Promise<DashboardData> {
  const waiting = { assistantId: user.id, status: 'assigned' } satisfies Prisma.TaskWhereInput
  const [first, waitingCount, recent] = await Promise.all([
    db.task.findFirst({
      where: waiting,
      orderBy: [{ date: 'asc' }, { id: 'asc' }],
      select: { id: true, description: true, points: true, date: true, source: true, notes: true, category: { select: { name: true } } },
    }),
    db.task.count({ where: waiting }),
    db.task.findMany(recentQuery({ assistantId: user.id })),
  ])

  let focus: AssistantFocus | null = null
  if (first) {
    const examId = first.source === SUPERVISION_SOURCE ? linkedExamId(first.notes) : null
    const exam = examId ? await db.exam.findUnique({ where: { id: examId }, select: { timeSlot: true, classroom: true } }) : null
    focus = {
      id: first.id,
      description: first.description,
      points: first.points,
      category: first.category?.name ?? null,
      date: first.date.toISOString(),
      timeSlot: exam?.timeSlot ?? null,
      place: exam?.classroom ?? null,
    }
  }

  return { kind: 'assistant', focus, moreCount: Math.max(0, waitingCount - 1), recent: serializeUpdates(recent) }
}

async function managerInbox(department: SessionUser['department']): Promise<DashboardData> {
  const pending = { status: 'pending', assistant: { department } } satisfies Prisma.TaskWhereInput
  const [people, upcomingExams, oldestPending, pendingCount, recent] = await Promise.all([
    db.researchAssistant.findMany({
      where: { department, isActive: true, role: { in: ['admin', 'user'] } },
      select: { id: true, name: true, totalPoints: true, order: true, isActive: true },
    }),
    db.exam.findMany({
      where: { department, date: { gte: startOfToday() } },
      orderBy: [{ date: 'asc' }, { id: 'asc' }],
      select: { id: true, courseCode: true, courseName: true, date: true, timeSlot: true, classroom: true, requiredSupervisors: true, supervisors: { select: { assistantId: true } } },
    }),
    db.task.findFirst({
      where: pending,
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
      select: { id: true, description: true, points: true, date: true, category: { select: { name: true } }, assistant: { select: { id: true, name: true } } },
    }),
    db.task.count({ where: pending }),
    db.task.findMany(recentQuery({ assistant: { department } })),
  ])

  // An exam that misses a supervisor is the most urgent: it has a date and cannot wait like a report can.
  const gaps = upcomingExams.filter((exam) => exam.supervisors.length < exam.requiredSupervisors)
  let focus: ManagerFocus | null = null
  let moreCount = 0
  if (gaps.length > 0) {
    const exam = gaps[0]
    focus = {
      kind: 'exam',
      id: exam.id,
      courseCode: exam.courseCode,
      courseName: exam.courseName,
      date: exam.date.toISOString(),
      timeSlot: exam.timeSlot,
      place: exam.classroom,
      requiredSupervisors: exam.requiredSupervisors,
      supervisorCount: exam.supervisors.length,
    }
    moreCount = gaps.length - 1
  } else if (oldestPending) {
    focus = {
      kind: 'approval',
      id: oldestPending.id,
      description: oldestPending.description,
      points: oldestPending.points,
      category: oldestPending.category?.name ?? null,
      date: oldestPending.date.toISOString(),
      assistant: { id: oldestPending.assistant.id, name: oldestPending.assistant.name },
      reviewerSetsPoints: reviewerSetsPoints(oldestPending),
    }
    moreCount = pendingCount - 1
  }

  return {
    kind: 'manager',
    focus,
    moreCount,
    recent: serializeUpdates(recent),
    ranking: rankPeople(people).slice(0, RANKING_SHOWN).map(({ id, rank, person }) => ({ id, name: person.name, totalPoints: person.totalPoints, rank })),
  }
}
