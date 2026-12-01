import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireSession, UnauthenticatedError } from '@/lib/auth/session'
import type { SessionUser } from '@/lib/auth/session-repository'
import { assertDepartmentAccess } from '@/lib/authorization/department'
import { AuthorizationError } from '@/lib/authorization/errors'
import { isManager } from '@/lib/authorization/roles'
import { loadExamViews } from '@/features/calendar/server/exam-view'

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
