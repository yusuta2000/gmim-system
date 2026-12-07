import { describe, expect, it } from 'vitest'
import { CalendarScreen } from '@/features/calendar/components/calendar-screen'
import { EXAM_GMI_211, EXAM_GMI_211_FOR_CAN } from '@/test/fixtures'
import { findButton, mockApi, nav, pageText, renderScreen } from '@/test/screen'

const people = [
  { id: 'u-emre', name: 'Emre Aydın', role: 'user', isActive: true },
]
const schedule = [
  { id: 'w-1', assistantId: 'u-emre', dayOfWeek: 2, timeSlot: '10:00-12:00', description: 'GMI 105 laboratuvar', assistant: { id: 'u-emre', name: 'Emre Aydın' } },
]
const routes = (exams: unknown, extra: Record<string, unknown> = {}) => ({
  'GET /api/exams': exams,
  'GET /api/weekly-schedule': schedule,
  'GET /api/people': people,
  'GET /api/calendar/tasks': [],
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
