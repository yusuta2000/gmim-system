import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { NOTIFICATIONS_FOCUS, NotificationPanel } from '@/components/app-shell/notification-panel'
import { notificationHref } from '@/components/app-shell/notification-link'
import { OpenRecordHost } from '@/components/entity/open-record-host'
import { RecordNavigationSession, useCameFrom } from '@/components/entity/record-navigation-context'
import { CalendarScreen } from '@/features/calendar/components/calendar-screen'
import { TaskRecord } from '@/features/tasks/components/task-record-page'
import type { NotificationItem } from '@/features/notifications/types'
import { EXAM_GMI_211, EXAM_GMI_211_FOR_CAN } from '@/test/fixtures'
import { click, findLink, flush, getByRole, mockApi, nav, press, queryAllByRole, renderScreen, useScreenHistory } from '@/test/screen'

// ADR-0029: a record opens in the screen it was opened from, and close, the back link and browser Back all return
// there (madde 1, 4). Bilet 02: G4 bildirim zili, G21 görevden sınav (telefon), G26 takvim kartı (telefon).

// The side-by-side threshold (ADR-0024 madde 8) can change while a record is open: listeners hear it.
const listeners = new Set<() => void>()
let fine = true
function pointer(value: boolean) {
  fine = value
  vi.stubGlobal('matchMedia', (query: string) => ({
    get matches() { return fine }, media: query,
    addEventListener: (_: string, listener: () => void) => listeners.add(listener),
    removeEventListener: (_: string, listener: () => void) => listeners.delete(listener),
  }))
}
afterEach(() => { listeners.clear(); vi.unstubAllGlobals() })

const examRoutes = (exam: unknown) => ({
  'GET /api/exams/exam-211': exam, 'GET /api/weekly-schedule': [], 'GET /api/people': [], 'GET /api/categories': [],
  'GET /api/exams': [exam], 'GET /api/exam-supervisors': [], 'GET /api/calendar/tasks': [],
})

const examNotice: NotificationItem = {
  id: 'n1', title: 'Sınav Bilgisi Değişti', message: 'GMI 211 sınavının saati değişti.', type: 'warning', isRead: true,
  relatedId: 'exam-211', createdAt: '2026-12-06T09:00:00.000Z',
}

function Bell() {
  const [open, setOpen] = useState(false)
  return (
    <NotificationPanel
      // The bell as the toolbar draws it: the opener focus goes back to (ADR-0029 madde 6).
      trigger={<button type="button" data-record-focus={NOTIFICATIONS_FOCUS}>Bildirimler</button>}
      open={open}
      onOpenChange={setOpen}
      state={{ kind: 'ready', items: [examNotice] }}
      hrefFor={(item) => notificationHref(item, 'user')}
      onPress={() => setOpen(false)}
      unreadCount={0}
      onMarkAllRead={() => undefined}
      markingAll={false}
    />
  )
}

function Inbox() {
  useScreenHistory()
  return <OpenRecordHost><main><h1>Gelen kutusu</h1><Bell /></main></OpenRecordHost>
}

async function openFromBell() {
  await click(getByRole('button', { name: 'Bildirimler' }))
  await flush()
  const row = findLink(/GMI 211 sınavının saati değişti/)!
  expect(row.getAttribute('href')).toBe('/dashboard?acik=exam:exam-211')
  await click(row)
  await flush()
  await flush()
}

describe('G4: bildirim zilinden açılan kayıt bulunulan ekrana döner', () => {
  it('opens in the Gelen kutusu beside it on desktop, and closing returns there', async () => {
    pointer(true)
    mockApi(examRoutes(EXAM_GMI_211_FOR_CAN))
    await renderScreen(<Inbox />, { path: '/dashboard' })
    await openFromBell()

    expect(nav.pathname).toBe('/dashboard')
    expect(nav.search).toBe('acik=exam:exam-211')
    expect(getByRole('complementary', { name: 'Kayıt: GMI 211 Termodinamik I' })).toBeTruthy()
    await press('Paneli kapat (Esc)')
    await vi.waitFor(() => expect(nav.search).toBe(''))
    expect(nav.pathname).toBe('/dashboard')
    // The notification row is gone with the closed panel; focus goes back to the bell that opened it.
    await vi.waitFor(() => expect(document.activeElement).toBe(getByRole('button', { name: 'Bildirimler' })))
  })

  it('on a phone is the page under the Gelen kutusu, "‹ Gelen kutusu" goes back there', async () => {
    pointer(false)
    mockApi(examRoutes(EXAM_GMI_211_FOR_CAN))
    await renderScreen(<Inbox />, { path: '/dashboard' })
    await openFromBell()

    expect(nav.pathname).toBe('/dashboard')
    expect(getByRole('heading', { name: 'GMI 211 Termodinamik I' })).toBeTruthy()
    const back = findLink('Gelen kutusu')!
    expect(back.getAttribute('href')).toBe('/dashboard')
    await click(back)
    await vi.waitFor(() => expect(nav.search).toBe(''))
    expect(nav.pathname).toBe('/dashboard')
    await vi.waitFor(() => expect(document.activeElement).toBe(getByRole('button', { name: 'Bildirimler' })))
  })
})

describe('G21: görev kaydından sınav (telefon) göreve döner', () => {
  const task = {
    id: 't1', description: 'GMI 211 final sınavı gözetmenliği', status: 'approved', points: 4, date: '2026-12-08T00:00:00.000Z',
    source: 'auto_assigned', assistant: { id: 'u-emre', name: 'Emre Aydın' }, assignedBy: null,
    exam: { id: 'exam-211', courseCode: 'GMI 211', courseName: 'Termodinamik I', date: '2026-12-08T00:00:00.000Z', timeSlot: '10:00-12:00', classroom: 'D-101' },
  }
  function Tasks() {
    useScreenHistory()
    const id = nav.pathname.split('/')[2]
    return <OpenRecordHost><main><TaskRecord id={id} /></main></OpenRecordHost>
  }

  it('opens the exam on the task page and "‹ görevin adı" returns to the task', async () => {
    pointer(false)
    mockApi({ ...examRoutes(EXAM_GMI_211), 'GET /api/tasks/t1': task })
    await renderScreen(<Tasks />, { role: 'admin', path: '/tasks/t1' })
    const exam = findLink('GMI 211 Termodinamik I')!
    expect(exam.getAttribute('href')).toBe('/tasks/t1?acik=exam:exam-211')
    await click(exam)
    await flush()
    await flush()

    expect(nav.pathname).toBe('/tasks/t1')
    expect(nav.search).toBe('acik=exam:exam-211')
    expect(getByRole('heading', { name: 'GMI 211 Termodinamik I' })).toBeTruthy()
    const back = findLink(task.description)!
    await click(back)
    await vi.waitFor(() => expect(nav.search).toBe(''))
    expect(nav.pathname).toBe('/tasks/t1')
    await flush()
    expect(document.activeElement?.textContent).toBe('GMI 211 Termodinamik I')
  })
})

describe('G26: takvim kartından sınav (telefon) aynı tarihe, görünüme ve olaya döner', () => {
  function Calendar() {
    useScreenHistory()
    return <OpenRecordHost><main><CalendarScreen /></main></OpenRecordHost>
  }

  it('opens the exam under the Takvim and "‹ Takvim" keeps the date and view', async () => {
    pointer(false)
    mockApi(examRoutes(EXAM_GMI_211_FOR_CAN))
    await renderScreen(<Calendar />, { path: '/calendar', search: 'date=2026-12-08&view=month' })
    const chip = document.querySelector<HTMLButtonElement>('[data-layout="phone"] [data-part="event-block"]')!
    await click(chip)
    await flush()
    const open = findLink('Aç')!
    expect(open.getAttribute('href')).toBe('/calendar?date=2026-12-08&view=month&acik=exam:exam-211')
    await click(open)
    await flush()
    await flush()

    expect(nav.pathname).toBe('/calendar')
    expect(getByRole('heading', { name: 'GMI 211 Termodinamik I' })).toBeTruthy()
    const back = findLink('Takvim')!
    expect(back.getAttribute('href')).toBe('/calendar?date=2026-12-08&view=month')
    await click(back)
    await vi.waitFor(() => expect(nav.search).toBe('date=2026-12-08&view=month'))
    await flush()
    expect(document.activeElement).toBe(document.querySelector('[data-layout="phone"] [data-part="event-block"]'))
  })
})

describe('Eşik geçişi (ADR-0029 madde 2): açık kayıt korunur, yalnız kabı değişir', () => {
  it('keeps the open record when the window narrows past the threshold', async () => {
    pointer(true)
    mockApi(examRoutes(EXAM_GMI_211_FOR_CAN))
    await renderScreen(<OpenRecordHost><main><h1>Gelen kutusu</h1></main></OpenRecordHost>, { path: '/dashboard', search: 'acik=exam:exam-211' })
    expect(getByRole('complementary', { name: 'Kayıt: GMI 211 Termodinamik I' })).toBeTruthy()

    fine = false
    for (const listener of listeners) listener()
    await flush()
    expect(queryAllByRole('complementary')).toEqual([])
    expect(getByRole('heading', { name: 'GMI 211 Termodinamik I' })).toBeTruthy()
    expect(findLink('Gelen kutusu')?.getAttribute('href')).toBe('/dashboard')
  })
})

describe('Bulunamayan açık kayıt (ADR-0029 madde 6)', () => {
  it('says not found and its way back keeps the screen selection', async () => {
    pointer(true)
    mockApi({ 'GET /api/exams/gone': () => new Response(JSON.stringify({ error: 'NOT_FOUND' }), { status: 404 }) })
    await renderScreen(<OpenRecordHost><main /></OpenRecordHost>, { path: '/calendar', search: 'date=2026-12-08&acik=exam:gone' })
    expect(document.body.textContent).toContain('Sınav bulunamadı')
    expect(findLink('Kaydı kapat')?.getAttribute('href')).toBe('/calendar?date=2026-12-08')
  })
})

// Bilet 02: the second way back (Hesap and record pages) is kept by the navigation session, not by the shell.
describe('Önceki sayfa oturumda', () => {
  it('remembers the screen the person left for Hesap', async () => {
    function Account() {
      return <p>Hesap, önceki: {useCameFrom('/account')}</p>
    }
    function Shell() {
      useScreenHistory()
      return <RecordNavigationSession>{nav.pathname === '/account' ? <Account /> : <button type="button" onClick={() => nav.push('/account')}>Hesap</button>}</RecordNavigationSession>
    }
    await renderScreen(<Shell />, { path: '/tasks', search: 'status=assigned' })
    await click(getByRole('button', { name: 'Hesap' }))
    await flush()
    expect(document.body.textContent).toContain('Hesap, önceki: /tasks?status=assigned')
  })
})
