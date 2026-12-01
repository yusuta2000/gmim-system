import { createElement } from 'react'
import { describe, expect, it } from 'vitest'
import { TasksScreen } from '@/features/tasks/components/tasks-screen'
import { GEM_TASK, MINUTES_TASK, OTHER_TASK, taskPage } from '@/test/fixtures'
import { buttons, labelOf, mockApi, renderScreen } from '@/test/screen'

const answers = () => buttons().filter((b) => ['Kabul', 'Reddet'].includes(labelOf(b))).map(labelOf)
const show = (items: ReturnType<typeof taskPage>, role: 'user' | 'admin') => {
  mockApi({ 'GET /api/tasks': items, 'GET /api/categories': [], 'GET /api/assistants': [] })
  return renderScreen(createElement(TasksScreen), { role, path: '/tasks' })
}

describe('task respond contract', () => {
  it('lets the assignee answer a task that waits for them', async () => {
    await show(taskPage([GEM_TASK]), 'user')
    expect(answers()).toEqual(['Kabul', 'Reddet'])
  })

  it('lets a manager answer a task assigned to themselves', async () => {
    await show(taskPage([{ ...GEM_TASK, assistantId: 'admin-1' }]), 'admin')
    expect(answers()).toEqual(['Kabul', 'Reddet'])
  })

  it('does not let a manager answer for someone else', async () => {
    await show(taskPage([OTHER_TASK, { ...GEM_TASK, assistantId: 'u-ayse' }]), 'admin')
    expect(answers()).toEqual([])
  })

  it('offers no answer for a task that is already decided', async () => {
    await show(taskPage([MINUTES_TASK, { ...GEM_TASK, status: 'rejected' }]), 'user')
    expect(answers()).toEqual([])
  })
})
