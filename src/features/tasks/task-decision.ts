import { apiFetch } from '@/lib/api-client'
import { formatPoints } from '@/lib/format'
import { playApproveHorn } from '@/features/fun-mode/fun-mode'

export type TaskAnswer = { action: 'accept' | 'reject'; rejectionReason?: string }
type TaskReview = { action: 'approve' | 'reject'; rejectionReason?: string }
type TaskReviewInput = TaskReview & (
  | { taskId: string; points?: number }
  | { taskIds: string[]; points?: Record<string, number> }
)

type DecidedTask = { id: string; points: number }
type TaskDecisionResponse = { task?: DecidedTask; tasks?: DecidedTask[]; count?: number }

async function sendTaskDecision(url: string, input: unknown) {
  const response = await apiFetch<TaskDecisionResponse>(url, { method: 'PUT', json: input })
  const tasks = response.tasks ?? (response.task ? [response.task] : [])
  return { tasks, count: response.count ?? tasks.length }
}

export function answerTask(input: TaskAnswer & { taskId: string }) {
  return sendTaskDecision('/api/respond-task', input)
}

// Every approval (Onaylar, the record, the inbox) passes here: the Eğlence modu horn sounds once the server wrote it.
export async function reviewTaskDecision(input: TaskReviewInput) {
  const result = await sendTaskDecision('/api/approve-task', input)
  if (input.action === 'approve') playApproveHorn()
  return result
}

export function taskDecisionNotice(action: TaskAnswer['action'] | TaskReview['action'], result: { tasks: DecidedTask[] }, taskId: string, rejectionMessage: string) {
  if (action === 'reject') return rejectionMessage
  const points = result.tasks.find((task) => task.id === taskId)?.points
  const confirmed = action === 'accept' ? 'Kabul edildi' : 'Onaylandı'
  return points === undefined ? `${confirmed}.` : `${confirmed}, ${formatPoints(points)} eklendi.`
}
