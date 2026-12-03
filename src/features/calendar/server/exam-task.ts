import type { Prisma, Task } from '@prisma/client'

export const EXAM_TASK_SOURCE = 'auto_assigned'

export function examMarker(examId: string) {
  return `[SINAV] ${examId}`
}

// Rejections and corrections append lines. Keep older notes with spaces or Windows line endings readable.
export function linkedExamTasksWhere(examIds: string[]): Prisma.TaskWhereInput {
  const markers = examIds.map(examMarker)
  return {
    source: EXAM_TASK_SOURCE,
    OR: [
      { notes: { in: markers } },
      ...markers.flatMap((marker) => ['\n', '\r', ' ', '\t'].map((separator) => ({ notes: { startsWith: marker + separator } }))),
    ],
  }
}

export function examIdInNotes(notes: string | null) {
  return notes?.match(/\[SINAV\] (\S+)/)?.[1] ?? null
}

// Only tasks written by exam supervision can use the marker as a link. Regular task notes are free text.
export function linkedExamId(task: Pick<Task, 'source' | 'notes'>) {
  return task.source === EXAM_TASK_SOURCE ? examIdInNotes(task.notes) : null
}

// A supervisor with no linked task has an older assignment and counts as accepted.
export function supervisionStatus(tasks: Pick<Task, 'assistantId' | 'status' | 'source' | 'notes'>[], examId: string, assistantId: string): 'pending' | 'accepted' {
  return tasks.some((task) => task.assistantId === assistantId && task.status === 'assigned' && linkedExamId(task) === examId)
    ? 'pending' : 'accepted'
}
