import { NextResponse } from 'next/server'
import { z } from 'zod'
import { requireSession, UnauthenticatedError } from '@/lib/auth/session'
import { AuthorizationError } from '@/lib/authorization/errors'
import { requireRole } from '@/lib/authorization/roles'
import { examIdInNotes } from '@/features/calendar/server/exam-task'
import { buildFixPlan, FIX_PLAN_SINCE } from '@/features/reports/fix-plan'
import { isFixPlanOwner, loadExamSupervisionSnapshot } from '@/features/reports/server/load-report'
import { correctTaskPoints, deleteTask } from '@/features/tasks/server/task-service'
import { TaskServiceError } from '@/features/tasks/server/errors'

const bodySchema = z.object({ rows: z.array(z.object({
  taskId: z.string().min(1),
  impactToken: z.string().regex(/^[A-Za-z0-9_-]{43}$/),
})).min(1).max(300) })

// Use the current plan for all write values. A row must still have the effect its requester approved.
export async function POST(request: Request) {
  try {
    const user = await requireSession()
    requireRole(user, ['admin', 'dekan', 'baskan'])
    if (!(await isFixPlanOwner(user.id))) {
      return NextResponse.json({ error: 'NOT_FOUND' }, { status: 404 })
    }
    const parsed = bodySchema.safeParse(await request.json().catch(() => null))
    if (!parsed.success) {
      return NextResponse.json({ error: 'BAD_REQUEST', message: 'Listeyi yenileyip düzeltilecek kayıtları yeniden onaylayın' }, { status: 400 })
    }

    const { report, taskVersions, examVersions } = await loadExamSupervisionSnapshot(user.department)
    const plan = buildFixPlan(report, FIX_PLAN_SINCE)
    const actions = new Map(plan.actions.map((action) => [action.taskId, action]))
    const selected = new Map(parsed.data.rows.map((row) => [row.taskId, row.impactToken]))
    const applied: string[] = []
    const skipped: { taskId: string; reason: string }[] = []

    for (const [taskId, impactToken] of selected) {
      const action = actions.get(taskId)
      const expectedTask = taskVersions.get(taskId)
      if (!action || !expectedTask) {
        skipped.push({ taskId, reason: 'Artık listede yok' })
        continue
      }
      if (action.impactToken !== impactToken) {
        skipped.push({ taskId, reason: 'Düzeltmenin etkisi değişmiş, yeniden onaylayın' })
        continue
      }
      try {
        if (action.fix.type === 'delete') {
          const keptTask = taskVersions.get(action.fix.keptTaskId)
          if (!keptTask) throw new TaskServiceError('CONFLICT', 'Kalacak görev artık bulunamıyor')
          const examIds = new Set([examIdInNotes(expectedTask.notes), examIdInNotes(keptTask.notes)])
          const exams = [...examIds].flatMap((id) => id && examVersions.has(id) ? [examVersions.get(id)!] : [])
          await deleteTask({ taskId, requester: user, reportDuplicate: { task: expectedTask, keptTask, exams } })
        } else {
          const examId = examIdInNotes(expectedTask.notes)
          const expectedExam = examId ? examVersions.get(examId) : undefined
          if (!expectedExam) throw new TaskServiceError('CONFLICT', 'Sınav bu arada değişmiş; liste yenilenmeli')
          await correctTaskPoints({ taskId, requester: user, expectedTask, expectedExam, ...action.fix })
        }
        applied.push(taskId)
      } catch (error) {
        if (!(error instanceof TaskServiceError)) throw error
        skipped.push({ taskId, reason: error.message })
      }
    }

    return NextResponse.json({
      applied,
      skipped,
      message: `${applied.length} kayıt düzeltildi${skipped.length ? `, ${skipped.length} kayıt atlandı` : ''}.`,
    })
  } catch (error) {
    if (error instanceof UnauthenticatedError) {
      return NextResponse.json({ error: 'UNAUTHENTICATED' }, { status: 401 })
    }
    if (error instanceof AuthorizationError) {
      return NextResponse.json({ error: 'NOT_FOUND' }, { status: 404 })
    }
    console.error('Error applying fix plan:', error)
    return NextResponse.json({ error: 'Düzeltmeler uygulanamadı' }, { status: 500 })
  }
}
