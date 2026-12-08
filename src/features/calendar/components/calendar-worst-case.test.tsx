import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { CalendarScreen } from '@/features/calendar/components/calendar-screen'
import { getByRole, mockApi, pageText, renderScreen } from '@/test/screen'
import { click } from '@/test/render'

function screenOf(width: number, fine: boolean) {
  vi.stubGlobal('matchMedia', (query: string) => {
    const minWidths = [...query.matchAll(/min-width:\s*(\d+)px/g)].map((match) => Number(match[1]))
    const pointer = query.includes('pointer: fine') ? fine : query.includes('pointer: coarse') ? !fine : true
    const known = minWidths.length > 0 || query.includes('pointer')
    return {
      matches: known && pointer && minWidths.every((min) => width >= min),
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    }
  })
}

const WORST_CASE_NAMES = [
  'Merve Gül Çıvgın',
  'Abdurrahman Çağrı Büyükkarakaya',
  'Ece',
  'Mert Demir',
  'Zeynep Nur Karahan',
  'Kaan Öztürk',
  'İrem Şahin',
  'Burak Can Yılmaz',
  'Elif Sude Arslan',
  'Oğuzhan Çelik',
  'Selin Aksoy',
  'Emre Aydın',
  'Ayşe Yıldırım',
  'Mehmet Kaplan',
  'Fatma Zehra Kılıç',
] as const

const LONG_COURSE_CODE = 'GEM 312E'
const LONG_COURSE_NAME = 'Gemi Makineleri İşletme Mühendisliği'

function build15People() {
  return WORST_CASE_NAMES.map((name, index) => ({
    id: `u-wc-${index + 1}`,
    name,
    role: index === 13 ? 'admin' : 'user',
    isActive: true,
    rank: index + 1,
    totalPoints: index === 0 ? 0 : index === 1 ? 125.5 : index * 12,
    taskCount: index === 0 ? 0 : index + 1,
    lastTaskDate: index === 0
      ? null
      : index === 1
        ? '2026-12-08T00:00:00.000Z'
        : index === 2
          ? '2025-12-08T00:00:00.000Z'
          : '2026-12-05T00:00:00.000Z',
  }))
}

const people15 = build15People()

const points15 = {
  period: { id: 'p-1', name: '2026-2027 Güz', isActive: true },
  summary: { equalShare: 65, activeCount: 15, totalPoints: 975 },
  people: people15,
}

const busyExams = [
  {
    id: 'ex-long',
    courseCode: LONG_COURSE_CODE,
    courseName: LONG_COURSE_NAME,
    instructor: 'Prof. Dr. Kemal Deniz',
    date: '2026-12-08T00:00:00.000Z',
    day: 'Salı',
    timeSlot: '09:00-11:00',
    classroom: 'GMİM Konferans Salonu A-101',
    requiredSupervisors: 4,
    notes: null,
    department: 'GMIM',
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
    supervisors: [
      { id: 'sup-1', assistantId: 'u-wc-1', status: 'accepted', assistant: { id: 'u-wc-1', name: WORST_CASE_NAMES[0] } },
      { id: 'sup-2', assistantId: 'u-wc-2', status: 'pending', assistant: { id: 'u-wc-2', name: WORST_CASE_NAMES[1] } },
    ],
    declined: [
      { id: 'u-wc-3', name: WORST_CASE_NAMES[2], reason: 'Laboratuvar dersi' },
    ],
  },
  {
    id: 'ex-afternoon',
    courseCode: 'GMI 211',
    courseName: 'Termodinamik I',
    instructor: 'Doç. Dr. Ahmet Kaya',
    date: '2026-12-08T00:00:00.000Z',
    day: 'Salı',
    timeSlot: '14:00-16:00',
    classroom: 'B-204',
    requiredSupervisors: 2,
    notes: null,
    department: 'GMIM',
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
    supervisors: [
      { id: 'sup-3', assistantId: 'u-wc-1', status: 'pending', assistant: { id: 'u-wc-1', name: WORST_CASE_NAMES[0] } },
      { id: 'sup-4', assistantId: 'u-wc-4', status: 'accepted', assistant: { id: 'u-wc-4', name: WORST_CASE_NAMES[3] } },
    ],
    declined: [],
  },
  {
    id: 'ex-weekend',
    courseCode: 'MAK 316E',
    courseName: 'Isı Transferi',
    instructor: 'Dr. Öğr. Üyesi Selim Öz',
    date: '2026-12-12T00:00:00.000Z',
    day: 'Cumartesi',
    timeSlot: '10:00-12:00',
    classroom: 'A-202',
    requiredSupervisors: 1,
    notes: null,
    department: 'GMIM',
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
    supervisors: [
      { id: 'sup-5', assistantId: 'u-wc-1', status: 'accepted', assistant: { id: 'u-wc-1', name: WORST_CASE_NAMES[0] } },
    ],
    declined: [],
  },
]

const busyTasks = [
  {
    id: 't-wc-1',
    date: '2026-12-08T00:00:00.000Z',
    description: 'MÜDEK akreditasyon dosyası ve laboratuvar envanter raporu',
    status: 'approved',
    points: 4,
    source: 'external',
    assistant: { id: 'u-wc-1', name: WORST_CASE_NAMES[0] },
    category: { id: 'c-1', name: 'MÜDEK' },
  },
  {
    id: 't-wc-2',
    date: '2026-12-08T00:00:00.000Z',
    description: 'Bölüm kurulu tutanak hazırlığı',
    status: 'pending',
    points: 2,
    source: 'external',
    assistant: { id: 'u-wc-1', name: WORST_CASE_NAMES[0] },
    category: null,
  },
  {
    id: 't-wc-3',
    date: '2026-12-08T00:00:00.000Z',
    description: 'Staj dosyası kontrolü',
    status: 'approved',
    points: 2,
    source: 'external',
    assistant: { id: 'u-wc-5', name: WORST_CASE_NAMES[4] },
    category: null,
  },
  {
    id: 't-wc-4',
    date: '2026-12-08T00:00:00.000Z',
    description: 'Sınav evrakı teslimi',
    status: 'pending',
    points: 1,
    source: 'external',
    assistant: { id: 'u-wc-1', name: WORST_CASE_NAMES[0] },
    category: null,
  },
]

const busySchedule = [
  {
    id: 'w-wc-1',
    assistantId: 'u-wc-2',
    dayOfWeek: 2, // Salı
    timeSlot: '11:00-13:00',
    description: LONG_COURSE_NAME,
    assistant: { id: 'u-wc-2', name: WORST_CASE_NAMES[1] },
  },
  {
    id: 'w-wc-2',
    assistantId: 'u-wc-6',
    dayOfWeek: 2,
    timeSlot: '13:00-15:00',
    description: 'Gemi Yardımcı Makineleri Laboratuvarı',
    assistant: { id: 'u-wc-6', name: WORST_CASE_NAMES[5] },
  },
]

const routes = (overrides: Record<string, unknown> = {}) => ({
  'GET /api/exams': busyExams,
  'GET /api/weekly-schedule': busySchedule,
  'GET /api/calendar/tasks': busyTasks,
  'GET /api/points': points15,
  'GET /api/people': people15.map(({ id, name, role, isActive }) => ({ id, name, role, isActive })),
  'GET /api/categories': [],
  ...overrides,
})

describe('Takvim en kötü veri stres testleri (break-ui, E5-14)', () => {
  beforeEach(() => {
    vi.setSystemTime(new Date('2026-12-08T09:00:00Z'))
    screenOf(1440, true)
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })

  it('renders 15 people, 3+ items per cell (+N overflow), long names and long course title without losing accessible names', async () => {
    mockApi(routes())
    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar', search: 'date=2026-12-08' })

    const rows = document.querySelectorAll('tr[data-part="roster-row"]')
    expect(rows).toHaveLength(15)

    // First row is "Merve Gül Çıvgın" (rank 1, 0 puan, Görev yok) with 5 items on 2026-12-08 (2 exams + 3 tasks):
    // cell shows max 2 visible items + "+3" overflow.
    const merveRow = rows[0]
    expect(merveRow.textContent).toContain('Merve Gül Çıvgın')
    expect(merveRow.textContent).toContain('0 puan')
    expect(merveRow.textContent).toContain('Görev yok')

    // Second row is very long name with decimal points and "Bugün"
    expect(rows[1].textContent).toContain('Abdurrahman Çağrı Büyükkarakaya')
    expect(rows[1].textContent).toContain('125,5 puan')
    expect(rows[1].textContent).toContain('Bugün')

    // Third row is single-word name with 365 gün önce
    expect(rows[2].textContent).toContain('Ece')
    expect(rows[2].textContent).toContain('365 gün önce')

    const merveCells = merveRow.querySelectorAll('td[data-part="roster-cell"]')
    const tuesdayCell = merveCells[1] // Pzt=0, Sal=1
    const visibleItems = tuesdayCell.querySelectorAll('[data-part="roster-item"]')
    expect(visibleItems).toHaveLength(2)
    expect(tuesdayCell.querySelector('[data-part="roster-overflow"]')?.textContent).toBe('+3')

    // Long course title is preserved in title and accessible name on the grid item
    const longExamItem = visibleItems[0]
    expect(longExamItem.getAttribute('title')).toBe(`${LONG_COURSE_CODE} ${LONG_COURSE_NAME}`)
    expect(longExamItem.getAttribute('aria-label')).toBe(`${LONG_COURSE_CODE} ${LONG_COURSE_NAME}, kabul etti`)

    // Weekend item (Sat 2026-12-12) also carries full aria-label (critical at 1280–1439 px where item-label is hidden)
    const saturdayCell = merveCells[5]
    const weekendItem = saturdayCell.querySelector('[data-part="roster-item"]')
    expect(weekendItem).not.toBeNull()
    expect(weekendItem?.getAttribute('aria-label')).toBe('MAK 316E Isı Transferi, kabul etti')

    // Day panel shows full long course name, missing count, declined supervisor, and all 15 people in order
    const panel = document.querySelector<HTMLElement>('aside[data-part="roster-panel"]')!
    expect(panel).not.toBeNull()
    expect(getByRole('link', { name: `${LONG_COURSE_CODE} ${LONG_COURSE_NAME}`, within: panel })).toBeDefined()
    expect(panel.textContent).toContain('2 atandı · 4 gerekli')
    expect(panel.textContent).toContain('2 eksik')
    expect(panel.textContent).toContain('Ece')
    expect(panel.textContent).toContain('reddetti')
    expect(panel.textContent).toContain('2 sınav, 4 görev, 2 ders; 10 kişi boş')
    expect(panel.querySelectorAll('[data-slot="day-panel-person"]')).toHaveLength(15)
  })

  it('handles 3 items on the same day (+1 overflow) in week view', async () => {
    const threeItemsTasks = [busyTasks[0]] // Merve has 2 exams + 1 task = 3 items on 2026-12-08
    mockApi(routes({ 'GET /api/calendar/tasks': threeItemsTasks }))
    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar', search: 'date=2026-12-08' })

    const merveTueWeek = document.querySelectorAll('tr[data-part="roster-row"]')[0].querySelectorAll('td[data-part="roster-cell"]')[1]
    expect(merveTueWeek.querySelectorAll('[data-part="roster-item"]')).toHaveLength(2)
    expect(merveTueWeek.querySelector('[data-part="roster-overflow"]')?.textContent).toBe('+1')
  })

  it('handles 3 items (+1 overflow) across 28 days in month view with accessible chip labels', async () => {
    const threeItemsTasks = [busyTasks[0]]
    mockApi(routes({ 'GET /api/calendar/tasks': threeItemsTasks }))
    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar', search: 'date=2026-12-08&view=month' })

    expect(document.querySelectorAll('th[data-day]')).toHaveLength(28)
    const merveTueMonth = document.querySelectorAll('tr[data-part="roster-row"]')[0].querySelectorAll('td[data-part="roster-cell"]')[1]
    const monthChips = merveTueMonth.querySelectorAll('[data-part="roster-item"]')
    expect(monthChips).toHaveLength(2)
    expect(monthChips[0].querySelector('[data-slot="item-letter"]')?.textContent).toBe('S')
    expect(monthChips[0].getAttribute('aria-label')).toBe(`${LONG_COURSE_CODE} ${LONG_COURSE_NAME}, kabul etti`)
    expect(merveTueMonth.querySelector('[data-part="roster-overflow"]')?.textContent).toBe('+1')
  })

  it('preserves all-day and timed items for 15 people in day view', async () => {
    mockApi(routes())
    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar', search: 'date=2026-12-08&view=day' })

    expect(document.querySelectorAll('tr[data-part="roster-row"]')).toHaveLength(15)
    expect(document.querySelector('[data-slot="day-all-day-header"]')?.textContent).toBe('Tüm gün')
    const merveDayRow = document.querySelectorAll('tr[data-part="roster-row"]')[0]
    expect(merveDayRow.querySelectorAll('td[data-part="roster-cell"]')[0].textContent).toContain('MÜDEK akreditasyon dosyası')
  })

  it('handles an empty week across 15 people with accessible add labels and zero-work day panel', async () => {
    mockApi(routes({
      'GET /api/exams': [],
      'GET /api/weekly-schedule': [],
      'GET /api/calendar/tasks': [],
    }))
    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar', search: 'date=2026-12-08' })

    const rows = document.querySelectorAll('tr[data-part="roster-row"]')
    expect(rows).toHaveLength(15)
    // 15 people × 7 days = 105 empty cells
    expect(document.querySelectorAll('td[data-part="roster-cell"][data-empty="true"]')).toHaveLength(105)

    // Every empty cell button has an accessible name and covers the full cell without corner rounding.
    const grid = document.querySelector<HTMLElement>('[data-part="roster-viewport"]')!
    const merveEmptyBtn = getByRole('button', { name: 'Merve Gül Çıvgın için 8 Ara tarihine ekle', within: grid })
    expect(merveEmptyBtn).toBeDefined()
    expect(merveEmptyBtn.className.split(/\s+/)).toContain('absolute')
    expect(merveEmptyBtn.className.split(/\s+/)).toContain('inset-0')
    expect(merveEmptyBtn.className.split(/\s+/)).not.toContain('rounded-control')
    expect(getByRole('button', { name: 'Abdurrahman Çağrı Büyükkarakaya için 13 Ara tarihine ekle', within: grid })).toBeDefined()

    // All 15 person cells keep meta on a single line (points unshrunk, last task truncates).
    const metas = [...grid.querySelectorAll<HTMLElement>('[data-slot="person-meta"]')]
    expect(metas).toHaveLength(15)
    for (const meta of metas) {
      expect(meta.className.split(/\s+/)).toContain('flex-nowrap')
      const [pointsSpan, lastTaskSpan] = [...meta.querySelectorAll<HTMLElement>(':scope > span')]
      expect(pointsSpan.className.split(/\s+/)).toContain('shrink-0')
      expect(lastTaskSpan.className.split(/\s+/)).toContain('truncate')
    }

    const panel = document.querySelector<HTMLElement>('aside[data-part="roster-panel"]')!
    expect(panel.textContent).toContain('15 kişi boş')
    expect(panel.textContent).toContain('Bu gün iş yok')
    const freeLabels = [...panel.querySelectorAll('[data-slot="day-panel-person"]')].filter((el) => el.textContent?.includes('Boş'))
    expect(freeLabels).toHaveLength(15)
  })

  it('renders phone (390 px) worst case with 7-day strip, 15 people, long course title and bottom-sheet add menu', async () => {
    screenOf(390, false)
    mockApi(routes())
    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar', search: 'date=2026-12-08' })

    expect(document.querySelector('[data-part="roster-viewport"]')).toBeNull()
    const stripButtons = document.querySelectorAll('[data-part="day-strip"] button[data-day]')
    expect(stripButtons).toHaveLength(7)

    const panel = document.querySelector<HTMLElement>('aside[data-part="roster-panel"]')!
    expect(panel.textContent).toContain(`${LONG_COURSE_CODE} ${LONG_COURSE_NAME}`)
    expect(panel.querySelectorAll('[data-slot="day-panel-person"]')).toHaveLength(15)

    // Clicking Merve's row opens the cell add menu bottom sheet with both exams listed
    const merveBtn = getByRole('button', { name: 'Merve Gül Çıvgın için 8 Ara tarihine ekle', within: panel })
    await click(merveBtn)
    const dialog = document.querySelector<HTMLElement>('[role="dialog"]')!
    expect(dialog).not.toBeNull()
    expect(dialog.textContent).toContain('Merve Gül Çıvgın, 8 Aralık')
    expect(getByRole('button', { name: `Gözetmen ata: ${LONG_COURSE_CODE}`, within: dialog })).toBeDefined()
    expect(getByRole('button', { name: 'Gözetmen ata: GMI 211', within: dialog })).toBeDefined()
  })

  it('renders Ar.Gör month overflow (+N daha) cleanly', async () => {
    const arGorExams = [
      { ...busyExams[0], supervisors: [{ id: 'sup-1', assistantId: 'user-1', status: 'accepted', assistant: { id: 'user-1', name: WORST_CASE_NAMES[0] } }] },
      { ...busyExams[1], supervisors: [{ id: 'sup-3', assistantId: 'user-1', status: 'pending', assistant: { id: 'user-1', name: WORST_CASE_NAMES[0] } }] },
    ]
    const arGorTasks = busyTasks
      .filter((t) => t.assistant.id === 'u-wc-1')
      .map((t) => ({ ...t, assistant: { id: 'user-1', name: WORST_CASE_NAMES[0] } }))
    mockApi({
      'GET /api/exams': arGorExams,
      'GET /api/weekly-schedule': [],
      'GET /api/calendar/tasks': arGorTasks,
    })

    await renderScreen(<CalendarScreen />, {
      role: 'user',
      path: '/calendar',
      search: 'date=2026-12-08&view=month',
    })
    const cell = document.querySelector<HTMLElement>('[data-cell="2026-12-08"]')!
    expect(cell.querySelectorAll('[data-part="event-block"]')).toHaveLength(3)
    expect(cell.textContent).toContain('+2 daha')
  })

  it('renders Ar.Gör empty day view cleanly', async () => {
    mockApi({
      'GET /api/exams': [],
      'GET /api/weekly-schedule': [],
      'GET /api/calendar/tasks': [],
    })
    await renderScreen(<CalendarScreen />, {
      role: 'user',
      path: '/calendar',
      search: 'date=2026-12-08&view=day',
    })
    expect(pageText()).toContain('Bu gün iş yok')
    expect(pageText()).toContain('Bu hafta önümde')
  })
})
