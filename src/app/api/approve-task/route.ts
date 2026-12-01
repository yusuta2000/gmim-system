import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireSession, UnauthenticatedError } from '@/lib/auth/session'
import type { SessionUser } from '@/lib/auth/session-repository'
import { assertDepartmentAccess } from '@/lib/authorization/department'
import { AuthorizationError } from '@/lib/authorization/errors'
import { requireRole } from '@/lib/authorization/roles'
import { reviewTasks } from '@/features/tasks/server/task-service'
import { TaskServiceError, taskErrorStatus } from '@/features/tasks/server/errors'

// One transaction per request; 25 keeps it well inside its time limit against the remote database (review D4).
const MAX_BATCH = 25
const validPoints = (value: unknown) => typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 1000
const badRequest = (message: string) => NextResponse.json({ error: 'VALIDATION_ERROR', message }, { status: 400 })

// One task (`taskId`, `points` a number) or several from Onaylar (`taskIds`, `points` by task id), decided together
// in one transaction (D4). A reject needs a reason of at most 500 characters.
export async function PUT(request: Request) {
  try {
    const user = await requireSession()
    requireRole(user, ['admin', 'dekan', 'baskan'])

    const body = await request.json()
    const { taskId, taskIds, action, points, rejectionReason } = body as { taskId?: unknown; taskIds?: unknown; action?: 'approve' | 'reject'; points?: unknown; rejectionReason?: unknown }
    const single = taskIds === undefined
    const ids = single ? (typeof taskId === 'string' && taskId ? [taskId] : []) : taskIds

    if (!Array.isArray(ids) || ids.length === 0 || !action) {
      return NextResponse.json({ error: 'Görev ve işlem bilgisi gerekli' }, { status: 400 })
    }
    if (ids.length > MAX_BATCH || ids.some((id) => typeof id !== 'string' || !id)) {
      return badRequest(`Bir seferde en fazla ${MAX_BATCH} görev işlenebilir`)
    }
    if (!['approve', 'reject'].includes(action)) {
      return NextResponse.json({ error: 'Geçersiz işlem' }, { status: 400 })
    }

    let pointsById: Record<string, number> | undefined
    if (points !== undefined) {
      if (single && validPoints(points)) pointsById = { [ids[0]]: points as number }
      else if (!single && points && typeof points === 'object' && !Array.isArray(points) && Object.values(points).every(validPoints)) pointsById = points as Record<string, number>
      else return badRequest('Puan 0 ile 1000 arasında tam sayı olmalı')
    }

    const reason = typeof rejectionReason === 'string' ? rejectionReason.trim() : ''
    if (action === 'reject' && !reason) return badRequest('Reddetmek için bir gerekçe yazın')
    if (reason.length > 500) return badRequest('Ret gerekçesi en fazla 500 karakter olabilir')

    const tasks = await reviewTasks({ taskIds: ids as string[], action, points: pointsById, rejectionReason: reason || undefined, reviewer: user })

    return NextResponse.json({
      message: action === 'approve' ? 'Görev onaylandı' : 'Görev reddedildi',
      count: tasks.length,
      ...(single ? { task: tasks[0] } : { tasks }),
    })
  } catch (error) {
    if (error instanceof UnauthenticatedError) {
      return NextResponse.json({ error: 'UNAUTHENTICATED' }, { status: 401 })
    }
    if (error instanceof AuthorizationError) {
      return NextResponse.json({ error: error.code }, { status: 403 })
    }
    if (error instanceof TaskServiceError) {
      return NextResponse.json({ error: error.code, message: error.message }, { status: taskErrorStatus(error) })
    }

    console.error('Error updating task:', error)
    return NextResponse.json({ error: 'Görev güncellenemedi' }, { status: 500 })
  }
}

export async function GET(request: Request) {
  try {
    const user = await requireSession()
    requireRole(user, ['admin', 'dekan', 'baskan'])

    const { searchParams } = new URL(request.url)
    const department = (searchParams.get('department') || user.department) as SessionUser['department']
    assertDepartmentAccess(user, department)
    const pendingTasks = await db.task.findMany({
      where: { status: 'pending', assistant: { department } },
      orderBy: { createdAt: 'desc' },
      include: { assistant: { select: { id: true, name: true } }, category: true },
    })
    return NextResponse.json(pendingTasks)
  } catch (error) {
    if (error instanceof UnauthenticatedError) {
      return NextResponse.json({ error: 'UNAUTHENTICATED' }, { status: 401 })
    }
    if (error instanceof AuthorizationError) {
      return NextResponse.json({ error: error.code }, { status: 403 })
    }

    console.error('Error fetching pending tasks:', error)
    return NextResponse.json({ error: 'Bekleyen görevler alınamadı' }, { status: 500 })
  }
}
