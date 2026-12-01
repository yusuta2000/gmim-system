import { createElement } from 'react'
import { describe, expect, it } from 'vitest'
import { TasksScreen } from '@/features/tasks/components/tasks-screen'
import { MINUTES_TASK, taskPage } from '@/test/fixtures'
import { byLabel, mockApi, renderScreen } from '@/test/screen'

const show = (role: 'user' | 'admin') => {
  mockApi({ 'GET /api/tasks': taskPage([MINUTES_TASK]), 'GET /api/categories': [], 'GET /api/assistants': [] })
  return renderScreen(createElement(TasksScreen), { role, path: '/tasks' })
}

describe('task filter controls on a narrow screen', () => {
  it('names every filter so it can be found without seeing the layout', async () => {
    await show('admin')
    for (const label of ['Görevlerde ara', 'Duruma göre filtrele', 'Kişiye göre filtrele', 'Kategoriye göre filtrele', 'Başlangıç tarihine göre filtrele', 'Bitiş tarihine göre filtrele']) {
      expect(byLabel(label), label).toBeDefined()
    }
  })

  it('offers the four task states and an all option in the status filter', async () => {
    await show('user')
    const options = [...byLabel<HTMLSelectElement>('Duruma göre filtrele').options].map((o) => o.textContent)
    expect(options).toEqual(['Tüm durumlar', 'Onay bekliyor', 'Yanıt bekliyor', 'Onaylandı', 'Reddedildi'])
  })

  it('keeps the date range consistent: the start cannot pass the end', async () => {
    mockApi({ 'GET /api/tasks': taskPage([]), 'GET /api/categories': [], 'GET /api/assistants': [] })
    await renderScreen(createElement(TasksScreen), { path: '/tasks', search: 'dateFrom=2026-11-01&dateTo=2026-11-30' })
    expect(byLabel('Başlangıç tarihine göre filtrele').getAttribute('max')).toBe('2026-11-30')
    expect(byLabel('Bitiş tarihine göre filtrele').getAttribute('min')).toBe('2026-11-01')
  })
})
