import { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { CalendarScreen } from '@/features/calendar/components/calendar-screen'
import { EXAM_GMI_211, EXAM_GMI_211_FOR_CAN } from '@/test/fixtures'
import { alerts, findButton, flush, getByRole, headings, json, mockApi, nav, pageText, press, renderScreen, sent, status } from '@/test/screen'
import { click } from '@/test/render'

const pointsData = {
  period: { id: 'p-1', name: '2026-2027 Güz', isActive: true },
  summary: { equalShare: 15, activeCount: 3, totalPoints: 45 },
  people: [
    {
      id: 'u-ayse',
      name: 'Ayşe Yıldırım',
      role: 'user',
      isActive: true,
      rank: 2,
      totalPoints: 15,
      taskCount: 3,
      lastTaskDate: '2026-12-08T00:00:00.000Z',
    },
    {
      id: 'u-emre',
      name: 'Emre Aydın',
      role: 'user',
      isActive: true,
      rank: 1,
      totalPoints: 10,
      taskCount: 2,
      lastTaskDate: '2026-12-05T00:00:00.000Z',
    },
    {
      id: 'u-mehmet',
      name: 'Mehmet Kaplan',
      role: 'admin',
      isActive: true,
      rank: 3,
      totalPoints: 20,
      taskCount: 0,
      lastTaskDate: null,
    },
  ],
}

const schedule = [
  {
    id: 'w-1',
    assistantId: 'u-emre',
    dayOfWeek: 2,
    timeSlot: '10:00-12:00',
    description: 'GMI 105 laboratuvar',
    assistant: { id: 'u-emre', name: 'Emre Aydın' },
  },
]

const tasks = [
  {
    id: 't-1',
    date: '2026-12-08T00:00:00.000Z',
    description: 'MÜDEK raporu',
    status: 'approved',
    points: 3,
    source: 'external',
    assistant: { id: 'u-emre', name: 'Emre Aydın' },
    category: { id: 'c-1', name: 'MÜDEK' },
  },
  {
    id: 't-2',
    date: '2026-12-08T00:00:00.000Z',
    description: 'Laboratuvar sayımı',
    status: 'pending',
    points: 2,
    source: 'external',
    assistant: { id: 'u-emre', name: 'Emre Aydın' },
    category: null,
  },
]

const people = [
  { id: 'u-emre', name: 'Emre Aydın', role: 'user', isActive: true },
  { id: 'u-ayse', name: 'Ayşe Yıldırım', role: 'user', isActive: true },
  { id: 'u-mehmet', name: 'Mehmet Kaplan', role: 'admin', isActive: true },
]

const routes = (extra: Record<string, unknown> = {}) => ({
  'GET /api/exams': [EXAM_GMI_211],
  'GET /api/weekly-schedule': schedule,
  'GET /api/calendar/tasks': tasks,
  'GET /api/points': pointsData,
  'GET /api/people': people,
  'GET /api/categories': [],
  ...extra,
})

describe('Bölüm · Hafta (E5-04)', () => {
  beforeEach(() => {
    vi.setSystemTime(new Date('2026-12-08T09:00:00Z'))
  })
  afterEach(() => vi.useRealTimers())

  it('opens Bölüm · Hafta by default for a manager with head switches, actions, ranked rows, cells and legend', async () => {
    mockApi(routes())
    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar', search: 'date=2026-12-09' })

    expect(document.querySelector('[data-face="bolum"]')).not.toBeNull()
    expect(findButton('Bölüm')?.getAttribute('aria-pressed')).toBe('true')
    expect(findButton('Benim')?.getAttribute('aria-pressed')).toBe('false')

    // Only Hafta is shown in Bölüm view switch until tickets 08 and 09.
    expect(findButton('Hafta')?.getAttribute('aria-pressed')).toBe('true')
    expect(findButton('Gün')).toBeUndefined()
    expect(findButton('Ay')).toBeUndefined()

    // Single primary button "Sınav ekle" and "⋯" menu with Görev oluştur, Program ekle, Haftalık program.
    expect(findButton('Sınav ekle')).toBeDefined()
    const more = findButton('Takvim işlemleri')!
    more.focus()
    await act(async () => { more.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })) })
    await flush()
    expect(getByRole('menuitem', { name: 'Görev oluştur' })).toBeDefined()
    expect(getByRole('menuitem', { name: 'Program ekle' })).toBeDefined()
    expect(getByRole('menuitem', { name: 'Haftalık program' })).toBeDefined()

    // Person column header & ranked rows (Emre rank 1, Ayşe rank 2, Mehmet rank 3).
    const grid = document.querySelector('[data-part="roster-grid"]')!
    expect(grid.textContent).toContain('Görevlendirme sırası')
    const rowHeads = [...grid.querySelectorAll('[data-slot="roster-person"]')]
    expect(rowHeads.map((el) => el.textContent)).toEqual([
      expect.stringContaining('Emre Aydın'),
      expect.stringContaining('Ayşe Yıldırım'),
      expect.stringContaining('Mehmet Kaplan'),
    ])
    expect(rowHeads[0].textContent).toContain('10 puan')
    expect(rowHeads[0].textContent).toContain('3 gün önce')
    expect(rowHeads[1].textContent).toContain('15 puan')
    expect(rowHeads[1].textContent).toContain('Bugün')
    expect(rowHeads[2].textContent).toContain('20 puan')
    expect(rowHeads[2].textContent).toContain('Görev yok')

    // Emre on 2026-12-08 has 4 items (1 exam, 1 lesson, 2 tasks) -> at most 2 visible + "+2".
    const emreRow = grid.querySelectorAll('[data-part="roster-row"]')[0]
    const tuesdayCell = emreRow.querySelectorAll('[data-part="roster-cell"]')[1]
    expect(tuesdayCell.querySelectorAll('[data-part="roster-item"]')).toHaveLength(2)
    expect(tuesdayCell.querySelector('[data-part="roster-overflow"]')?.textContent).toBe('+2')

    // Today (2026-12-08) and selected day (2026-12-09) are marked separately.
    expect(grid.querySelector('th[data-day="2026-12-08"]')?.getAttribute('data-today')).toBe('true')
    expect(grid.querySelector('th[data-day="2026-12-08"]')?.getAttribute('data-selected')).toBeNull()
    expect(grid.querySelector('th[data-day="2026-12-09"]')?.getAttribute('data-selected')).toBe('true')
    expect(grid.querySelector('th[data-day="2026-12-09"]')?.getAttribute('data-today')).toBeNull()

    // Legend shows all 7 items separately.
    const legendItems = [...grid.querySelectorAll('[data-part="roster-legend"] [data-legend-item]')]
    expect(legendItems.map((el) => el.textContent?.trim())).toEqual([
      'Sınav',
      'Görev',
      'Ders',
      'Yokluk',
      'kabul etti',
      'yanıt bekliyor',
      'reddetti',
    ])
  })

  it('Ar.Gör has no Bölüm switcher and never fetches manager board data', async () => {
    mockApi(routes({ 'GET /api/exams': [EXAM_GMI_211_FOR_CAN], 'GET /api/calendar/tasks': [] }))
    await renderScreen(<CalendarScreen />, { role: 'user', path: '/calendar', search: 'date=2026-12-08' })

    expect(findButton('Bölüm')).toBeUndefined()
    expect(findButton('Benim')).toBeUndefined()
    expect(document.querySelector('[data-face="bolum"]')).toBeNull()
    expect(document.querySelector('[data-face="benim"]')).not.toBeNull()
    expect(sent('GET', '/api/points')).toHaveLength(0)
    expect(pageText()).not.toContain('Emre Aydın')
  })

  it('navigates weeks, selects days, switches to Benim, and opens Haftalık program from head menu', async () => {
    mockApi(routes())
    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar', search: 'date=2026-12-09' })

    expect(headings()).toContain('7 ile 13 Aralık 2026')
    await press('Sonraki hafta')
    expect(nav.replace).toHaveBeenLastCalledWith('/calendar?date=2026-12-16')

    await press('Önceki hafta')
    expect(nav.replace).toHaveBeenLastCalledWith('/calendar?date=2026-12-02')

    await press('Bugün')
    expect(nav.replace).toHaveBeenLastCalledWith('/calendar?date=2026-12-08')

    const thursdayBtn = document.querySelector<HTMLButtonElement>('th[data-day="2026-12-10"] button')!
    await click(thursdayBtn)
    expect(nav.replace).toHaveBeenLastCalledWith('/calendar?date=2026-12-10')

    await press('Benim')
    expect(nav.replace).toHaveBeenLastCalledWith('/calendar?date=2026-12-09&yuz=benim')

    const more = findButton('Takvim işlemleri')!
    more.focus()
    await act(async () => { more.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })) })
    await flush()
    await click(getByRole('menuitem', { name: 'Haftalık program' }))
    expect(nav.replace).toHaveBeenLastCalledWith('/calendar?date=2026-12-09&domain=schedule')
  })

  it('shows a textless skeleton while loading and retries on error', async () => {
    mockApi(routes({ 'GET /api/points': () => new Promise(() => {}) }))
    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar', search: 'date=2026-12-08' })

    const loadingRegion = status().find((el) => el.getAttribute('aria-busy') === 'true')
    expect(loadingRegion).toBeDefined()
    expect(loadingRegion?.textContent?.trim()).toBe('')
  })

  it('shows exact error message and retries when Yeniden dene is pressed', async () => {
    let attempt = 0
    mockApi(routes({ 'GET /api/points': () => (++attempt === 1 ? json({ error: 'X' }, 500) : pointsData) }))
    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar', search: 'date=2026-12-08' })

    expect(alerts().join()).toContain('Takvim yüklenemedi.')
    await press('Yeniden dene')
    expect(pageText()).toContain('Emre Aydın')
  })
})
