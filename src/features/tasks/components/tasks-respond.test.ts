import { describe, expect, it } from 'vitest'
import { awaitsOwnAnswer, type TaskRecordDto } from '@/features/tasks/components/task-record'

// Who may answer a task. Since D3 the answer lives on the task record (the list rows only open it); the rule is the same.
const task = (assistantId: string, status: TaskRecordDto['status']) => ({ assistant: { id: assistantId, name: 'Can Öztürk' }, status }) as TaskRecordDto

describe('task respond contract', () => {
  it('lets the assignee answer a task that waits for them', () => {
    expect(awaitsOwnAnswer(task('user-1', 'assigned'), 'user-1')).toBe(true)
  })

  it('lets a manager answer a task assigned to themselves', () => {
    expect(awaitsOwnAnswer(task('admin-1', 'assigned'), 'admin-1')).toBe(true)
  })

  it('does not let a manager answer for someone else', () => {
    expect(awaitsOwnAnswer(task('u-ayse', 'assigned'), 'admin-1')).toBe(false)
  })

  it('offers no answer for a task that is already decided', () => {
    for (const status of ['approved', 'rejected', 'pending'] as const) expect(awaitsOwnAnswer(task('user-1', status), 'user-1')).toBe(false)
  })
})
