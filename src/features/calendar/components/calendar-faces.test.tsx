import { describe, expect, it } from 'vitest'
import { OpenRecordHost } from '@/components/entity/open-record-host'
import { CalendarScreen } from '@/features/calendar/components/calendar-screen'
import { EXAM_GMI_211, EXAM_GMI_211_FOR_CAN, EXAM_MAT_103 } from '@/test/fixtures'
import { click } from '@/test/render'
import { byLabel, findButton, flush, getByRole, headings, mockApi, nav, pageText, press, queryAllByRole, renderScreen, sent, useScreenHistory } from '@/test/screen'

const people = [
  { id: 'u-emre', name: 'Emre Aydın', role: 'user', isActive: true },
]
const schedule = [
  { id: 'w-1', assistantId: 'u-emre', dayOfWeek: 2, timeSlot: '10:00-12:00', description: 'GMI 105 laboratuvar', assistant: { id: 'u-emre', name: 'Emre Aydın' } },
  { id: 'w-admin', assistantId: 'admin-1', dayOfWeek: 3, timeSlot: '14:00-16:00', description: 'GMI 301 ders', assistant: { id: 'admin-1', name: 'Zeynep Arslan' } },
]
const routes = (exams: unknown, extra: Record<string, unknown> = {}) => ({
  'GET /api/exams': exams,
  'GET /api/weekly-schedule': schedule,
  'GET /api/people': people,
  'GET /api/calendar/tasks': [],
  'GET /api/categories': [{ id: 'cat-1', name: 'MÜDEK', points: 3, isActive: true }],
  'GET /api/points': { people: [], summary: { equalShare: 0, activeCount: 0, totalPoints: 0 }, period: null },
  ...extra,
})

describe('calendar faces and legacy address handling (E5-01)', () => {
  it('redirects legacy view=list to view=day while preserving other params', async () => {
    mockApi(routes([EXAM_GMI_211], {
      'GET /api/people/u-emre/summary': { id: 'u-emre', name: 'Emre Aydın', totalPoints: 24 },
    }))
    await renderScreen(<CalendarScreen />, {
      role: 'admin',
      path: '/calendar',
      search: 'date=2026-12-08&view=list&person=u-emre',
    })

    expect(nav.replace).toHaveBeenCalledWith('/calendar?date=2026-12-08&view=day&person=u-emre')
  })

  it('opens day view directly with view=day without redirecting', async () => {
    mockApi(routes([EXAM_GMI_211_FOR_CAN]))
    await renderScreen(<CalendarScreen />, {
      role: 'user',
      path: '/calendar',
      search: 'date=2026-12-08&view=day',
    })

    expect(nav.replace).not.toHaveBeenCalled()
    expect(document.querySelector('[data-layout="desktop"]')?.textContent).toContain('GMI 211 Termodinamik I')
  })

  it('renders the bolum face for a manager and shows Bölüm in the switcher', async () => {
    mockApi(routes([EXAM_GMI_211]))
    await renderScreen(<CalendarScreen />, {
      role: 'admin',
      path: '/calendar',
      search: 'date=2026-12-08&yuz=bolum',
    })

    expect(document.querySelector('[data-face="bolum"]')).not.toBeNull()
    expect(findButton('Bölüm')?.getAttribute('aria-pressed')).toBe('true')
  })

  it('keeps an Ar.Gör on the benim face even when yuz=bolum is in the URL', async () => {
    mockApi(routes([EXAM_GMI_211_FOR_CAN]))
    await renderScreen(<CalendarScreen />, {
      role: 'user',
      path: '/calendar',
      search: 'date=2026-12-08&yuz=bolum',
    })

    expect(document.querySelector('[data-face="bolum"]')).toBeNull()
    expect(document.querySelector('[data-face="benim"]')).not.toBeNull()
    expect(document.querySelector('[data-layout="desktop"]')?.textContent).toContain('GMI 211')
  })

  it('renders the kisi face for a manager when person= is set, even alongside yuz=bolum', async () => {
    mockApi(routes([EXAM_GMI_211], {
      'GET /api/people/u-emre/summary': { id: 'u-emre', name: 'Emre Aydın', totalPoints: 24 },
    }))
    await renderScreen(<CalendarScreen />, {
      role: 'admin',
      path: '/calendar',
      search: 'date=2026-12-08&person=u-emre&yuz=bolum',
    })

    expect(document.querySelector('[data-face="kisi"]')).not.toBeNull()
    expect(pageText()).toContain('Emre Aydın: bu ay 1 gözetmenlik, görev yok, toplam 24 puan.')
  })

  it('keeps legacy domain=schedule working without entering a face', async () => {
    mockApi(routes([]))
    await renderScreen(<CalendarScreen />, {
      role: 'admin',
      path: '/calendar',
      search: 'domain=schedule',
    })

    expect(pageText()).toContain('GMI 105 laboratuvar')
    expect(document.querySelector('[data-face]')).toBeNull()
  })
})

describe('Benim, Kişi and Ar.Gör calendar (E5-10)', () => {
  it('opens Ar.Gör in Hafta view by default with Görev bildir primary button', async () => {
    mockApi(routes([EXAM_GMI_211_FOR_CAN]))
    await renderScreen(<CalendarScreen />, {
      role: 'user',
      path: '/calendar',
      search: 'date=2026-12-08',
    })

    expect(findButton('Hafta')?.getAttribute('aria-pressed')).toBe('true')
    const primary = findButton('Görev bildir')
    expect(primary).toBeDefined()
    expect(primary!.closest('header')).not.toBeNull()

    await press('Görev bildir')
    expect(headings()).toContain('Görev bildir')
  })

  it('opens TaskCompose with the clicked day prefilled when Ar.Gör clicks an empty hour slot', async () => {
    mockApi(routes([EXAM_GMI_211_FOR_CAN]))
    await renderScreen(<CalendarScreen />, {
      role: 'user',
      path: '/calendar',
      search: 'date=2026-12-08',
    })

    const slot = document.querySelector<HTMLButtonElement>('[data-layout="desktop"] [data-empty-slot="2026-12-10T11:00"]')!
    expect(slot).not.toBeNull()
    await click(slot)

    expect(document.querySelector('[data-part="task-compose"]')).not.toBeNull()
    expect((byLabel('Tarih') as HTMLInputElement).value).toBe('2026-12-10')
  })

  it('hides other people tasks/lessons and missing counts from Ar.Gör while showing own exam co-supervisors (ADR-0002)', async () => {
    const ownWithCo = {
      ...EXAM_GMI_211_FOR_CAN,
      coSupervisors: [{ id: 'u-emre', name: 'Emre Aydın' }],
    }
    const otherTask = {
      id: 'task-other',
      date: '2026-12-09T00:00:00.000Z',
      description: 'Başkasının gizli görevi',
      status: 'approved',
      points: 5,
      source: 'auto_assigned',
      assistant: { id: 'u-emre', name: 'Emre Aydın' },
      category: null,
    }
    mockApi(routes([ownWithCo], { 'GET /api/calendar/tasks': [otherTask] }))
    await renderScreen(<CalendarScreen />, {
      role: 'user',
      path: '/calendar',
      search: 'date=2026-12-08',
    })

    const desktop = document.querySelector('[data-layout="desktop"]')!
    expect(desktop.textContent).not.toContain('GMI 105 laboratuvar')
    expect(desktop.textContent).not.toContain('eksik')
    expect(desktop.textContent).not.toContain('Başkasının gizli görevi')

    const examBlock = desktop.querySelector<HTMLElement>('[data-part="event-block"][data-kind="exam"]')!
    await click(examBlock)
    const card = document.querySelector('[data-part="event-card"]')!
    expect(card.textContent).toContain('2 atandı · 4 gerekli')
    expect(card.textContent).toContain('Emre Aydın')
  })

  it('shows only manager own exams, tasks and lessons on Benim face with no Kimin takvimi dropdown', async () => {
    const adminExam = {
      ...EXAM_GMI_211,
      id: 'exam-admin',
      courseCode: 'GMI 401',
      courseName: 'Makine Dinamiği',
      supervisors: [
        { id: 's-admin', examId: 'exam-admin', assistantId: 'admin-1', status: 'accepted', assistant: { id: 'admin-1', name: 'Zeynep Arslan' } },
      ],
    }
    mockApi(routes([adminExam, EXAM_MAT_103], {
      'GET /api/calendar/tasks': [
        { id: 't-admin', date: '2026-12-09T00:00:00.000Z', description: 'Kendi görevim', status: 'approved', points: 2, source: 'auto_assigned', assistant: { id: 'admin-1', name: 'Zeynep Arslan' }, category: null },
      ],
    }))
    await renderScreen(<CalendarScreen />, {
      role: 'admin',
      path: '/calendar',
      search: 'date=2026-12-08&yuz=benim',
    })

    expect(findButton('Hafta')?.getAttribute('aria-pressed')).toBe('true')
    expect(pageText()).not.toContain('Kimin takvimi')
    const desktop = document.querySelector('[data-layout="desktop"]')!
    expect(desktop.textContent).toContain('GMI 401')
    expect(desktop.textContent).toContain('Kendi görevim')
    expect(desktop.textContent).toContain('GMI 301 ders')
    expect(desktop.textContent).not.toContain('MAT 103')
    expect(desktop.textContent).not.toContain('GMI 105 laboratuvar')
    expect(sent('GET', '/api/calendar/tasks').every((call) => call.query.get('assistantId') === 'admin-1')).toBe(true)
  })
})

describe('Program dersini takvimden silme (E5-12, olay kartı)', () => {
  it('allows a manager to delete a lesson from its event card via Menu and DecisionDialog', async () => {
    let currentSchedule = [...schedule]
    mockApi({
      ...routes([]),
      'GET /api/weekly-schedule': () => currentSchedule,
      'DELETE /api/weekly-schedule': ({ query }: { query: URLSearchParams }) => {
        const id = query.get('id')
        currentSchedule = currentSchedule.filter((entry) => entry.id !== id)
        return { message: 'Program silindi' }
      },
    })
    await renderScreen(<CalendarScreen />, {
      role: 'admin',
      path: '/calendar',
      search: 'date=2026-12-08&yuz=benim',
    })

    const desktop = document.querySelector('[data-layout="desktop"]')!
    const lessonBlock = desktop.querySelector<HTMLElement>('[data-part="event-block"][data-kind="lesson"]')!
    expect(lessonBlock).not.toBeNull()
    await click(lessonBlock)

    const menuTrigger = byLabel<HTMLButtonElement>('Ders işlemleri')
    expect(menuTrigger).toBeDefined()
    await click(menuTrigger)
    await flush()

    await click(getByRole('menuitem', { name: 'Dersi sil' }))
    await flush()
    expect(headings()).toContain('Bu ders programdan silinsin mi?')

    await press('Sil')
    expect(sent('DELETE', '/api/weekly-schedule').map((call) => call.query.get('id'))).toEqual(['w-admin'])
    expect(desktop.textContent).not.toContain('GMI 301 ders')
  })

  it('does not show Dersi sil in the lesson event card for an Ar.Gör', async () => {
    const ownSchedule = [
      { id: 'w-can', assistantId: 'user-1', dayOfWeek: 3, timeSlot: '14:00-16:00', description: 'GMI 204 ders', assistant: { id: 'user-1', name: 'Can Yılmaz' } },
    ]
    mockApi(routes([], { 'GET /api/weekly-schedule': ownSchedule }))
    await renderScreen(<CalendarScreen />, {
      role: 'user',
      path: '/calendar',
      search: 'date=2026-12-08',
    })

    const desktop = document.querySelector('[data-layout="desktop"]')!
    const lessonBlock = desktop.querySelector<HTMLElement>('[data-part="event-block"][data-kind="lesson"]')!
    await click(lessonBlock)

    const card = document.querySelector('[data-part="event-card"]')!
    expect(card.textContent).toContain('GMI 204 ders')
    expect(document.querySelector('[aria-label="Ders işlemleri"]')).toBeNull()
    expect(pageText()).not.toContain('Dersi sil')
  })
})

describe('Ar.Gör ve Benim telefon takvimi (E5-13)', () => {
  it('shows a 7-day strip with today and tomorrow work, and opens exam directly as full-page record with no EventSheet', async () => {
    const tomorrowTask = {
      id: 'task-tom',
      date: '2026-12-09T00:00:00.000Z',
      description: 'Laboratuvar kontrolü',
      status: 'pending',
      points: 2,
      source: 'external',
      assistant: { id: 'user-1', name: 'Can Yılmaz' },
      category: null,
    }
    mockApi(routes([EXAM_GMI_211_FOR_CAN], {
      'GET /api/calendar/tasks': [tomorrowTask],
      'GET /api/exams/exam-211': EXAM_GMI_211_FOR_CAN,
    }))
    function Host() {
      useScreenHistory()
      return <OpenRecordHost><main><CalendarScreen /></main></OpenRecordHost>
    }
    await renderScreen(<Host />, {
      role: 'user',
      path: '/calendar',
      search: 'date=2026-12-08',
    })

    const phone = document.querySelector<HTMLElement>('[data-layout="phone"]')!
    expect(phone.querySelector('[data-part="day-strip"]')?.querySelectorAll('[data-day]')).toHaveLength(7)
    const sections = [...phone.querySelectorAll('section')]
    expect(sections).toHaveLength(2)
    expect(sections[0].querySelector('h3')?.textContent).toBe('8 Aralık Salı')
    expect(sections[0].textContent).toContain('GMI 211 Termodinamik I')
    expect(sections[1].querySelector('h3')?.textContent).toBe('9 Aralık Çarşamba')
    expect(sections[1].textContent).toContain('Laboratuvar kontrolü')

    // Tapping an exam opens it directly as a full-page record inside Takvim (no EventSheet).
    const examLink = sections[0].querySelector<HTMLAnchorElement>('a[data-part="event-block"]')!
    expect(examLink).not.toBeNull()
    await click(examLink)
    await flush()
    await flush()

    expect(document.querySelector('[data-sheet]')).toBeNull()
    expect(document.querySelector('[data-part="event-card"]')).toBeNull()
    expect(document.querySelector('[data-part="record-page"]')).not.toBeNull()
    expect(queryAllByRole('complementary')).toEqual([])
    expect(nav.pathname).toBe('/calendar')
    expect(nav.search).toContain('acik=exam:exam-211')
  })

  it('keeps Dersi sil menu on manager Benim phone lesson rows without opening a record or sheet', async () => {
    let currentSchedule = [...schedule]
    mockApi({
      ...routes([]),
      'GET /api/weekly-schedule': () => currentSchedule,
      'DELETE /api/weekly-schedule': ({ query }: { query: URLSearchParams }) => {
        const id = query.get('id')
        currentSchedule = currentSchedule.filter((entry) => entry.id !== id)
        return { message: 'Program silindi' }
      },
    })
    await renderScreen(<CalendarScreen />, {
      role: 'admin',
      path: '/calendar',
      search: 'date=2026-12-08&yuz=benim',
    })

    const phone = document.querySelector<HTMLElement>('[data-layout="phone"]')!
    // 2026-12-09 (tomorrow) is Wednesday (dayOfWeek 3) -> admin lesson w-admin.
    const tomorrowSection = phone.querySelector<HTMLElement>('[data-phone-day="2026-12-09"]')!
    expect(tomorrowSection.textContent).toContain('GMI 301 ders')
    const lessonBlock = tomorrowSection.querySelector<HTMLElement>('[data-part="event-block"][data-kind="lesson"]')!
    expect(lessonBlock.tagName).toBe('DIV')

    const menuTrigger = getByRole('button', { name: 'Ders işlemleri', within: tomorrowSection })
    expect(menuTrigger).toBeDefined()
    await click(menuTrigger)
    await flush()

    await click(getByRole('menuitem', { name: 'Dersi sil' }))
    await flush()
    expect(headings()).toContain('Bu ders programdan silinsin mi?')

    await press('Sil')
    expect(sent('DELETE', '/api/weekly-schedule').map((call) => call.query.get('id'))).toEqual(['w-admin'])
    expect(phone.textContent).not.toContain('GMI 301 ders')
  })
})
