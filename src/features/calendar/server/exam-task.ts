import type { Task } from '@prisma/client'

export const EXAM_TASK_SOURCE = 'auto_assigned'

export function examMarker(examId: string) {
  return `[SINAV] ${examId}`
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
