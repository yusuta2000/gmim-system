import type { Prisma } from '@prisma/client'
import { db } from '@/lib/db'
import type { SessionUser } from '@/lib/auth/session-repository'
import { isManager } from '@/lib/authorization/roles'
import { examMarker, linkedExamId } from '@/features/calendar/server/supervision'

const examSelect = {
  id: true,
  courseCode: true,
  courseName: true,
  instructor: true,
  date: true,
  day: true,
  timeSlot: true,
  classroom: true,
  requiredSupervisors: true,
  notes: true,
  department: true,
  // Managers send it back as `expectedUpdatedAt` when they edit the exam (spec 3.1).
  updatedAt: true,
  supervisors: {
    select: {
      id: true,
      assistantId: true,
      assistant: { select: { id: true, name: true, isActive: true } },
    },
  },
} satisfies Prisma.ExamSelect

// The exams matching `where`, as the calendar and the exam Peek show them to this reader. The caller's `where` decides
// which exams the reader may see (ADR-0002 madde 1); this decides what is on each: an Ar.Gör gets their own supervisor
// row and status, the other active supervisors by name only (madde 1a), nobody who declined and no barem; a manager
// gets everyone.
export async function loadExamViews(where: Prisma.ExamWhereInput, user: SessionUser, client: Pick<Prisma.TransactionClient, 'exam' | 'task'> = db) {
  const manager = isManager(user)
  const exams = await client.exam.findMany({ where, orderBy: { date: 'asc' }, select: examSelect })
  // Supervision tasks tell whether each supervisor accepted; duties from before acceptance existed count as accepted.
  const tasks = exams.length ? await client.task.findMany({
    where: { source: 'auto_assigned', OR: exams.map((exam) => ({ notes: { startsWith: examMarker(exam.id) } })) },
    select: { assistantId: true, status: true, notes: true, categoryId: true, assistant: { select: { id: true, name: true } } },
  }) : []
  return exams.map((exam) => {
    const examTasks = tasks.filter((task) => linkedExamId(task.notes) === exam.id)
    const supervisorIds = exam.supervisors.map((supervisor) => supervisor.assistantId)
    const supervisors = exam.supervisors.map((supervisor) => ({
      ...supervisor,
      assistant: supervisor.assistant && { id: supervisor.assistant.id, name: supervisor.assistant.name },
      status: examTasks.some((task) => task.assistantId === supervisor.assistantId && task.status === 'assigned') ? 'pending' : 'accepted',
    }))
    if (!manager) {
      const { department: _department, updatedAt: _updatedAt, ...own } = exam
      const coSupervisors = exam.supervisors
        .filter((supervisor) => supervisor.assistantId !== user.id && supervisor.assistant?.isActive)
        .map((supervisor) => ({ id: supervisor.assistant.id, name: supervisor.assistant.name }))
      return { ...own, supervisors: supervisors.filter((supervisor) => supervisor.assistantId === user.id), coSupervisors, declined: [], categoryId: null }
    }
    return {
      ...exam,
      supervisors,
      declined: examTasks
        .filter((task) => task.status === 'rejected' && !supervisorIds.includes(task.assistantId))
        .map((task) => task.assistant),
      // Barem already used for this exam's supervisors, so the next assignment defaults to the same one.
      categoryId: examTasks.find((task) => task.status !== 'rejected' && task.categoryId)?.categoryId ?? null,
    }
  })
}
