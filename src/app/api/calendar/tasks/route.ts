import { NextResponse } from 'next/server'
import { z } from 'zod'
import { db } from '@/lib/db'
import { requireSession, UnauthenticatedError } from '@/lib/auth/session'
import type { SessionUser } from '@/lib/auth/session-repository'
import { assertDepartmentAccess } from '@/lib/authorization/department'
import { AuthorizationError } from '@/lib/authorization/errors'
import { isManager } from '@/lib/authorization/roles'
import { linkedExamId } from '@/features/calendar/server/supervision'

const DAY = z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
const query = z.object({
  department: z.enum(['GMIM', 'DUIM']).optional(),
  from: DAY,
  to: DAY,
  assistantId: z.string().trim().min(1).max(100).optional(),
}).refine((value) => value.from <= value.to)

// Tasks on the calendar (spec 2026-12-03 §1): the days between `from` and `to`, without rejected tasks and without exam
// duties (their exam is already on the calendar). An Ar.Gör gets only their own (ADR-0002 madde 4), whatever
// `assistantId` asks for; a manager gets the department's, or one person's (the person calendar, madde 1b).
export async function GET(request: Request) {
  try {
    const user = await requireSession()
    const parsed = query.safeParse(Object.fromEntries(new URL(request.url).searchParams))
    if (!parsed.success) return NextResponse.json({ error: 'BAD_REQUEST' }, { status: 400 })
    const { from, to, assistantId } = parsed.data
    const department = (parsed.data.department ?? user.department) as SessionUser['department']
    assertDepartmentAccess(user, department)
    const manager = isManager(user)

    const tasks = await db.task.findMany({
      where: {
        ...(manager ? { assistant: { department }, ...(assistantId ? { assistantId } : {}) } : { assistantId: user.id }),
        status: { not: 'rejected' },
        date: { gte: new Date(`${from}T00:00:00.000Z`), lte: new Date(`${to}T23:59:59.999Z`) },
      },
      orderBy: [{ date: 'asc' }, { id: 'asc' }],
      select: {
        id: true, date: true, description: true, status: true, points: true, source: true, notes: true,
        assistant: { select: { id: true, name: true } },
        category: { select: { id: true, name: true } },
      },
    })
    return NextResponse.json(tasks.filter((task) => !linkedExamId(task.notes)).map(({ notes: _notes, ...task }) => task))
  } catch (error) {
    if (error instanceof UnauthenticatedError) return NextResponse.json({ error: 'UNAUTHENTICATED' }, { status: 401 })
    if (error instanceof AuthorizationError) return NextResponse.json({ error: error.code }, { status: 403 })
    console.error('Error fetching calendar tasks:', error)
    return NextResponse.json({ error: 'Görevler alınamadı' }, { status: 500 })
  }
}
