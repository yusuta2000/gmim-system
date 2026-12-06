import { act } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { OpenRecordHost } from '@/components/entity/open-record-host'
import { getNavigationItems, isCurrentPath } from '@/components/navigation/nav-config'
import { ApprovalsScreen } from '@/features/approvals/components/approvals-screen'
import { PeopleScreen } from '@/features/people/components/people-screen'
import { PersonnelRecordPage } from '@/features/people/components/personnel-record-page'
import { EXAM_GMI_211, person } from '@/test/fixtures'
import { click, findLink, flush, getByRole, mockApi, nav, queryAllByRole, renderScreen, userOf, useScreenHistory, type Role } from '@/test/screen'

// E3.5 bilet 05 (ADR-0029 madde 3): in Onaylar's and Personel's pane a task, an exam or a person pressed in the open
// record opens as a new step of the same pane, "‹ <previous record>" at its head. A record already in the stack shortens
// it; Esc closes one step; "Kendi ekranında aç" opens the record in its own screen; a screen reader hears the change.
// G15, G16, G34, G35.

// A window of this width, driven by a mouse ('fine') or a finger ('coarse'); the panes ask matchMedia.
function windowOf(width: number, kind: 'fine' | 'coarse') {
  vi.stubGlobal('matchMedia', (query: string) => {
    const wide = [...query.matchAll(/min-width:\s*(\d+)px/g)].every(([, min]) => width >= Number(min))
    const input = [...query.matchAll(/\(pointer:\s*(\w+)\)/g)].every(([, value]) => value === kind)
    return { matches: wide && input && !query.includes('prefers-reduced-motion'), media: query, addEventListener: () => {}, removeEventListener: () => {} }
  })
}
afterEach(() => vi.unstubAllGlobals())

const menu = (role: Role) => getNavigationItems(userOf(role)).find((item) => isCurrentPath(nav.pathname, item.href))?.label
const address = () => `${window.location.pathname}${window.location.search}`
async function settle() {
  await flush()
  await flush()
}
async function escape() {
  await act(async () => { (document.activeElement ?? document.body).dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })) })
  await settle()
}
// The step's head row: the way back and "Kendi ekranında aç".
const head = () => document.querySelector<HTMLElement>('[data-part="stack-head"]')!
const announced = () => document.querySelector('[data-part="record-announcer"]')?.textContent ?? ''

const lab = {
  id: 't-lab', description: 'Laboratuvar föyü hazırlığı', date: '2026-11-20T00:00:00.000Z', points: 2, status: 'approved', source: 'manual',
  category: { name: 'Laboratuvar' }, benzer: false, hoursWorked: null, notes: null, rejectionReason: null, assignedBy: null, exam: null, consequence: null,
}
const periodOf = (items: unknown[]) => ({ items, page: 1, pageSize: 50, total: items.length, totalPages: 1, kip: 'kisi', donemAcik: true, aralik: { from: null, to: null }, onayliSayi: items.length })
const examRoutes = {
  'GET /api/exams/exam-211': EXAM_GMI_211, 'GET /api/weekly-schedule': [], 'GET /api/people': [], 'GET /api/categories': [],
  'GET /api/exams': [EXAM_GMI_211], 'GET /api/exam-supervisors': [], 'GET /api/calendar/tasks': [],
}
const summaryOf = (id: string, name: string, extra: object = {}) => ({ id, name, role: 'user', isActive: true, totalPoints: 8, rank: 1, total: 10, deviation: -3.8, periodTaskCount: 1, lastTaskDate: null, ...extra })

describe('Onaylar: kayıttan kayda', () => {
  const notice = {
    id: 'task-erasmus', description: 'Erasmus+ başvurularının ön değerlendirmesi', date: '2026-11-26T00:00:00.000Z', points: 3, hoursWorked: null, notes: null,
    assistant: { id: 'u-elif', name: 'Elif Şahin' }, category: null,
  }
  const elif = { ...lab, assistant: { id: 'u-elif', name: 'Elif Şahin' } }
  const routes = {
    ...examRoutes,
    'GET /api/approve-task': [notice], 'GET /api/pending-duty': [],
    'GET /api/tasks': periodOf([elif]),
    'GET /api/tasks/task-erasmus': { ...notice, status: 'pending', source: 'manual', rejectionReason: null, assignedBy: null, exam: { id: 'exam-211', courseCode: 'GMI 211', courseName: 'Termodinamik I', date: '2026-12-08T00:00:00.000Z', timeSlot: '09:30-11:30', classroom: null }, department: 'GMIM', consequence: null },
    'GET /api/tasks/t-lab': elif,
    'GET /api/people/u-elif/summary': summaryOf('u-elif', 'Elif Şahin'),
  }
  function Queue() {
    useScreenHistory()
    return <OpenRecordHost><main><ApprovalsScreen /></main></OpenRecordHost>
  }
  const source = '/management/approvals?kayit=task:task-erasmus'
  const pane = () => document.querySelector<HTMLElement>('[data-slot="queue-record"]')!
  async function openQueue(kind: 'fine' | 'coarse' = 'fine') {
    windowOf(kind === 'fine' ? 1440 : 390, kind)
    mockApi(routes)
    await renderScreen(<Queue />, { role: 'admin', path: '/management/approvals', search: 'kayit=task:task-erasmus' })
  }

  it("G15: the notification's exam opens in the pane under \"‹ Elif Şahin'in bildirimi\", which gives the notification back", async () => {
    await openQueue()
    const exam = await vi.waitFor(() => getByRole('link', { name: 'GMI 211 Termodinamik I', within: pane() }))
    expect(exam.getAttribute('href')).toBe(`${source}&acik=exam:exam-211`)
    await click(exam)
    await settle()

    expect(nav.pathname).toBe('/management/approvals')
    expect(menu('admin')).toBe('Onaylar')
    await vi.waitFor(() => expect(getByRole('heading', { name: 'GMI 211 Termodinamik I', within: pane() })).toBeTruthy())
    expect(pane().getAttribute('aria-label')).toBe('Sınav kaydı')
    expect(queryAllByRole('button', { name: 'Onayla' })).toEqual([])
    const back = getByRole('link', { name: "Elif Şahin'in bildirimi", within: pane() })
    await click(back)
    await vi.waitFor(() => expect(address()).toBe(source))
    await vi.waitFor(() => expect(pane().getAttribute('aria-label')).toBe('Seçili bildirim'))
    await vi.waitFor(() => expect(document.activeElement).toBe(getByRole('link', { name: 'GMI 211 Termodinamik I', within: pane() })))
  })

  it("G16: a task of the person's period opens in the pane, not in Görevler", async () => {
    await openQueue()
    const row = await vi.waitFor(() => getByRole('link', { name: new RegExp(lab.description), within: pane() }))
    expect(row.getAttribute('href')).toBe(`${source}&acik=task:t-lab`)
    await click(row)
    await settle()

    expect(menu('admin')).toBe('Onaylar')
    await vi.waitFor(() => expect(getByRole('heading', { name: lab.description, within: pane() })).toBeTruthy())
    expect(pane().getAttribute('aria-label')).toBe('Görev kaydı')
    expect(getByRole('link', { name: "Elif Şahin'in bildirimi", within: pane() })).toBeTruthy()
    // The screen reader hears which record the pane holds now.
    await vi.waitFor(() => expect(announced()).toBe(`Görev kaydı açıldı: ${lab.description}`))
  })

  it('a stack (bildirim → kişi → görev) names the step under it, Esc closes one step, the person pressed again shortens it', async () => {
    await openQueue()
    await click(await vi.waitFor(() => getByRole('link', { name: 'Elif Şahin', within: pane() })))
    await settle()
    await click(await vi.waitFor(() => getByRole('link', { name: new RegExp(lab.description), within: pane() })))
    await settle()
    await vi.waitFor(() => expect(getByRole('heading', { name: lab.description, within: pane() })).toBeTruthy())
    expect(address()).toBe(`${source}&acik=task:t-lab`)
    expect(getByRole('link', { name: 'Elif Şahin', within: head() }).getAttribute('href')).toBe(`${source}&acik=person:u-elif`)

    await escape()
    await vi.waitFor(() => expect(address()).toBe(`${source}&acik=person:u-elif`))
    await vi.waitFor(() => expect(getByRole('heading', { name: 'Elif Şahin', within: pane() })).toBeTruthy())

    // Forward again, then the person's name in the task: the stack goes back to the person, it does not grow.
    await click(await vi.waitFor(() => getByRole('link', { name: new RegExp(lab.description), within: pane() })))
    await vi.waitFor(() => expect(address()).toBe(`${source}&acik=task:t-lab`))
    const depth = window.history.length
    const kisi = await vi.waitFor(() => [...pane().querySelectorAll('a')].find((link) => link.textContent === 'Elif Şahin' && !link.closest('[data-part="stack-head"]'))!)
    await click(kisi)
    await vi.waitFor(() => expect(address()).toBe(`${source}&acik=person:u-elif`))
    expect(window.history.length).toBe(depth)
    await vi.waitFor(() => expect(getByRole('link', { name: "Elif Şahin'in bildirimi", within: pane() })).toBeTruthy())
  })

  it('"Kendi ekranında aç" opens the record in its own screen, the way back naming it', async () => {
    await openQueue()
    await click(await vi.waitFor(() => getByRole('link', { name: new RegExp(lab.description), within: pane() })))
    await settle()
    const own = await vi.waitFor(() => getByRole('link', { name: 'Kendi ekranında aç', within: pane() }))
    expect(own.getAttribute('href')).toBe('/tasks/t-lab')
    await click(own)
    await settle()
    expect(nav.pathname).toBe('/tasks/t-lab')
  })

  it("on a phone each step is a page, its way back the step under it", async () => {
    await openQueue('coarse')
    await click(await vi.waitFor(() => getByRole('link', { name: 'GMI 211 Termodinamik I' })))
    await settle()
    expect(nav.pathname).toBe('/management/approvals')
    await vi.waitFor(() => expect(getByRole('heading', { name: 'GMI 211 Termodinamik I' })).toBeTruthy())
    const back = findLink("Elif Şahin'in bildirimi")!
    expect(back.getAttribute('href')).toBe(source)
    await click(back)
    await vi.waitFor(() => expect(address()).toBe(source))
  })
})

describe('Personel: kişiden göreve ve sınava', () => {
  const people = [person('u-emre', 'Emre Aydın', 'user'), person('user-1', 'Can Öztürk', 'user')]
  const emreTask = { ...lab, assistant: { id: 'u-emre', name: 'Emre Aydın' } }
  const emre = summaryOf('u-emre', 'Emre Aydın', {
    upcomingSupervisions: [{ id: 'exam-211', courseCode: 'GMI 211', courseName: 'Termodinamik I', date: '2026-12-08T00:00:00.000Z', timeSlot: '09:30-11:30', status: 'accepted' }],
  })
  const routes = {
    ...examRoutes,
    'GET /api/people': people,
    'GET /api/tasks': periodOf([emreTask]),
    'GET /api/tasks/t-lab': emreTask,
    'GET /api/people/u-emre/summary': emre,
    'GET /api/people/user-1/summary': summaryOf('user-1', 'Can Öztürk'),
  }
  function Personel() {
    useScreenHistory()
    const id = /^\/people\/([^/]+)$/.exec(nav.pathname)?.[1]
    return <OpenRecordHost><main><PeopleScreen>{id ? <PersonnelRecordPage id={id} /> : null}</PeopleScreen></main></OpenRecordHost>
  }
  const pane = () => getByRole('region', { name: /kaydı$|Seçili kişi/ })
  async function openPersonel(kind: 'fine' | 'coarse' = 'fine') {
    windowOf(kind === 'fine' ? 1440 : 390, kind)
    mockApi(routes)
    await renderScreen(<Personel />, { role: 'admin', path: '/people/u-emre' })
  }

  it.each([
    ['G34', lab.description, '/people/u-emre?acik=task:t-lab', 'Görev kaydı'],
    ['G35', 'GMI 211 Termodinamik I', '/people/u-emre?acik=exam:exam-211', 'Sınav kaydı'],
  ])('%s: the row opens in Personel\'s pane under "‹ Emre Aydın", which gives the person back with focus on the row', async (_g, name, href, label) => {
    await openPersonel()
    const row = await vi.waitFor(() => getByRole('link', { name: new RegExp(name), within: pane() }))
    expect(row.getAttribute('href')).toBe(href)
    await click(row)
    await settle()

    expect(nav.pathname).toBe('/people/u-emre')
    expect(menu('admin')).toBe('Personel')
    expect(queryAllByRole('complementary')).toEqual([])
    await vi.waitFor(() => expect(getByRole('heading', { name, within: pane() })).toBeTruthy())
    expect(pane().getAttribute('aria-label')).toBe(label)
    const back = getByRole('link', { name: 'Emre Aydın', within: head() })
    expect(back.getAttribute('href')).toBe('/people/u-emre')
    await click(back)
    await vi.waitFor(() => expect(address()).toBe('/people/u-emre'))
    await vi.waitFor(() => expect(getByRole('heading', { name: 'Emre Aydın', within: pane() })).toBeTruthy())
    await vi.waitFor(() => expect(document.activeElement).toBe(getByRole('link', { name: new RegExp(name), within: pane() })))
  })

  // ADR-0029 madde 3: the bottom of the stack gives the source back with its scroll. The pane scrolls on its own (not
  // main): a short step clamps it to the top, so the way back puts it where the row was pressed (yürüyüş G34, G35).
  it('the way back gives the person\'s pane its scroll back', async () => {
    await openPersonel()
    const row = await vi.waitFor(() => getByRole('link', { name: new RegExp(lab.description), within: pane() }))
    const scroller = (() => { let el = row.parentElement; while (el && !String(el.className).includes('overflow-y-auto')) el = el.parentElement; return el! })()
    scroller.scrollTop = 240
    await click(row)
    await settle()
    await vi.waitFor(() => expect(getByRole('heading', { name: lab.description, within: pane() })).toBeTruthy())
    // What the browser does to the pane when the step is shorter than the scroll.
    scroller.scrollTop = 0
    await click(getByRole('link', { name: 'Emre Aydın', within: head() }))
    await vi.waitFor(() => expect(address()).toBe('/people/u-emre'))
    await vi.waitFor(() => expect(scroller.scrollTop).toBe(240))
  })

  // DESIGN.md Triage çubuğu: a task waiting for a manager's decision keeps its decision bar as a step of the stack, pinned
  // under the pane (the queue's footer), as in Onaylar.
  it('a pending task opened as a step keeps its decision bar under the pane', async () => {
    const waiting = { ...emreTask, status: 'pending', consequence: { kind: 'approve', points: 2 } }
    windowOf(1440, 'fine')
    mockApi({ ...routes, 'GET /api/tasks': periodOf([waiting]), 'GET /api/tasks/t-lab': waiting })
    await renderScreen(<Personel />, { role: 'admin', path: '/people/u-emre' })
    await click(await vi.waitFor(() => getByRole('link', { name: new RegExp(lab.description), within: pane() })))
    await settle()
    await vi.waitFor(() => expect(getByRole('heading', { name: lab.description, within: pane() })).toBeTruthy())
    const approve = await vi.waitFor(() => getByRole('button', { name: 'Onayla' }))
    const bar = approve.closest<HTMLElement>('[data-part="record-footer"]')
    expect(bar).toBeTruthy()
    expect(getByRole('button', { name: 'Reddet', within: bar! })).toBeTruthy()
    // The bar is the pane's, not a part of the scrolled record.
    expect(bar?.closest('[data-slot="queue-record"]')).toBeTruthy()
    expect(pane().querySelector('[data-part="stack-step"]')!.contains(bar)).toBe(false)
  })

  it('Esc closes the step and gives the person back', async () => {
    await openPersonel()
    await click(await vi.waitFor(() => getByRole('link', { name: new RegExp(lab.description), within: pane() })))
    await vi.waitFor(() => expect(getByRole('heading', { name: lab.description, within: pane() })).toBeTruthy())
    await escape()
    await vi.waitFor(() => expect(address()).toBe('/people/u-emre'))
  })

  it('G34 on a phone: the task is a page under Personel, "‹ Emre Aydın" goes back', async () => {
    await openPersonel('coarse')
    await click(await vi.waitFor(() => getByRole('link', { name: new RegExp(lab.description) })))
    await settle()
    expect(nav.pathname).toBe('/people/u-emre')
    expect(menu('admin')).toBe('Personel')
    await vi.waitFor(() => expect(getByRole('heading', { name: lab.description })).toBeTruthy())
    const back = findLink('Emre Aydın')!
    expect(back.getAttribute('href')).toBe('/people/u-emre')
    await click(back)
    await vi.waitFor(() => expect(address()).toBe('/people/u-emre'))
  })
})
