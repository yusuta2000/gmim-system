import type { Prisma } from '@prisma/client'
import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireSession, UnauthenticatedError } from '@/lib/auth/session'
import type { SessionUser } from '@/lib/auth/session-repository'
import { assertDepartmentAccess } from '@/lib/authorization/department'
import { AuthorizationError } from '@/lib/authorization/errors'
import { isManager } from '@/lib/authorization/roles'
import { examMarker, linkedExamId } from '@/features/calendar/server/supervision'
import { splitTaskNotes } from '@/features/tasks/task-notes'

// One task record. An Ar.Gör sees only their own task; any other id is 404 so existence does not leak (ADR-0002).
const taskRecordSelect = {
  id: true,
  description: true,
  status: true,
  points: true,
  date: true,
  hoursWorked: true,
  createdAt: true,
  notes: true,
  assignedBy: true,
  source: true,
  assistantId: true,
  category: { select: { name: true } },
  assistant: { select: { id: true, name: true, department: true } },
} satisfies Prisma.TaskSelect

const examSelect = { id: true, courseCode: true, courseName: true, date: true, timeSlot: true, classroom: true } satisfies Prisma.ExamSelect

const notFound = () => NextResponse.json({ error: 'NOT_FOUND' }, { status: 404 })

// The exam link lives in `notes`, which people can write on their own tasks. Only a task written by
// addSupervisor (source 'auto_assigned', created with the ExamSupervisor row) is a real supervision duty.
const SUPERVISION_SOURCE = 'auto_assigned'

// Old exam notifications carry the exam id; it resolves to the reader's own supervision task for that exam.
function findOwnSupervisionTask(user: SessionUser, examId: string) {
  const marker = examMarker(examId)
  return db.task.findFirst({
    where: { assistantId: user.id, source: SUPERVISION_SOURCE, OR: [{ notes: { equals: marker } }, { notes: { startsWith: `${marker}\n` } }] },
    orderBy: { createdAt: 'desc' },
    select: taskRecordSelect,
  })
}

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireSession()
    const { id } = await params
    const task = (await db.task.findUnique({ where: { id }, select: taskRecordSelect })) ?? (await findOwnSupervisionTask(user, id))
    if (!task) return notFound()
    if (!isManager(user) && task.assistantId !== user.id) return notFound()
    if (isManager(user)) assertDepartmentAccess(user, task.assistant.department as SessionUser['department'])

    const examId = task.source === SUPERVISION_SOURCE ? linkedExamId(task.notes) : null
    const [exam, assigner] = await Promise.all([
      examId ? db.exam.findUnique({ where: { id: examId }, select: examSelect }) : null,
      task.assignedBy ? db.researchAssistant.findUnique({ where: { id: task.assignedBy }, select: { id: true, name: true } }) : null,
    ])
    const { notes, rejectionReason } = splitTaskNotes(task.notes)

    return NextResponse.json({
      id: task.id,
      description: task.description,
      status: task.status,
      points: task.points,
      date: task.date,
      hoursWorked: task.hoursWorked,
      createdAt: task.createdAt,
      source: task.source,
      notes,
      rejectionReason,
      category: task.category,
      assignedBy: assigner ? { id: assigner.id, name: assigner.name } : null,
      assistant: { id: task.assistant.id, name: task.assistant.name },
      exam: exam ?? null,
    })
  } catch (error) {
    if (error instanceof UnauthenticatedError) return NextResponse.json({ error: 'UNAUTHENTICATED' }, { status: 401 })
    if (error instanceof AuthorizationError) return NextResponse.json({ error: error.code }, { status: 403 })
    console.error('Error fetching task record', error)
    return NextResponse.json({ error: 'SERVER_ERROR' }, { status: 500 })
  }
}
