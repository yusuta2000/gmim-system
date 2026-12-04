import { describe, expect, it, vi } from 'vitest'
import { PeekHost } from '@/components/entity/peek-host'
import { PersonnelRecordPage } from '@/features/people/components/personnel-record-page'
import { getByRole, mockApi, nav, pageText, press, renderScreen, sent } from '@/test/screen'

const person = { id: 'can', name: 'Can Öztürk', totalPoints: 365, rank: 4, total: 10, role: 'user', breakdown: [],
  recentTasks: [{ id: 't1', description: 'Gemi Dizel Motorları gözetmenliği', date: '2026-12-10', status: 'approved', points: 5, source: 'external' }] }
const task = { ...person.recentTasks[0], assistant: { id: 'can', name: person.name } }

function show(fine: boolean, assistant = task.assistant) {
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: fine && query.includes('min-width: 1024px'), media: query, addEventListener: () => {}, removeEventListener: () => {} }))
  mockApi({ 'GET /api/people/can/summary': person, 'GET /api/tasks/t1': { ...task, assistant } })
  return renderScreen(<PeekHost><main><PersonnelRecordPage id="can" /></main></PeekHost>, {
    role: 'dekan', department: 'DUIM', path: '/people/can', search: 'department=DUIM&peek=task:t1',
  })
}

describe('related tasks in the Personel record', () => {
  it('keeps the profile and opens the task in the desktop preview', async () => {
    await show(true)

    const recent = getByRole('region', { name: 'Son görevler' })
    const opener = getByRole('link', { name: /Gemi Dizel Motorları/, within: recent })
    expect(getByRole('heading', { name: person.name })).toBeTruthy()
    expect(opener.getAttribute('href')).toBe('/people/can?department=DUIM&peek=task:t1')
    expect(opener.getAttribute('aria-current')).toBe('true')
    expect(getByRole('complementary', { name: `Kayıt: ${task.description}` })).toBeTruthy()
    expect(sent('GET', '/api/tasks')).toHaveLength(0)

    await press('Paneli kapat (Esc)')
    expect(nav.replace).toHaveBeenCalledWith('/people/can?department=DUIM', { scroll: false })
  })

  it('keeps the profile in the page while the phone task sheet is open', async () => {
    await show(false)

    expect(getByRole('heading', { name: person.name })).toBeTruthy()
    expect(getByRole('dialog', { name: task.description }).textContent).toContain('5 puan')
    await press('Kapat')
    expect(nav.replace).toHaveBeenCalledWith('/people/can?department=DUIM', { scroll: false })
  })

  it('does not present another person’s task as part of the profile', async () => {
    await show(true, { id: 'other', name: 'Başka kişi' })

    expect(getByRole('heading', { name: 'Görev bulunamadı' })).toBeTruthy()
    expect(pageText()).not.toContain('Başka kişi')
    expect(getByRole('link', { name: 'Kaydı kapat' }).getAttribute('href')).toBe('/people/can?department=DUIM')
  })
})
