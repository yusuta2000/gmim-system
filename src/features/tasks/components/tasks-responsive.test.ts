import { createElement } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { TasksScreen } from '@/features/tasks/components/tasks-screen'
import { MINUTES_TASK, taskPage } from '@/test/fixtures'
import { byLabel, getByRole, mockApi, press, renderScreen } from '@/test/screen'

const desktop = () => vi.stubGlobal('matchMedia', (query: string) => ({ matches: query.includes('min-width: 1024px'), media: query, addEventListener: () => {}, removeEventListener: () => {} }))
const show = (role: 'user' | 'admin', search = '') => {
  mockApi({ 'GET /api/tasks': taskPage([MINUTES_TASK]), 'GET /api/categories': [], 'GET /api/people': [] })
  return renderScreen(createElement(TasksScreen), { role, path: '/tasks', search })
}
const FILTERS = ['Görevlerde ara', 'Duruma göre filtrele', 'Kişiye göre filtrele', 'Kategoriye göre filtrele', 'Başlangıç tarihine göre filtrele', 'Bitiş tarihine göre filtrele']

describe('task filter controls', () => {
  it('names every filter so it can be found without seeing the layout (desktop view row and its Filtrele surface)', async () => {
    desktop()
    await show('admin')
    expect(getByRole('group', { name: 'Durum' })).toBeDefined()
    expect(byLabel('Görevlerde ara')).toBeDefined()
    await press('Filtrele')
    for (const label of FILTERS.filter((label) => label !== 'Görevlerde ara' && label !== 'Duruma göre filtrele')) expect(byLabel(label), label).toBeDefined()
  })

  it('names the same filters in the phone sheet', async () => {
    await show('admin')
    await press('Filtrele')
    for (const label of FILTERS) expect(byLabel(label), label).toBeDefined()
  })

  it('offers the four task states and an all option in the status filter', async () => {
    await show('user')
    await press('Filtrele')
    const options = [...byLabel<HTMLSelectElement>('Duruma göre filtrele').options].map((o) => o.textContent)
    expect(options).toEqual(['Tüm durumlar', 'Onay bekliyor', 'Yanıt bekliyor', 'Onaylandı', 'Reddedildi'])
  })

  it('keeps the date range consistent: the start cannot pass the end', async () => {
    desktop()
    await show('user', 'dateFrom=2026-11-01&dateTo=2026-11-30')
    await press('Filtrele (2)')
    expect(byLabel('Başlangıç tarihine göre filtrele').getAttribute('max')).toBe('2026-11-30')
    expect(byLabel('Bitiş tarihine göre filtrele').getAttribute('min')).toBe('2026-11-01')
  })
})
