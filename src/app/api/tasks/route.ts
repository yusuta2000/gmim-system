import { NextResponse } from 'next/server'
import { requireSession, UnauthenticatedError } from '@/lib/auth/session'
import { AuthorizationError } from '@/lib/authorization/errors'
import { createTaskSchema, taskListQuerySchema } from '@/features/tasks/schemas'
import { createTask } from '@/features/tasks/server/task-service'
import { TaskServiceError, taskErrorStatus } from '@/features/tasks/server/errors'
import { listTaskHistory } from '@/features/tasks/server/task-history'

export async function GET(request: Request) {
  try {
    const user = await requireSession()
    const { searchParams } = new URL(request.url)
    const parsed = taskListQuerySchema.safeParse(Object.fromEntries(searchParams))
    if (!parsed.success) {
      return NextResponse.json({ error: 'VALIDATION_ERROR', issues: parsed.error.flatten().fieldErrors }, { status: 400 })
    }

    return NextResponse.json(await listTaskHistory(user, parsed.data))
  } catch (error) {
    return taskRouteError(error, 'Error fetching tasks')
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireSession()
    const parsed = createTaskSchema.safeParse(await request.json())
    if (!parsed.success) {
      return NextResponse.json({ error: 'VALIDATION_ERROR', issues: parsed.error.flatten().fieldErrors }, { status: 400 })
    }

    const task = await createTask({ actor: user, data: parsed.data })
    return NextResponse.json(task, { status: 201 })
  } catch (error) {
    return taskRouteError(error, 'Error creating task')
  }
}

function taskRouteError(error: unknown, logMessage: string) {
  if (error instanceof UnauthenticatedError) {
    return NextResponse.json({ error: 'UNAUTHENTICATED' }, { status: 401 })
  }
  if (error instanceof AuthorizationError) {
    return NextResponse.json({ error: error.code }, { status: 403 })
  }
  if (error instanceof TaskServiceError) {
    return NextResponse.json({ error: error.code, message: error.message }, { status: taskErrorStatus(error) })
  }
  console.error(logMessage, error)
  return NextResponse.json({ error: 'SERVER_ERROR' }, { status: 500 })
}
