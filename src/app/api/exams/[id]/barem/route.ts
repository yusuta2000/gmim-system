import { NextResponse } from 'next/server'
import { z } from 'zod'
import { db } from '@/lib/db'
import { requireSession, UnauthenticatedError } from '@/lib/auth/session'
import { AuthorizationError } from '@/lib/authorization/errors'
import { requireRole } from '@/lib/authorization/roles'
import { applyExamBarem } from '@/features/calendar/server/exam-duties'
import { applyExamBaremSchema } from '@/features/calendar/schemas'
import { TaskServiceError, taskErrorStatus } from '@/features/tasks/server/errors'

// Applies a barem to the exam's supervision duties after an edit changed the suggestion (spec 3.2). The client sends no
// task list: the server finds the duties under the exam lock, so a repeated call changes nothing.
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireSession()
    requireRole(user, ['admin', 'dekan', 'baskan'])
    const { id } = await params
    const approval = applyExamBaremSchema.parse(await request.json())

    const result = await db.$transaction(
      (tx) => applyExamBarem(tx, { examId: id, user, ...approval }),
      { timeout: 20_000 },
    )
    if (result.barem) return NextResponse.json({
      error: 'BAREM_OFFER_CHANGED',
      message: 'Baremden etkilenecek görevler veya puanlar değişti. Güncel etkiyi onaylayın.',
      barem: result.barem,
    }, { status: 409 })
    const { applied, skipped } = result
    return NextResponse.json({
      applied,
      skipped,
      message: `${applied.length} gözetmenlik görevine yeni barem uygulandı${skipped.length ? `, ${skipped.length} görev atlandı` : ''}.`,
    })
  } catch (error) {
    if (error instanceof UnauthenticatedError) return NextResponse.json({ error: 'UNAUTHENTICATED' }, { status: 401 })
    if (error instanceof AuthorizationError) return NextResponse.json({ error: error.code }, { status: 403 })
    if (error instanceof TaskServiceError) return NextResponse.json({ error: error.code, message: error.message }, { status: taskErrorStatus(error) })
    if (error instanceof z.ZodError || error instanceof SyntaxError) return NextResponse.json({ error: 'BAD_REQUEST', message: 'Barem seçin' }, { status: 400 })
    console.error('Error applying exam barem', error)
    return NextResponse.json({ error: 'Barem uygulanamadı' }, { status: 500 })
  }
}
