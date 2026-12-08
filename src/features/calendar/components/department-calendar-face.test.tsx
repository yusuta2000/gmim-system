import { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { OpenRecordHost } from '@/components/entity/open-record-host'
import { CalendarScreen } from '@/features/calendar/components/calendar-screen'
import { EXAM_GMI_211, EXAM_GMI_211_FOR_CAN } from '@/test/fixtures'
import { alerts, byLabel, findButton, flush, getByRole, headings, json, mockApi, nav, pageText, press, queryAllByRole, renderScreen, sent, status, useScreenHistory } from '@/test/screen'
import { click } from '@/test/render'

function screenOf(width: number, fine: boolean) {
  vi.stubGlobal('matchMedia', (query: string) => {
    const minWidths = [...query.matchAll(/min-width:\s*(\d+)px/g)].map((match) => Number(match[1]))
    const pointer = query.includes('pointer: fine') ? fine : query.includes('pointer: coarse') ? !fine : true
    const known = minWidths.length > 0 || query.includes('pointer')
    return { matches: known && pointer && minWidths.every((min) => width >= min), media: query, addEventListener: () => {}, removeEventListener: () => {} }
  })
}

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
    screenOf(1440, true)
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })

  it('opens Bölüm · Hafta by default for a manager with head switches, actions, ranked rows, cells and legend', async () => {
    mockApi(routes())
    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar', search: 'date=2026-12-09' })

    expect(document.querySelector('[data-face="bolum"]')).not.toBeNull()
    expect(findButton('Bölüm')?.getAttribute('aria-pressed')).toBe('true')
    expect(findButton('Benim')?.getAttribute('aria-pressed')).toBe('false')

    // Gün, Hafta, Ay are shown in Bölüm view switch in spec order.
    const viewGroup = document.querySelector('[aria-label="Görünüm"]')!
    const viewButtons = [...viewGroup.querySelectorAll('button')]
    expect(viewButtons.map((btn) => btn.textContent?.trim())).toEqual(['Gün', 'Hafta', 'Ay'])
    expect(findButton('Gün')?.getAttribute('aria-pressed')).toBe('false')
    expect(findButton('Hafta')?.getAttribute('aria-pressed')).toBe('true')
    expect(findButton('Ay')?.getAttribute('aria-pressed')).toBe('false')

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
      'yanıt ya da onay bekliyor',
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

    expect(headings()).toContain('7\u201313 Aralık 2026')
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

describe('Bölüm · Hafta gün paneli (E5-05)', () => {
  const examWithDeclined = {
    ...EXAM_GMI_211,
    declined: [{ id: 'u-mehmet', name: 'Mehmet Kaplan' }],
  }

  beforeEach(() => {
    vi.setSystemTime(new Date('2026-12-08T09:00:00Z'))
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('at >= 1280 px shows grid and 320 px day panel side by side with full exam, tasks, supervisors (incl. declined), and ranked people', async () => {
    screenOf(1280, true)
    mockApi(routes({ 'GET /api/exams': [examWithDeclined] }))
    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar', search: 'date=2026-12-08' })

    const viewport = document.querySelector('[data-part="roster-viewport"]')
    const panel = document.querySelector<HTMLElement>('aside[data-part="roster-panel"]')
    expect(viewport).not.toBeNull()
    expect(viewport?.getAttribute('data-range')).toBe('week')
    expect(viewport?.querySelector('table')?.className).toContain('lg:table-fixed')
    expect(panel).not.toBeNull()
    expect(panel?.className).toContain('xl:w-80')
    expect(panel?.className).toContain('xl:overflow-y-auto')

    // Heading & summary (zeroes omitted, lessons = person count).
    expect(panel?.textContent).toContain('8 Aralık Salı')
    expect(panel?.textContent).toContain('1 sınav, 2 görev, 1 ders; 2 kişi boş')

    // Sections: İşler & Görevlendirme sırası.
    expect(panel?.textContent).toContain('İşler')
    expect(panel?.textContent).toContain('Görevlendirme sırası')

    // Exam in full: plain muted time with U+2013 (no colored box), count, missing, supervisors with status icon + word (including declined).
    const workList = panel!.querySelector<HTMLElement>('[data-slot="day-panel-work"]')!
    expect(workList.textContent).toContain('09:30\u201311:30')
    expect(workList.querySelector('.bg-kind-exam-bg')).toBeNull()
    expect(workList.querySelector('.bg-kind-task-bg')).toBeNull()
    expect(panel?.textContent).toContain('GMI 211 Termodinamik I')
    expect(panel?.textContent).toContain('3 atandı · 4 gerekli')
    expect(panel?.textContent).toContain('1 eksik')
    expect(panel?.querySelector('[data-status-icon="accepted"]')).not.toBeNull()
    expect(panel?.querySelector('[data-status-icon="pending"]')).not.toBeNull()
    expect(panel?.querySelector('[data-status-icon="rejected"]')).not.toBeNull()
    // Supervisor names in İşler use list-title (13/500 ink) and visible status words (ADR-0043 madde 4).
    const workSupLinks = [...workList.querySelectorAll('a[data-part="entity-link"]')]
      .filter((a) => a.getAttribute('href')?.includes('person:'))
    expect(workSupLinks.length).toBeGreaterThan(0)
    for (const supLink of workSupLinks) {
      expect(supLink.closest('.text-list-title')).not.toBeNull()
    }
    expect(workList.textContent).toContain('kabul etti')
    expect(workList.textContent).toContain('yanıt bekliyor')
    expect(workList.textContent).toContain('reddetti')

    // Tasks in İşler.
    expect(panel?.textContent).toContain('MÜDEK raporu')
    expect(panel?.textContent).toContain('Tüm gün')

    // Görevlendirme sırası: busy person shows plain muted time (U+2013) + RosterGrid.Item work chip; free people show "Boş".
    const peopleSection = panel!.querySelector('[data-slot="day-panel-people"]')!
    expect(peopleSection).not.toBeNull()
    // Single left edge (ADR-0043 madde 3): person row hover tint bleeds outward via -mx-2 px-2 so names align with heading and section labels.
    const personRows = [...peopleSection.querySelectorAll<HTMLLIElement>('[data-slot="day-panel-person"]')]
    expect(personRows.length).toBeGreaterThan(0)
    for (const row of personRows) {
      const tokens = row.className.split(/\s+/)
      expect(tokens).toEqual(expect.arrayContaining(['-mx-2', 'px-2', 'rounded-control', 'hover:bg-surface-hover']))
      expect(tokens).not.toContain('px-1.5')
    }
    expect(peopleSection.textContent).toContain('Emre Aydın')
    expect(peopleSection.textContent).toContain('09:30\u201311:30 GMI 211')
    expect(peopleSection.textContent).toContain('10:00\u201312:00 GMI 105 laboratuvar')
    expect(peopleSection.textContent).toContain('Tüm gün MÜDEK raporu')
    expect(peopleSection.querySelector('[data-part="roster-item"][data-kind="exam"]')?.textContent).toContain('GMI 211')
    expect(peopleSection.querySelector('[data-part="roster-item"][data-kind="lesson"]')?.textContent).toContain('GMI 105 laboratuvar')
    expect([...peopleSection.querySelectorAll('[data-part="roster-item"][data-kind="task"]')].map((el) => el.textContent)).toContain('MÜDEK raporu')
    expect(peopleSection.textContent).toContain('Ayşe Yıldırım')
    expect(peopleSection.textContent).toContain('Mehmet Kaplan')
    expect(peopleSection.textContent).toContain('Boş')

    // Panel links and grid links open records inside Takvim (ADR-0029).
    const examLink = getByRole('link', { name: 'GMI 211 Termodinamik I', within: panel! })
    expect(examLink.getAttribute('href')).toBe('/calendar?date=2026-12-08&acik=exam:exam-211')
    const taskLink = getByRole('link', { name: 'MÜDEK raporu', within: panel! })
    expect(taskLink.getAttribute('href')).toBe('/calendar?date=2026-12-08&acik=task:t-1')
    const gridPersonLink = getByRole('link', { name: 'Emre Aydın', within: viewport as HTMLElement })
    expect(gridPersonLink.getAttribute('href')).toBe('/calendar?date=2026-12-08&acik=person:u-emre')
    const gridExamLink = viewport!.querySelector<HTMLAnchorElement>('a[data-part="roster-item"][data-kind="exam"]')
    expect(gridExamLink?.getAttribute('href')).toBe('/calendar?date=2026-12-08&acik=exam:exam-211')
  })

  it('shows "Bu gün iş yok" in İşler when selected day has no exams or tasks', async () => {
    screenOf(1440, true)
    mockApi(routes())
    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar', search: 'date=2026-12-09' })

    const panel = document.querySelector<HTMLElement>('aside[data-part="roster-panel"]')!
    expect(panel.textContent).toContain('9 Aralık Çarşamba')
    expect(panel.textContent).toContain('3 kişi boş')
    expect(panel.textContent).toContain('Bu gün iş yok')
  })

  it('at 1024–1279 px starts with day panel closed, replaces grid on day click, and returns with "‹ Hafta"', async () => {
    screenOf(1024, true)
    mockApi(routes())
    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar', search: 'date=2026-12-08' })

    // Closed at start.
    expect(document.querySelector('[data-part="roster-viewport"]')).not.toBeNull()
    expect(document.querySelector('aside[data-part="roster-panel"]')).toBeNull()

    // Clicking a day header opens the panel in place of the grid.
    const dayHeaderBtn = document.querySelector<HTMLButtonElement>('th[data-day="2026-12-08"] button')!
    await click(dayHeaderBtn)
    await flush()

    expect(document.querySelector('[data-part="roster-viewport"]')).toBeNull()
    const panel = document.querySelector<HTMLElement>('aside[data-part="roster-panel"]')
    expect(panel).not.toBeNull()
    expect(panel?.textContent).toContain('8 Aralık Salı')

    // "‹ Hafta" returns to the week grid.
    const backBtn = getByRole('button', { name: 'Hafta', within: panel! })
    await click(backBtn)
    await flush()

    expect(document.querySelector('[data-part="roster-viewport"]')).not.toBeNull()
    expect(document.querySelector('aside[data-part="roster-panel"]')).toBeNull()
  })

  it('opens an exam from the day panel inside Takvim (no Peek) and restores the day panel on back / Esc', async () => {
    screenOf(1440, true)
    mockApi(routes({
      'GET /api/exams': [examWithDeclined],
      'GET /api/exams/exam-211': examWithDeclined,
      'GET /api/exam-supervisors': [],
      'GET /api/people/u-emre/summary': { id: 'u-emre', name: 'Emre Aydın', role: 'user', isActive: true, totalPoints: 10, rank: 1, total: 3, deviation: -5, periodTaskCount: 2, lastTaskDate: '2026-12-05T00:00:00.000Z' },
      'GET /api/tasks': { items: [], page: 1, pageSize: 50, total: 0, totalPages: 1, kip: 'kisi', donemAcik: true, aralik: { from: null, to: null }, onayliSayi: 0 },
    }))
    function Host() {
      useScreenHistory()
      return <OpenRecordHost><main><CalendarScreen /></main></OpenRecordHost>
    }
    await renderScreen(<Host />, { role: 'admin', path: '/calendar', search: 'date=2026-12-08' })

    const panel = document.querySelector<HTMLElement>('aside[data-part="roster-panel"]')!
    await click(getByRole('link', { name: 'GMI 211 Termodinamik I', within: panel }))
    await flush()
    await flush()

    // Opened inside Takvim as full-page RecordContainer (no Peek complementary).
    expect(nav.pathname).toBe('/calendar')
    expect(nav.search).toBe('date=2026-12-08&acik=exam:exam-211')
    expect(queryAllByRole('complementary')).toEqual([])
    expect(document.querySelector('[data-part="record-page"]')).not.toBeNull()
    expect(getByRole('heading', { name: 'GMI 211 Termodinamik I' })).toBeTruthy()
    expect(getByRole('link', { name: 'Takvim' }).getAttribute('href')).toBe('/calendar?date=2026-12-08')

    // Pressing Esc closes the record and restores the day panel.
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
    })
    await vi.waitFor(() => expect(nav.search).toBe('date=2026-12-08'))
    await flush()
    expect(document.querySelector('[data-part="record-page"]')).toBeNull()
    expect(document.querySelector('aside[data-part="roster-panel"]')).not.toBeNull()
  })
})

describe('Hücreden ekleme (E5-07)', () => {
  const categories = [
    { id: 'cat-exam', name: 'Sınav Gözetmenliği', points: 5, isActive: true },
    { id: 'cat-mudek', name: 'MÜDEK', points: 3, isActive: true },
  ]

  const openMenuWithEnter = async (trigger: HTMLElement) => {
    trigger.focus()
    await act(async () => {
      trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }))
    })
    await flush()
  }

  beforeEach(() => {
    vi.setSystemTime(new Date('2026-12-08T09:00:00Z'))
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('opens a person+day Menu from an empty cell with exact title, items (including day exams), and omits supervisor items on exam-free days', async () => {
    screenOf(1440, true)
    mockApi(routes({ 'GET /api/categories': categories }))
    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar', search: 'date=2026-12-08' })

    const grid = document.querySelector<HTMLElement>('[data-part="roster-viewport"]')!
    // Ayşe on 2026-12-08 (empty cell on a day with EXAM_GMI_211).
    const emptyTrigger = getByRole('button', { name: 'Ayşe Yıldırım için 8 Ara tarihine ekle', within: grid })
    await openMenuWithEnter(emptyTrigger)

    const menu = getByRole('menu')
    expect(menu.querySelector('[data-slot="menu-title"]')?.textContent).toBe('Ayşe Yıldırım, 8 Aralık')
    expect(queryAllByRole('menuitem', { within: menu }).map((el) => el.textContent)).toEqual([
      'Görev oluştur',
      'Gözetmen ata: GMI 211',
      'Sınav ekle',
    ])

    // Close with Escape, then open an empty cell on 2026-12-09 (no exams that day).
    await act(async () => {
      document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
    })
    await flush()
    const examFreeTrigger = getByRole('button', { name: 'Ayşe Yıldırım için 9 Ara tarihine ekle', within: grid })
    await openMenuWithEnter(examFreeTrigger)

    const menu2 = getByRole('menu')
    expect(menu2.querySelector('[data-slot="menu-title"]')?.textContent).toBe('Ayşe Yıldırım, 9 Aralık')
    expect(queryAllByRole('menuitem', { within: menu2 }).map((el) => el.textContent)).toEqual([
      'Görev oluştur',
      'Sınav ekle',
    ])
  })

  it('opens TaskCompose prefilled with person and date when "Görev oluştur" is chosen from a cell', async () => {
    screenOf(1440, true)
    mockApi(routes({ 'GET /api/categories': categories }))
    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar', search: 'date=2026-12-08' })

    const grid = document.querySelector<HTMLElement>('[data-part="roster-viewport"]')!
    await openMenuWithEnter(getByRole('button', { name: 'Ayşe Yıldırım için 8 Ara tarihine ekle', within: grid }))
    await click(getByRole('menuitem', { name: 'Görev oluştur' }))
    await flush()

    const dialog = document.querySelector<HTMLElement>('[data-part="task-compose"]')
    expect(dialog).not.toBeNull()
    const dateInput = dialog!.querySelector<HTMLInputElement>('input[name="date"]')!
    expect(dateInput.value).toBe('2026-12-08')
    expect(dialog!.querySelector('#task-assistant')?.textContent).toContain('Ayşe Yıldırım')
  })

  it('opens SupervisorAssignDialog prefilled with person and exam when "Gözetmen ata: {ders kodu}" is chosen', async () => {
    screenOf(1440, true)
    mockApi(routes({
      'GET /api/categories': categories,
      'GET /api/exam-supervisors': [],
    }))
    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar', search: 'date=2026-12-08' })

    const grid = document.querySelector<HTMLElement>('[data-part="roster-viewport"]')!
    await openMenuWithEnter(getByRole('button', { name: 'Ayşe Yıldırım için 8 Ara tarihine ekle', within: grid }))
    await click(getByRole('menuitem', { name: 'Gözetmen ata: GMI 211' }))
    await flush()
    await flush()

    const dialog = document.querySelector<HTMLElement>('[data-part="decision-dialog"]')
    expect(dialog).not.toBeNull()
    expect(dialog!.textContent).toContain('Gözetmen ata')
    expect(dialog!.textContent).toContain('GMI 211 Termodinamik I')
    expect(dialog!.textContent).toContain('Ayşe Yıldırım')
  })

  it('opens ExamForm prefilled with date when "Sınav ekle" is chosen from a cell', async () => {
    screenOf(1440, true)
    mockApi(routes({ 'GET /api/categories': categories }))
    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar', search: 'date=2026-12-08' })

    const grid = document.querySelector<HTMLElement>('[data-part="roster-viewport"]')!
    await openMenuWithEnter(getByRole('button', { name: 'Ayşe Yıldırım için 8 Ara tarihine ekle', within: grid }))
    await click(getByRole('menuitem', { name: 'Sınav ekle' }))
    await flush()

    expect(headings()).toContain('Yeni sınav')
    expect(byLabel<HTMLInputElement>('Tarih').value).toBe('2026-12-08')
  })

  it('keeps filled-cell item links working without nested interactive elements and opens cell menu from filled cell trigger', async () => {
    screenOf(1440, true)
    mockApi(routes({ 'GET /api/categories': categories }))
    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar', search: 'date=2026-12-08' })

    const grid = document.querySelector<HTMLElement>('[data-part="roster-viewport"]')!
    const emreRow = grid.querySelectorAll('[data-part="roster-row"]')[0]
    const filledCell = emreRow.querySelectorAll('[data-part="roster-cell"]')[1]

    // No "+" icon inside a filled cell.
    expect(filledCell.querySelector('svg.lucide-plus')).toBeNull()

    // Item links are not nested inside any button, and still link to the exam record.
    const examLink = filledCell.querySelector<HTMLAnchorElement>('a[data-part="roster-item"][data-kind="exam"]')!
    expect(examLink.getAttribute('href')).toBe('/calendar?date=2026-12-08&acik=exam:exam-211')
    expect(examLink.closest('button')).toBeNull()

    // Filled cell has its own sibling add trigger that opens the menu for Emre on 8 Ara.
    const filledTrigger = getByRole('button', { name: 'Emre Aydın için 8 Ara tarihine ekle', within: filledCell as HTMLElement })
    expect(filledTrigger.querySelector('a, button')).toBeNull()
    await openMenuWithEnter(filledTrigger)
    const menu = getByRole('menu')
    expect(menu.querySelector('[data-slot="menu-title"]')?.textContent).toBe('Emre Aydın, 8 Aralık')
  })

  it('opens the cell menu from a day-panel person row without nesting person links inside buttons', async () => {
    screenOf(1440, true)
    mockApi(routes({ 'GET /api/categories': categories }))
    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar', search: 'date=2026-12-08' })

    const panel = document.querySelector<HTMLElement>('aside[data-part="roster-panel"]')!
    const peopleList = panel.querySelector<HTMLElement>('[data-slot="day-panel-people"]')!
    const personLink = getByRole('link', { name: 'Ayşe Yıldırım', within: peopleList })
    expect(personLink.getAttribute('href')).toBe('/calendar?date=2026-12-08&acik=person:u-ayse')
    expect(personLink.closest('button')).toBeNull()

    const rowTrigger = getByRole('button', { name: 'Ayşe Yıldırım için 8 Ara tarihine ekle', within: peopleList })
    expect(rowTrigger.querySelector('a, button')).toBeNull()
    await openMenuWithEnter(rowTrigger)

    const menu = getByRole('menu')
    expect(menu.querySelector('[data-slot="menu-title"]')?.textContent).toBe('Ayşe Yıldırım, 8 Aralık')
    expect(queryAllByRole('menuitem', { within: menu }).map((el) => el.textContent)).toEqual([
      'Görev oluştur',
      'Gözetmen ata: GMI 211',
      'Sınav ekle',
    ])
  })

  it('opens a bottom sheet (alttan-sayfa) on touch tablet when tapping a cell', async () => {
    screenOf(1024, false)
    mockApi(routes({ 'GET /api/categories': categories }))
    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar', search: 'date=2026-12-08' })

    const grid = document.querySelector<HTMLElement>('[data-part="roster-viewport"]')!
    const cellTrigger = getByRole('button', { name: 'Ayşe Yıldırım için 8 Ara tarihine ekle', within: grid })
    await click(cellTrigger)
    await flush()

    const sheet = document.querySelector<HTMLElement>('[data-part="decision-dialog"]')!
    expect(sheet).not.toBeNull()
    expect(sheet.textContent).toContain('Ayşe Yıldırım, 8 Aralık')
    await click(getByRole('button', { name: 'Görev oluştur', within: sheet }))
    await flush()

    const compose = document.querySelector<HTMLElement>('[data-part="task-compose"]')!
    expect(compose).not.toBeNull()
    expect(compose.querySelector<HTMLInputElement>('input[name="date"]')?.value).toBe('2026-12-08')
    expect(compose.querySelector('#task-assistant')?.textContent).toContain('Ayşe Yıldırım')
  })
})

describe('Bölüm · Ay (E5-08)', () => {
  const monthTasks = [
    ...tasks,
    {
      id: 't-ayse-1',
      date: '2026-12-10T00:00:00.000Z',
      description: 'Staj dosyası kontrolü',
      status: 'pending',
      points: 2,
      source: 'external',
      assistant: { id: 'u-ayse', name: 'Ayşe Yıldırım' },
      category: null,
    },
  ]

  beforeEach(() => {
    vi.setSystemTime(new Date('2026-12-08T09:00:00Z'))
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('renders 28 compact day columns, S/G/D letter + status icon chips (max 2 + +n), and Önceki/Sonraki ay buttons', async () => {
    screenOf(1440, true)
    mockApi(routes({ 'GET /api/calendar/tasks': monthTasks }))
    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar', search: 'date=2026-12-09&view=month' })

    expect(findButton('Ay')?.getAttribute('aria-pressed')).toBe('true')
    expect(findButton('Hafta')?.getAttribute('aria-pressed')).toBe('false')
    expect(findButton('Gün')?.getAttribute('aria-pressed')).toBe('false')

    const viewport = document.querySelector<HTMLElement>('[data-part="roster-viewport"]')!
    expect(viewport.getAttribute('data-range')).toBe('month')

    const dayHeaders = [...viewport.querySelectorAll('th[data-day]')]
    expect(dayHeaders).toHaveLength(28)
    expect(dayHeaders[0].getAttribute('data-day')).toBe('2026-12-07')
    expect(dayHeaders[27].getAttribute('data-day')).toBe('2027-01-03')
    expect(dayHeaders.every((th) => th.getAttribute('data-compact') === 'true')).toBe(true)

    // Emre on 2026-12-08 has 4 items (exam, lesson, 2 tasks): max 2 letter chips + "+2".
    const emreRow = viewport.querySelectorAll('[data-part="roster-row"]')[0]
    const emreTueCell = emreRow.querySelectorAll('[data-part="roster-cell"]')[1]
    const emreItems = [...emreTueCell.querySelectorAll('[data-part="roster-item"]')]
    expect(emreItems).toHaveLength(2)
    expect(emreItems[0].textContent).toBe('S')
    expect(emreItems[0].getAttribute('aria-label')).toBe('GMI 211 Termodinamik I, kabul etti')
    expect(emreItems[0].querySelector('[data-status-icon="accepted"] svg')).not.toBeNull()
    expect(emreItems[1].textContent).toBe('D')
    expect(emreItems[1].getAttribute('aria-label')).toBe('GMI 105 laboratuvar')
    expect(emreTueCell.querySelector('[data-part="roster-overflow"]')?.textContent).toBe('+2')

    // Ayşe on 2026-12-10 has a pending task -> "G" + pending status icon.
    const ayseRow = viewport.querySelectorAll('[data-part="roster-row"]')[1]
    const ayseThuCell = ayseRow.querySelectorAll('[data-part="roster-cell"]')[3]
    const taskChip = ayseThuCell.querySelector('[data-part="roster-item"]')!
    expect(taskChip.textContent).toBe('G')
    expect(taskChip.getAttribute('aria-label')).toBe('Staj dosyası kontrolü, onay bekliyor')
    expect(taskChip.querySelector('[data-status-icon="awaiting-approval"] svg')).not.toBeNull()

    // Month view passes range="month" to RosterGrid.Legend so kind items show their letters (ADR-0043 madde 6).
    const monthLegend = [...document.querySelectorAll('[data-part="roster-legend"] [data-legend-item]')]
    expect(monthLegend.map((el) => el.textContent?.trim())).toEqual([
      'S Sınav',
      'G Görev',
      'D Ders',
      'Y Yokluk',
      'kabul etti',
      'yanıt ya da onay bekliyor',
      'reddetti',
    ])

    // Önceki ay / Sonraki ay shift by 28 days (4 weeks).
    await press('Sonraki ay')
    expect(nav.replace).toHaveBeenLastCalledWith('/calendar?date=2027-01-06&view=month')
    await press('Önceki ay')
    expect(nav.replace).toHaveBeenLastCalledWith('/calendar?date=2026-11-11&view=month')
  })

  it('preserves selected day when switching between Hafta and Ay', async () => {
    screenOf(1440, true)
    mockApi(routes())
    function Host() {
      useScreenHistory()
      return <CalendarScreen />
    }
    await renderScreen(<Host />, { role: 'admin', path: '/calendar', search: 'date=2026-12-10' })

    expect(document.querySelector('[data-part="roster-viewport"]')?.getAttribute('data-range')).toBe('week')
    expect(document.querySelector('th[data-day="2026-12-10"]')?.getAttribute('data-selected')).toBe('true')

    await press('Ay')
    expect(nav.search).toContain('date=2026-12-10')
    expect(nav.search).toContain('view=month')
    expect(document.querySelector('[data-part="roster-viewport"]')?.getAttribute('data-range')).toBe('month')
    expect(document.querySelector('th[data-day="2026-12-10"]')?.getAttribute('data-selected')).toBe('true')

    await press('Hafta')
    expect(nav.search).toContain('date=2026-12-10')
    expect(nav.search).toContain('view=week')
    expect(document.querySelector('[data-part="roster-viewport"]')?.getAttribute('data-range')).toBe('week')
    expect(document.querySelector('th[data-day="2026-12-10"]')?.getAttribute('data-selected')).toBe('true')
  })

  it('starts with day panel closed in month view at >= 1280 px, opens side-by-side on day click, and closes via button or Escape', async () => {
    screenOf(1440, true)
    mockApi(routes())
    function Host() {
      useScreenHistory()
      return <CalendarScreen />
    }
    await renderScreen(<Host />, { role: 'admin', path: '/calendar', search: 'date=2026-12-09&view=month' })

    // Closed at start in month view.
    expect(document.querySelector('[data-part="roster-viewport"]')).not.toBeNull()
    expect(document.querySelector('aside[data-part="roster-panel"]')).toBeNull()

    // Clicking a day header opens the 320 px panel alongside the grid.
    const tueHeaderBtn = document.querySelector<HTMLButtonElement>('th[data-day="2026-12-08"] button')!
    await click(tueHeaderBtn)
    await flush()

    expect(document.querySelector('[data-part="roster-viewport"]')).not.toBeNull()
    const panel = document.querySelector<HTMLElement>('aside[data-part="roster-panel"]')
    expect(panel).not.toBeNull()
    expect(panel?.className).toContain('xl:w-80')
    expect(panel?.textContent).toContain('8 Aralık Salı')

    // Pressing Escape closes the panel.
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
    })
    await flush()
    expect(document.querySelector('aside[data-part="roster-panel"]')).toBeNull()

    // Re-open and close via panel's Kapat button.
    await click(document.querySelector<HTMLButtonElement>('th[data-day="2026-12-08"] button')!)
    await flush()
    const reopened = document.querySelector<HTMLElement>('aside[data-part="roster-panel"]')!
    await click(getByRole('button', { name: 'Kapat', within: reopened }))
    await flush()
    expect(document.querySelector('aside[data-part="roster-panel"]')).toBeNull()
  })

  it('at 1024–1279 px replaces the month grid with the day panel on day click and returns with "‹ Ay"', async () => {
    screenOf(1024, true)
    mockApi(routes())
    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar', search: 'date=2026-12-08&view=month' })

    expect(document.querySelector('[data-part="roster-viewport"]')).not.toBeNull()
    expect(document.querySelector('aside[data-part="roster-panel"]')).toBeNull()

    await click(document.querySelector<HTMLButtonElement>('th[data-day="2026-12-08"] button')!)
    await flush()

    expect(document.querySelector('[data-part="roster-viewport"]')).toBeNull()
    const panel = document.querySelector<HTMLElement>('aside[data-part="roster-panel"]')!
    expect(panel.textContent).toContain('8 Aralık Salı')
    await click(getByRole('button', { name: 'Ay', within: panel }))
    await flush()

    expect(document.querySelector('[data-part="roster-viewport"]')).not.toBeNull()
    expect(document.querySelector('aside[data-part="roster-panel"]')).toBeNull()
  })

  it('keeps the cell add menu working in month view', async () => {
    screenOf(1440, true)
    mockApi(routes())
    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar', search: 'date=2026-12-08&view=month' })

    const grid = document.querySelector<HTMLElement>('[data-part="roster-viewport"]')!
    const trigger = getByRole('button', { name: 'Ayşe Yıldırım için 8 Ara tarihine ekle', within: grid })
    trigger.focus()
    await act(async () => {
      trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }))
    })
    await flush()

    const menu = getByRole('menu')
    expect(menu.querySelector('[data-slot="menu-title"]')?.textContent).toBe('Ayşe Yıldırım, 8 Aralık')
  })
})

describe('Bölüm · Gün (E5-09)', () => {
  beforeEach(() => {
    vi.setSystemTime(new Date('2026-12-08T09:00:00Z'))
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('renders people × hours (08:00–19:00) with Tüm gün column for tasks, timed items in hour slots, and ±1 day navigation', async () => {
    screenOf(1440, true)
    mockApi(routes())
    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar', search: 'yuz=bolum&view=day&date=2026-12-08' })

    expect(findButton('Gün')?.getAttribute('aria-pressed')).toBe('true')
    expect(headings()).toContain('8 Aralık Salı')

    const viewport = document.querySelector<HTMLElement>('[data-part="roster-viewport"]')!
    expect(viewport.getAttribute('data-range')).toBe('day')

    // Column headers: corner "Görevlendirme sırası", then "Tüm gün", then 12 hourly columns 08:00..19:00.
    const colHeaders = [...viewport.querySelectorAll('thead th')]
    expect(colHeaders.map((th) => th.textContent?.trim())).toEqual([
      'Görevlendirme sırası',
      'Tüm gün',
      '08:00', '09:00', '10:00', '11:00', '12:00', '13:00',
      '14:00', '15:00', '16:00', '17:00', '18:00', '19:00',
    ])

    // Emre (row 0): tasks are in "Tüm gün" column (cell index 0), NOT in hour columns.
    const emreRow = viewport.querySelectorAll('[data-part="roster-row"]')[0]
    const emreCells = [...emreRow.querySelectorAll('[data-part="roster-cell"]')]
    expect(emreCells).toHaveLength(13) // 1 Tüm gün + 12 hours
    expect(emreCells[0].textContent).toContain('MÜDEK raporu')
    expect(emreCells[0].textContent).toContain('Laboratuvar sayımı')

    // 08:00 (cell index 1) is empty.
    expect(emreCells[1].getAttribute('data-empty')).toBe('true')
    // No cell uses colSpan (ADR-0043 madde 8).
    expect(viewport.querySelector('td[colspan]')).toBeNull()

    // 09:00 (cell index 2) starts GMI 211 (09:30-11:30) with its visible label and status icon.
    const slot09Items = [...emreCells[2].querySelectorAll('[data-part="roster-item"]')]
    expect(slot09Items).toHaveLength(1)
    expect(slot09Items[0].getAttribute('data-span')).toBe('start')
    expect(slot09Items[0].textContent).toContain('GMI 211')
    expect(emreCells[2].textContent).not.toContain('MÜDEK raporu')

    // 10:00 (cell index 3) has GMI 211 as textless middle continuation (with full accessible name)
    // and GMI 105 laboratuvar (10:00-12:00) starting beneath it; hour add button stays present.
    const slot10Items = [...emreCells[3].querySelectorAll('[data-part="roster-item"]')]
    expect(slot10Items).toHaveLength(2)
    expect(slot10Items[0].getAttribute('data-span')).toBe('middle')
    expect(slot10Items[0].textContent?.trim()).toBe('')
    expect(slot10Items[0].getAttribute('aria-label')).toContain('GMI 211')
    expect(slot10Items[1].getAttribute('data-span')).toBe('start')
    expect(slot10Items[1].textContent).toContain('GMI 105 laboratuvar')
    expect(getByRole('button', { name: 'Emre Aydın için 8 Ara 10:00 saatine ekle', within: emreCells[3] as HTMLElement })).toBeDefined()

    // 11:00 (cell index 4) has textless end continuations for both GMI 211 and GMI 105 laboratuvar,
    // and keeps the hour add button.
    const slot11Items = [...emreCells[4].querySelectorAll('[data-part="roster-item"]')]
    expect(slot11Items).toHaveLength(2)
    expect(slot11Items[0].getAttribute('data-span')).toBe('end')
    expect(slot11Items[0].textContent?.trim()).toBe('')
    expect(slot11Items[0].getAttribute('aria-label')).toContain('GMI 211')
    expect(slot11Items[1].getAttribute('data-span')).toBe('end')
    expect(slot11Items[1].textContent?.trim()).toBe('')
    expect(slot11Items[1].getAttribute('aria-label')).toContain('GMI 105 laboratuvar')
    expect(getByRole('button', { name: 'Emre Aydın için 8 Ara 11:00 saatine ekle', within: emreCells[4] as HTMLElement })).toBeDefined()

    // 12:00 (cell index 5) is empty.
    expect(emreCells[5].getAttribute('data-empty')).toBe('true')

    // Önceki gün / Sonraki gün shift date by ±1 day.
    await press('Sonraki gün')
    expect(nav.replace).toHaveBeenLastCalledWith('/calendar?yuz=bolum&view=day&date=2026-12-09')
    await press('Önceki gün')
    expect(nav.replace).toHaveBeenLastCalledWith('/calendar?yuz=bolum&view=day&date=2026-12-07')
  })

  it('opens CellAddMenu on empty hour slot and prefills ExamForm with clicked day and hour (+1h)', async () => {
    screenOf(1440, true)
    mockApi(routes())
    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar', search: 'yuz=bolum&view=day&date=2026-12-08' })

    const grid = document.querySelector<HTMLElement>('[data-part="roster-viewport"]')!
    const trigger = getByRole('button', { name: 'Ayşe Yıldırım için 8 Ara 10:00 saatine ekle', within: grid })
    trigger.focus()
    await act(async () => {
      trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }))
    })
    await flush()

    const menu = getByRole('menu')
    expect(menu.querySelector('[data-slot="menu-title"]')?.textContent).toBe('Ayşe Yıldırım, 8 Aralık')
    expect(getByRole('menuitem', { name: 'Görev oluştur', within: menu })).toBeDefined()
    expect(getByRole('menuitem', { name: 'Gözetmen ata: GMI 211', within: menu })).toBeDefined()

    const examItem = getByRole('menuitem', { name: 'Sınav ekle', within: menu })
    await click(examItem)
    await flush()

    const dialog = getByRole('dialog')
    expect(dialog.querySelector<HTMLInputElement>('input[name="date"]')?.value).toBe('2026-12-08')
    expect(dialog.querySelector<HTMLInputElement>('input[name="start"]')?.value).toBe('10:00')
    expect(dialog.querySelector<HTMLInputElement>('input[name="end"]')?.value).toBe('11:00')
  })

  it('opens TaskCompose with person and day prefilled when "Görev oluştur" is chosen from an hour slot', async () => {
    screenOf(1440, true)
    mockApi(routes())
    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar', search: 'yuz=bolum&view=day&date=2026-12-08' })

    const grid = document.querySelector<HTMLElement>('[data-part="roster-viewport"]')!
    const trigger = getByRole('button', { name: 'Ayşe Yıldırım için 8 Ara 14:00 saatine ekle', within: grid })
    trigger.focus()
    await act(async () => {
      trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }))
    })
    await flush()

    await click(getByRole('menuitem', { name: 'Görev oluştur' }))
    await flush()

    const dialog = document.querySelector<HTMLElement>('[data-part="task-compose"]')!
    expect(dialog).not.toBeNull()
    expect(dialog.querySelector<HTMLInputElement>('input[name="date"]')?.value).toBe('2026-12-08')
    expect(dialog.querySelector('#task-assistant')?.textContent).toContain('Ayşe Yıldırım')
  })

  it('preserves selected day when switching between Gün, Hafta and Ay', async () => {
    screenOf(1440, true)
    mockApi(routes())
    function Host() {
      useScreenHistory()
      return <CalendarScreen />
    }
    await renderScreen(<Host />, { role: 'admin', path: '/calendar', search: 'date=2026-12-10&view=day' })

    expect(document.querySelector('[data-part="roster-viewport"]')?.getAttribute('data-range')).toBe('day')
    expect(headings()).toContain('10 Aralık Perşembe')

    await press('Hafta')
    expect(nav.search).toContain('date=2026-12-10')
    expect(nav.search).toContain('view=week')
    expect(document.querySelector('[data-part="roster-viewport"]')?.getAttribute('data-range')).toBe('week')

    await press('Ay')
    expect(nav.search).toContain('date=2026-12-10')
    expect(nav.search).toContain('view=month')
    expect(document.querySelector('[data-part="roster-viewport"]')?.getAttribute('data-range')).toBe('month')

    await press('Gün')
    expect(nav.search).toContain('date=2026-12-10')
    expect(nav.search).toContain('view=day')
    expect(document.querySelector('[data-part="roster-viewport"]')?.getAttribute('data-range')).toBe('day')
    expect(headings()).toContain('10 Aralık Perşembe')
  })
})

describe('Program dersini gün panelinden silme (E5-12)', () => {
  beforeEach(() => {
    vi.setSystemTime(new Date('2026-12-08T09:00:00Z'))
  })
  afterEach(() => vi.useRealTimers())

  it('allows a manager to delete a lesson from the department day panel via Menu and DecisionDialog', async () => {
    screenOf(1440, true)
    let currentSchedule = [...schedule]
    mockApi({
      ...routes(),
      'GET /api/weekly-schedule': () => currentSchedule,
      'DELETE /api/weekly-schedule': ({ query }: { query: URLSearchParams }) => {
        const id = query.get('id')
        currentSchedule = currentSchedule.filter((entry) => entry.id !== id)
        return { message: 'Program silindi' }
      },
    })
    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar', search: 'date=2026-12-08' })

    const panel = document.querySelector<HTMLElement>('aside[data-part="roster-panel"]')!
    expect(panel.textContent).toContain('GMI 105 laboratuvar')

    const menuTrigger = getByRole('button', { name: 'GMI 105 laboratuvar ders işlemleri', within: panel })
    menuTrigger.focus()
    await act(async () => {
      menuTrigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }))
    })
    await flush()

    await click(getByRole('menuitem', { name: 'Dersi sil' }))
    await flush()
    expect(headings()).toContain('Bu ders programdan silinsin mi?')

    await press('Sil')
    expect(sent('DELETE', '/api/weekly-schedule').map((call) => call.query.get('id'))).toEqual(['w-1'])
    expect(panel.textContent).not.toContain('GMI 105 laboratuvar')
    expect(document.querySelector('[data-part="roster-viewport"]')?.textContent).not.toContain('GMI 105 laboratuvar')
  })
})

describe('Bölüm telefon ve < 1024 (E5-13)', () => {
  beforeEach(() => {
    vi.setSystemTime(new Date('2026-12-08T09:00:00Z'))
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })

  it('at < 1024 px hides the grid and renders a 7-day strip above the selected day panel', async () => {
    screenOf(390, false)
    mockApi(routes())
    function Host() {
      useScreenHistory()
      return <CalendarScreen />
    }
    await renderScreen(<Host />, { role: 'admin', path: '/calendar', search: 'date=2026-12-08' })

    // No desktop grid and no Gün/Hafta/Ay view switch below 1024 px.
    expect(document.querySelector('[data-part="roster-viewport"]')).toBeNull()
    expect(document.querySelector('[aria-label="Görünüm"]')).toBeNull()

    // 7-day strip with week navigation, Bugün, and 7 day buttons (≥ 44×44 touch targets).
    const strip = document.querySelector<HTMLElement>('[data-part="day-strip"]')!
    expect(strip).not.toBeNull()
    const dayButtons = [...strip.querySelectorAll<HTMLButtonElement>('[data-day]')]
    expect(dayButtons).toHaveLength(7)
    expect(dayButtons.map((b) => b.getAttribute('data-day'))).toEqual([
      '2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13',
    ])
    for (const button of dayButtons) {
      expect(button.className).toContain('min-h-11')
    }
    expect(dayButtons[1].getAttribute('aria-pressed')).toBe('true')
    expect(dayButtons[1].getAttribute('data-today')).toBe('true')

    // Selected day panel below the strip with İşler and Görevlendirme sırası, no back button.
    const panel = document.querySelector<HTMLElement>('aside[data-part="roster-panel"]')!
    expect(panel).not.toBeNull()
    expect(panel.textContent).toContain('8 Aralık Salı')
    expect(panel.textContent).toContain('İşler')
    expect(panel.textContent).toContain('Görevlendirme sırası')
    expect(panel.textContent).toContain('GMI 211 Termodinamik I')
    expect(findButton('Hafta')).toBeUndefined()

    // Selecting another day updates the date and day panel.
    await click(dayButtons[2])
    expect(nav.search).toContain('date=2026-12-09')
    expect(document.querySelector('aside[data-part="roster-panel"]')?.textContent).toContain('9 Aralık Çarşamba')

    // Week navigation and Bugün.
    await press('Sonraki hafta')
    expect(nav.search).toContain('date=2026-12-16')
    await press('Önceki hafta')
    expect(nav.search).toContain('date=2026-12-09')
    await press('Bugün')
    expect(nav.search).toContain('date=2026-12-08')
  })

  it('opens CellAddMenu as a bottom sheet (alttan-sayfa) when tapping a person in the phone day panel', async () => {
    screenOf(390, false)
    mockApi(routes({
      'GET /api/categories': [{ id: 'cat-1', name: 'MÜDEK', defaultPoints: 3, isActive: true }],
    }))
    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar', search: 'date=2026-12-08' })

    const panel = document.querySelector<HTMLElement>('aside[data-part="roster-panel"]')!
    const personTrigger = getByRole('button', { name: 'Ayşe Yıldırım için 8 Ara tarihine ekle', within: panel })
    await click(personTrigger)
    await flush()

    const sheet = document.querySelector<HTMLElement>('[data-part="decision-dialog"]')!
    expect(sheet).not.toBeNull()
    expect(sheet.textContent).toContain('Ayşe Yıldırım, 8 Aralık')
    expect(getByRole('button', { name: 'Gözetmen ata: GMI 211', within: sheet })).toBeDefined()
    expect(getByRole('button', { name: 'Sınav ekle', within: sheet })).toBeDefined()

    await click(getByRole('button', { name: 'Görev oluştur', within: sheet }))
    await flush()

    const compose = document.querySelector<HTMLElement>('[data-part="task-compose"]')!
    expect(compose).not.toBeNull()
    expect(compose.querySelector<HTMLInputElement>('input[name="date"]')?.value).toBe('2026-12-08')
    expect(compose.querySelector('#task-assistant')?.textContent).toContain('Ayşe Yıldırım')
  })

  it('opens exam and person records full-page inside Takvim when tapped in the phone day panel', async () => {
    screenOf(390, false)
    mockApi(routes({
      'GET /api/exams/exam-211': EXAM_GMI_211,
      'GET /api/exam-supervisors': [],
    }))
    function Host() {
      useScreenHistory()
      return <OpenRecordHost><main><CalendarScreen /></main></OpenRecordHost>
    }
    await renderScreen(<Host />, { role: 'admin', path: '/calendar', search: 'date=2026-12-08' })

    const panel = document.querySelector<HTMLElement>('aside[data-part="roster-panel"]')!
    await click(getByRole('link', { name: 'GMI 211 Termodinamik I', within: panel }))
    await flush()
    await flush()

    expect(nav.pathname).toBe('/calendar')
    expect(nav.search).toContain('acik=exam:exam-211')
    expect(document.querySelector('[data-part="record-page"]')).not.toBeNull()
    expect(queryAllByRole('complementary')).toEqual([])
  })
})
