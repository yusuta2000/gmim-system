import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireSession, UnauthenticatedError } from '@/lib/auth/session'
import type { SessionUser } from '@/lib/auth/session-repository'
import { AuthorizationError } from '@/lib/authorization/errors'
import { isManager } from '@/lib/authorization/roles'
import { fairShareOf, rankPeople } from '@/features/points/rank'
import { readPeriodTasks } from '@/features/points/server/period-tasks'
import { buildDetails } from '@/features/points/server/point-details'
import { linkedExamTasksWhere, supervisionStatus } from '@/features/calendar/server/exam-task'
import type { PersonSummary } from '@/features/points/types'
import { recentTaskHistory } from '@/features/tasks/server/task-history'

type Department = SessionUser['department']

const notFound = () => NextResponse.json({ error: 'NOT_FOUND' }, { status: 404 })

// People who are ranked and get tasks (the points table): Ar.Gör and Temsilci.
const RANKED_ROLES = ['admin', 'user']

// One person for the Peek and the preview card (spec C6, ADR-0002). What each reader gets:
// - an Ar.Gör about a colleague: name, total, rank and the Görevlendirme sırası's fairness facts (deviation from the
//   equal share, this period's task count, last task date; ADR-0023 madde 1, E3), the same values as the points table;
//   about a Bölüm Başkanı or the Dekan only the name; a passive colleague, someone in another department or an unknown
//   id is 404;
// - an Ar.Gör about themselves: plus their own breakdown;
// - a manager (in their department; the Dekan in both): plus role, contact, breakdown, last five tasks, upcoming
//   supervisions and permanent duties. Outside their department 403.
// A Bölüm Başkanı and the Dekan are not in the order, so their record has no fairness facts (their role says why).
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireSession()
    const { id } = await params
    const person = await db.researchAssistant.findUnique({
      where: { id },
      select: { id: true, name: true, role: true, department: true, isActive: true, totalPoints: true, email: true, phone: true },
    })
    if (!person) return notFound()
    const department = person.department as Department
    const manager = isManager(user)
    const self = person.id === user.id
    const ranked = RANKED_ROLES.includes(person.role)

    // One rule for every reader: the Dekan works in both departments (and the Dekan reads both); anyone else is read
    // only from their own department. Outside it a manager gets 403, an Ar.Gör 404 (existence does not leak).
    const inDepartment = person.role === 'dekan' || user.role === 'dekan' || department === user.department
    if (!inDepartment) return manager ? NextResponse.json({ error: 'FORBIDDEN' }, { status: 403 }) : notFound()
    if (!manager && !self) {
      if (!person.isActive) return notFound()
      if (!ranked) return NextResponse.json({ id: person.id, name: person.name } satisfies PersonSummary)
    }

    const rankedPeople = await db.researchAssistant.findMany({
      where: { department, role: { in: RANKED_ROLES } },
      select: { id: true, totalPoints: true, order: true, isActive: true },
    })
    const ranks = rankPeople(rankedPeople)
    const summary: PersonSummary = {
      id: person.id,
      name: person.name,
      totalPoints: person.totalPoints,
      rank: ranks.find((entry) => entry.id === person.id)?.rank ?? null,
      total: ranks.length,
    }
    // The same equal share and period count as the points table (one source, no second sum).
    const deviation = fairShareOf(rankedPeople)?.deviations.get(person.id)
    if (deviation !== undefined) {
      const period = (await readPeriodTasks(department, [person.id])).byPerson.get(person.id)
      Object.assign(summary, { deviation, periodTaskCount: period?.count ?? 0, lastTaskDate: period?.last ?? null })
    }
    if (!manager && !self) return NextResponse.json(summary)

    const details = await buildDetails(department, person.id)
    summary.breakdown = details.get(person.id)?.categories ?? []
    if (!manager) return NextResponse.json(summary)

    const [recentTasks, upcomingSupervisions, permanentDuties] = await Promise.all([
      department === user.department || user.role === 'dekan' ? recentTaskHistory(user, department, person.id) : [],
      upcomingSupervisionsOf(person.id),
      db.permanentDuty.findMany({ where: { assistantId: person.id }, orderBy: { order: 'asc' }, select: { id: true, name: true, description: true } }),
    ])
    return NextResponse.json({
      ...summary,
      department,
      role: person.role as PersonSummary['role'],
      isActive: person.isActive,
      contact: { email: person.email, phone: person.phone },
      recentTasks,
      upcomingSupervisions,
      permanentDuties,
    } satisfies PersonSummary)
  } catch (error) {
    if (error instanceof UnauthenticatedError) return NextResponse.json({ error: 'UNAUTHENTICATED' }, { status: 401 })
    if (error instanceof AuthorizationError) return NextResponse.json({ error: error.code }, { status: 403 })
    console.error('Error fetching person summary', error)
    return NextResponse.json({ error: 'SERVER_ERROR' }, { status: 500 })
  }
}

// Exams from today on where the person is a supervisor, with whether they accepted (as the calendar shows a manager).
async function upcomingSupervisionsOf(assistantId: string) {
  const today = new Date()
  today.setUTCHours(0, 0, 0, 0)
  const exams = await db.exam.findMany({
    where: { date: { gte: today }, supervisors: { some: { assistantId } } },
    orderBy: { date: 'asc' },
    take: 5,
    select: { id: true, courseCode: true, courseName: true, date: true, timeSlot: true },
  })
  if (!exams.length) return []
  const waiting = await db.task.findMany({
    where: { ...linkedExamTasksWhere(exams.map((exam) => exam.id)), assistantId, status: 'assigned' },
    select: { assistantId: true, status: true, source: true, notes: true },
  })
  return exams.map((exam) => ({ ...exam, status: supervisionStatus(waiting, exam.id, assistantId) }))
}
