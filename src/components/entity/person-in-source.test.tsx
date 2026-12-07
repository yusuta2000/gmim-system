import { afterEach, describe, expect, it, vi } from 'vitest'
import { OpenRecordHost } from '@/components/entity/open-record-host'
import { getNavigationItems, isCurrentPath } from '@/components/navigation/nav-config'
import { ApprovalsScreen } from '@/features/approvals/components/approvals-screen'
import { LessonCardBody, TaskCardBody } from '@/features/calendar/components/event-card'
import { ExamRecordPage } from '@/features/calendar/components/exam-record'
import { InboxManager } from '@/features/dashboard/components/inbox-manager'
import { TaskRecord } from '@/features/tasks/components/task-record-page'
import { dashboardManager, EXAM_GMI_211, exam } from '@/test/fixtures'
import { click, findLink, flush, getByRole, mockApi, nav, queryAllByRole, renderScreen, userOf, useScreenHistory, type Role } from '@/test/screen'

// E3.5 bilet 04 (ADR-0029 madde 1, 2, 9): a person's name pressed in Gelen kutusu, Onaylar, a task's page, an exam's
// record or a calendar card opens the person in that screen. The menu stays; the way back names the source; closing
// gives back the place, the selection and focus. G5, G14, G19, G20, G27, G28, G29.

function pointer(fine: boolean) {
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: fine, media: query, addEventListener: () => {}, removeEventListener: () => {} }))
}
afterEach(() => vi.unstubAllGlobals())

// The selected menu item is the one whose screen the address is on.
const menu = (role: Role) => getNavigationItems(userOf(role)).find((item) => isCurrentPath(nav.pathname, item.href))?.label
const summary = (id: string, name: string) => ({ id, name, totalPoints: 8, rank: 1, total: 10, deviation: -3.8, periodTaskCount: 0, lastTaskDate: null })
const emre = summary('u-emre', 'Emre Aydın')
// A manager's person record asks for the person's tasks of the term.
const period = { 'GET /api/tasks': { items: [], page: 1, pageSize: 50, total: 0, totalPages: 1, kip: 'kisi', donemAcik: true, aralik: { from: null, to: null }, onayliSayi: 0 } }
const address = () => `${window.location.pathname}${window.location.search}`
const panel = (name: string) => getByRole('complementary', { name: `Kayıt: ${name}` })
const recordPage = () => document.querySelector<HTMLElement>('[data-part="record-page"]')

async function settle() {
  await flush()
  await flush()
}

describe('G5: Gelen kutusunda kişi adı', () => {
  function Inbox() {
    useScreenHistory()
    return <OpenRecordHost><main><h1>Gelen kutusu</h1><InboxManager data={dashboardManager as Extract<typeof dashboardManager, { kind: 'manager' }>} /></main></OpenRecordHost>
  }
  const routes = { ...period, 'GET /api/people/u-emre/summary': emre }

  it('opens the person in the preview container beside the inbox; closing returns focus to the name', async () => {
    pointer(true)
    mockApi(routes)
    await renderScreen(<Inbox />, { role: 'admin', path: '/dashboard' })
    const name = findLink(/Emre Aydın/)!
    expect(name.getAttribute('href')).toBe('/dashboard?acik=person:u-emre')
    await click(name)
    await settle()

    expect(nav.pathname).toBe('/dashboard')
    expect(menu('admin')).toBe('Gelen kutusu')
    await vi.waitFor(() => expect(panel('Emre Aydın')).toBeTruthy())
    await click(getByRole('button', { name: 'Paneli kapat (Esc)' }))
    await vi.waitFor(() => expect(nav.search).toBe(''))
    await settle()
    expect(document.activeElement).toBe(findLink(/Emre Aydın/))
  })

  it('on a phone is the page under the Gelen kutusu, "‹ Gelen kutusu" goes back', async () => {
    pointer(false)
    mockApi(routes)
    await renderScreen(<Inbox />, { role: 'admin', path: '/dashboard' })
    await click(findLink(/Emre Aydın/)!)
    await settle()

    expect(nav.pathname).toBe('/dashboard')
    await vi.waitFor(() => expect(getByRole('heading', { name: 'Emre Aydın' })).toBeTruthy())
    const back = findLink('Gelen kutusu')!
    expect(back.getAttribute('href')).toBe('/dashboard')
    await click(back)
    await vi.waitFor(() => expect(nav.search).toBe(''))
  })
})

describe('G14: Onaylar kaydında kişi adı', () => {
  const notice = {
    id: 'task-erasmus', description: 'Erasmus+ başvurularının ön değerlendirmesi', date: '2026-11-26T00:00:00.000Z', points: 0, hoursWorked: null, notes: null,
    assistant: { id: 'u-elif', name: 'Elif Şahin' }, category: null,
  }
  const routes = {
    'GET /api/approve-task': [notice], 'GET /api/pending-duty': [],
    ...period,
    'GET /api/tasks/task-erasmus': { ...notice, status: 'pending', source: 'manual', rejectionReason: null, assignedBy: null, exam: null, department: 'GMIM', consequence: null },
    'GET /api/people/u-elif/summary': summary('u-elif', 'Elif Şahin'),
  }
  function Queue() {
    useScreenHistory()
    return <OpenRecordHost><main><ApprovalsScreen /></main></OpenRecordHost>
  }
  const source = '/management/approvals?kayit=task:task-erasmus'

  it('opens the person in the queue pane under "‹ Elif Şahin\'in bildirimi", which returns to the notification', async () => {
    windowOf(1440, 'fine')
    mockApi(routes)
    await renderScreen(<Queue />, { role: 'admin', path: '/management/approvals', search: 'kayit=task:task-erasmus' })
    // The pane is named for what it holds, so a screen reader landing in it knows it is a person now.
    const pane = () => queryAllByRole('region').find((region) => ['Seçili bildirim', 'Kişi kaydı'].includes(region.getAttribute('aria-label') ?? ''))!
    const name = await vi.waitFor(() => getByRole('link', { name: 'Elif Şahin', within: pane() }))
    expect(name.getAttribute('href')).toBe(`${source}&acik=person:u-elif`)
    await click(name)
    await settle()

    expect(nav.pathname).toBe('/management/approvals')
    expect(menu('admin')).toBe('Onaylar')
    await vi.waitFor(() => expect(getByRole('heading', { name: 'Elif Şahin', within: pane() })).toBeTruthy())
    expect(pane().getAttribute('aria-label')).toBe('Kişi kaydı')
    // The notification's decision belongs to the notification, not to the person.
    expect(queryAllByRole('button', { name: 'Onayla' })).toEqual([])
    expect(document.activeElement).toBe(getByRole('heading', { name: 'Elif Şahin', within: pane() }))
    const back = getByRole('link', { name: "Elif Şahin'in bildirimi", within: pane() })
    expect(back.getAttribute('href')).toBe(source)

    await click(back)
    await vi.waitFor(() => expect(address()).toBe(source))
    await vi.waitFor(() => expect(pane().querySelector('h2')?.textContent).toBe(notice.description))
    expect(pane().getAttribute('aria-label')).toBe('Seçili bildirim')
    await vi.waitFor(() => expect(document.activeElement).toBe(getByRole('link', { name: 'Elif Şahin', within: pane() })))
  })

  it('on a phone is a page under Onaylar with the same way back', async () => {
    windowOf(390, 'coarse')
    mockApi(routes)
    await renderScreen(<Queue />, { role: 'admin', path: '/management/approvals', search: 'kayit=task:task-erasmus' })
    await click(await vi.waitFor(() => getByRole('link', { name: 'Elif Şahin' })))
    await settle()

    expect(nav.pathname).toBe('/management/approvals')
    await vi.waitFor(() => expect(getByRole('heading', { name: 'Elif Şahin' })).toBeTruthy())
    const back = getByRole('link', { name: "Elif Şahin'in bildirimi" })
    expect(back.getAttribute('href')).toBe(source)
    await click(back)
    await vi.waitFor(() => expect(address()).toBe(source))
  })
})

describe('G19, G20: görev sayfasında Kişi ve Atayan', () => {
  const task = {
    id: 't1', description: 'Staj defteri kontrolü', status: 'approved', points: 2, date: '2026-12-01T00:00:00.000Z',
    hoursWorked: null, source: 'auto_assigned', notes: null, rejectionReason: null, category: null,
    assignedBy: { id: 'admin-2', name: 'Zeynep Arslan' }, assistant: { id: 'u-emre', name: 'Emre Aydın' }, exam: null,
  }
  function Tasks() {
    useScreenHistory()
    return <OpenRecordHost><main><TaskRecord id="t1" /></main></OpenRecordHost>
  }

  it.each([
    ['Kişi', 'Emre Aydın', 'u-emre'],
    ['Atayan', 'Zeynep Arslan', 'admin-2'],
  ])('%s opens as a step in the task\'s Peek under Görevler, "‹ görevin adı" returns to the task', async (_row, name, id) => {
    pointer(true)
    mockApi({ ...period, 'GET /api/people': [], 'GET /api/categories': [], 'GET /api/tasks/t1': task, [`GET /api/people/${id}/summary`]: summary(id, name) })
    await renderScreen(<Tasks />, { role: 'admin', path: '/tasks/t1' })
    const link = await vi.waitFor(() => getByRole('link', { name }))
    expect(link.getAttribute('href')).toBe(`/tasks/t1?acik=person:${id}`)
    await click(link)
    await settle()

    expect(nav.pathname).toBe('/tasks/t1')
    expect(menu('admin')).toBe('Görevler')
    // Görevler keeps today's Peek until E4 (ADR-0029 madde 9): the person is a step in it, the task's panel closed under it.
    expect(recordPage()).toBeNull()
    const step = await vi.waitFor(() => panel(name))
    expect(queryAllByRole('complementary', { name: `Kayıt: ${task.description}` })).toEqual([])
    const back = getByRole('link', { name: task.description, within: step })
    expect(back.getAttribute('href')).toBe('/tasks/t1')
    await click(back)
    await vi.waitFor(() => expect(nav.search).toBe(''))
    await settle()
    expect(document.activeElement).toBe(getByRole('link', { name }))
  })
})

const calendarRoutes = (record: unknown) => ({
  ...period, 'GET /api/exams/exam-211': record, 'GET /api/weekly-schedule': [], 'GET /api/people': [], 'GET /api/categories': [],
  'GET /api/exams': [record], 'GET /api/exam-supervisors': [], 'GET /api/calendar/tasks': [],
})

describe('G28, G29: sınav kaydında gözetmenler Takvim\'de kalır', () => {
  it('G28 (yönetici): a supervisor opens as a step of Takvim\'s record container; back goes back a step, then to the Takvim', async () => {
    pointer(true)
    mockApi({ ...calendarRoutes(EXAM_GMI_211), 'GET /api/people/u-emre/summary': emre })
    await renderScreen(<Calendar />, { role: 'admin', path: '/calendar', search: 'date=2026-12-08&acik=exam:exam-211' })
    const link = await vi.waitFor(() => getByRole('link', { name: 'Emre Aydın' }))
    expect(link.getAttribute('href')).toBe('/calendar?date=2026-12-08&acik=person:u-emre')
    await click(link)
    await settle()

    expect(nav.pathname).toBe('/calendar')
    expect(menu('admin')).toBe('Takvim')
    expect(document.querySelector('[data-part="record-page"]')).not.toBeNull()
    await vi.waitFor(() => expect(getByRole('heading', { name: 'Emre Aydın' })).toBeTruthy())
    // The person is a step over the exam (ADR-0029 madde 3, ADR-0042): back gives the exam back, then the Takvim.
    await click(getByRole('link', { name: 'GMI 211 Termodinamik I' }))
    await vi.waitFor(() => expect(nav.search).toBe('date=2026-12-08&acik=exam:exam-211'))
    await vi.waitFor(() => expect(getByRole('heading', { name: 'GMI 211 Termodinamik I' })).toBeTruthy())
    await click(getByRole('link', { name: 'Takvim' }))
    await vi.waitFor(() => expect(nav.search).toBe('date=2026-12-08'))
    expect(nav.pathname).toBe('/calendar')
  })

  it("G28 (yönetici): on the exam's own page the supervisor stays under the Takvim", async () => {
    pointer(false)
    mockApi({ ...calendarRoutes(EXAM_GMI_211), 'GET /api/people/u-emre/summary': emre })
    function ExamPage() {
      useScreenHistory()
      return <OpenRecordHost><main><ExamRecordPage id="exam-211" /></main></OpenRecordHost>
    }
    await renderScreen(<ExamPage />, { role: 'admin', path: '/calendar/exams/exam-211' })
    const link = await vi.waitFor(() => getByRole('link', { name: 'Emre Aydın' }))
    expect(link.getAttribute('href')).toBe('/calendar/exams/exam-211?acik=person:u-emre')
    await click(link)
    await settle()
    expect(nav.pathname).toBe('/calendar/exams/exam-211')
    expect(menu('admin')).toBe('Takvim')
    await vi.waitFor(() => expect(getByRole('heading', { name: 'Emre Aydın' })).toBeTruthy())
    const back = getByRole('link', { name: 'GMI 211 Termodinamik I' })
    expect(back.getAttribute('href')).toBe('/calendar/exams/exam-211')
  })

  it('G29 (Ar.Gör): another supervisor opens in the Takvim', async () => {
    pointer(true)
    const forCan = exam({ supervisors: [EXAM_GMI_211.supervisors[1]], declined: [], coSupervisors: [{ id: 'u-burak', name: 'Burak Demir' }] })
    mockApi({ ...calendarRoutes(forCan), 'GET /api/people/u-burak/summary': summary('u-burak', 'Burak Demir') })
    await renderScreen(<Calendar />, { role: 'user', path: '/calendar', search: 'acik=exam:exam-211' })
    const link = await vi.waitFor(() => getByRole('link', { name: 'Burak Demir' }))
    expect(link.getAttribute('href')).toBe('/calendar?acik=person:u-burak')
    await click(link)
    await settle()
    expect(nav.pathname).toBe('/calendar')
    expect(menu('user')).toBe('Takvim')
    await vi.waitFor(() => expect(getByRole('heading', { name: 'Burak Demir' })).toBeTruthy())
  })
})

// Bu veride ölçülemedi (bulgular.md): the card's person, by a unit render of the card on the Takvim.
describe('G27: takvim kartında kişi', () => {
  const lesson = { id: 'l1', dayOfWeek: 2, timeSlot: '09:30-11:30', assistant: { id: 'u-emre', name: 'Emre Aydın' } }
  const task = { id: 'ct1', description: 'Laboratuvar', date: '2026-12-08T00:00:00.000Z', status: 'approved', points: 2, source: 'manual', category: null, assistant: { id: 'u-emre', name: 'Emre Aydın' } }

  it.each([
    ['ders', <LessonCardBody key="l" entry={lesson as never} />],
    ['görev', <TaskCardBody key="t" task={task as never} manager />],
  ])('a %s card opens the person in the Takvim, keeping the date; closing gives back the card name focus', async (_kind, card) => {
    pointer(true)
    mockApi({ ...period, 'GET /api/people/u-emre/summary': emre })
    function Card() {
      useScreenHistory()
      return <OpenRecordHost><main><h1>Takvim</h1>{card}</main></OpenRecordHost>
    }
    await renderScreen(<Card />, { role: 'admin', path: '/calendar', search: 'date=2026-12-08&view=week' })
    const link = getByRole('link', { name: 'Emre Aydın' })
    expect(link.getAttribute('href')).toBe('/calendar?date=2026-12-08&view=week&acik=person:u-emre')
    await click(link)
    await settle()
    expect(nav.pathname).toBe('/calendar')
    await vi.waitFor(() => expect(getByRole('heading', { name: 'Emre Aydın' })).toBeTruthy())
    await click(getByRole('link', { name: 'Takvim' }))
    await vi.waitFor(() => expect(nav.search).toBe('date=2026-12-08&view=week'))
    await settle()
    expect(document.activeElement).toBe(getByRole('link', { name: 'Emre Aydın' }))
  })
})

function Calendar() {
  useScreenHistory()
  return <OpenRecordHost><main><h1>Takvim</h1></main></OpenRecordHost>
}

// A window of this width, driven by a mouse ('fine') or a finger ('coarse'); the queue asks matchMedia.
function windowOf(width: number, kind: 'fine' | 'coarse') {
  vi.stubGlobal('matchMedia', (query: string) => {
    const wide = [...query.matchAll(/min-width:\s*(\d+)px/g)].every(([, min]) => width >= Number(min))
    const input = [...query.matchAll(/\(pointer:\s*(\w+)\)/g)].every(([, value]) => value === kind)
    return { matches: wide && input && !query.includes('prefers-reduced-motion'), media: query, addEventListener: () => {}, removeEventListener: () => {} }
  })
}

