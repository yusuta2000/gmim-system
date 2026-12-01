import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireSession, UnauthenticatedError } from '@/lib/auth/session'
import type { SessionUser } from '@/lib/auth/session-repository'
import { AuthorizationError } from '@/lib/authorization/errors'
import { isManager } from '@/lib/authorization/roles'
import { rankPeople } from '@/features/points/rank'
import { buildDetails } from '@/features/points/server/point-details'
import { examMarker, linkedExamId } from '@/features/calendar/server/supervision'
import type { PersonSummary } from '@/features/points/types'

type Department = SessionUser['department']

const notFound = () => NextResponse.json({ error: 'NOT_FOUND' }, { status: 404 })

// People who are ranked and get tasks (the points table): Ar.Gör and Temsilci.
const RANKED_ROLES = ['admin', 'user']

// One person for the Peek and the preview card (spec C6, ADR-0002). What each reader gets:
// - an Ar.Gör about a colleague: name, total and rank, the same as the points table; about a Bölüm Başkanı or the
//   Dekan only the name; a passive colleague, someone in another department or an unknown id is 404;
// - an Ar.Gör about themselves: plus their own breakdown;
// - a manager (in their department; the Dekan in both): plus role, contact, breakdown, last five tasks, upcoming
//   supervisions. Outside their department 403.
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
    if (!manager && !self) return NextResponse.json(summary)

    const details = await buildDetails(department, person.id)
    summary.breakdown = details.get(person.id)?.categories ?? []
    if (!manager) return NextResponse.json(summary)

    const [recentTasks, upcomingSupervisions] = await Promise.all([recentTasksOf(person.id), upcomingSupervisionsOf(person.id)])
    return NextResponse.json({
      ...summary,
      role: person.role as PersonSummary['role'],
      isActive: person.isActive,
      contact: { email: person.email, phone: person.phone },
      recentTasks,
      upcomingSupervisions,
    } satisfies PersonSummary)
  } catch (error) {
    if (error instanceof UnauthenticatedError) return NextResponse.json({ error: 'UNAUTHENTICATED' }, { status: 401 })
    if (error instanceof AuthorizationError) return NextResponse.json({ error: error.code }, { status: 403 })
    console.error('Error fetching person summary', error)
    return NextResponse.json({ error: 'SERVER_ERROR' }, { status: 500 })
  }
}

function recentTasksOf(assistantId: string) {
  return db.task.findMany({
    where: { assistantId },
    orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
    take: 5,
    select: { id: true, description: true, status: true, date: true, points: true, source: true },
  })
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
    where: { assistantId, source: 'auto_assigned', status: 'assigned', OR: exams.map((exam) => ({ notes: { startsWith: examMarker(exam.id) } })) },
    select: { notes: true },
  })
  const pending = new Set(waiting.map((task) => linkedExamId(task.notes)))
  return exams.map((exam) => ({ ...exam, status: pending.has(exam.id) ? 'pending' as const : 'accepted' as const }))
}
