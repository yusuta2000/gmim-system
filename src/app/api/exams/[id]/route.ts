import { after, NextResponse } from 'next/server'
import { z } from 'zod'
import { db } from '@/lib/db'
import { requireSession, UnauthenticatedError } from '@/lib/auth/session'
import type { SessionUser } from '@/lib/auth/session-repository'
import { assertDepartmentAccess } from '@/lib/authorization/department'
import { AuthorizationError } from '@/lib/authorization/errors'
import { isManager, requireRole } from '@/lib/authorization/roles'
import { loadExamViews } from '@/features/calendar/server/exam-view'
import { editExam, sameDaySupervisors } from '@/features/calendar/server/exam-duties'
import { updateExamSchema } from '@/features/calendar/schemas'
import { TaskServiceError, taskErrorStatus } from '@/features/tasks/server/errors'

const notFound = () => NextResponse.json({ error: 'NOT_FOUND' }, { status: 404 })

// One exam, for the Peek. An Ar.Gör sees it only when they supervise it; any other id is 404 so existence does not
// leak (ADR-0002 madde 1, as GET /api/tasks/[id]). A manager outside their department gets 403.
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireSession()
    const { id } = await params
    const manager = isManager(user)
    const [exam] = await loadExamViewsFor(id, user, manager)
    if (!exam) return notFound()
    return NextResponse.json(exam)
  } catch (error) {
    if (error instanceof UnauthenticatedError) return NextResponse.json({ error: 'UNAUTHENTICATED' }, { status: 401 })
    if (error instanceof AuthorizationError) return NextResponse.json({ error: error.code }, { status: 403 })
    console.error('Error fetching exam record', error)
    return NextResponse.json({ error: 'SERVER_ERROR' }, { status: 500 })
  }
}

async function loadExamViewsFor(id: string, user: SessionUser, manager: boolean) {
  if (!manager) return loadExamViews({ id, supervisors: { some: { assistantId: user.id } } }, user)
  const exam = await db.exam.findUnique({ where: { id }, select: { department: true } })
  if (!exam) return []
  assertDepartmentAccess(user, exam.department as SessionUser['department'])
  return loadExamViews({ id }, user)
}

// Edits an exam in place (spec 3.1): its live supervision duties follow, their people are told about a new day, time or
// room, and a changed barem suggestion is returned for the manager to decide on (POST ./barem).
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireSession()
    requireRole(user, ['admin', 'dekan', 'baskan'])
    const { id } = await params
    const { expectedUpdatedAt, ...patch } = updateExamSchema.parse(await request.json())

    const edit = await db.$transaction((tx) => editExam(tx, { examId: id, user, patch, expectedUpdatedAt }))
    // E-mail goes out after the response is sent, one by one.
    after(async () => { for (const send of edit.mails) await send() })

    const [exam] = await loadExamViews({ id }, user)
    return NextResponse.json({ exam, notified: edit.notified, sameDay: await sameDaySupervisors(edit.sameDayCheck), barem: edit.barem })
  } catch (error) {
    if (error instanceof UnauthenticatedError) return NextResponse.json({ error: 'UNAUTHENTICATED' }, { status: 401 })
    if (error instanceof AuthorizationError) return NextResponse.json({ error: error.code }, { status: 403 })
    if (error instanceof TaskServiceError) return NextResponse.json({ error: error.code, message: error.message }, { status: taskErrorStatus(error) })
    if (error instanceof z.ZodError || error instanceof SyntaxError) return NextResponse.json({ error: 'BAD_REQUEST', message: 'Sınav bilgisi geçersiz' }, { status: 400 })
    console.error('Error updating exam', error)
    return NextResponse.json({ error: 'Sınav güncellenemedi' }, { status: 500 })
  }
}
