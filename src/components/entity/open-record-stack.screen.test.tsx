import { act } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { EntityLink } from '@/components/entity/entity-link'
import { OpenRecordHost } from '@/components/entity/open-record-host'
import { getNavigationItems, isCurrentPath } from '@/components/navigation/nav-config'
import { PersonnelRecordPage } from '@/features/people/components/personnel-record-page'
import { PointsScreen } from '@/features/points/components/points-screen'
import { TaskRecord } from '@/features/tasks/components/task-record-page'
import { EXAM_GMI_211, pointsResponse } from '@/test/fixtures'
import { click, flush, getByRole, mockApi, nav, queryAllByRole, renderScreen, userOf, useScreenHistory, type Role } from '@/test/screen'

// E3.5 bilet 06 (ADR-0029 madde 2, 3, 9): the stack of records holds in the other containers too. The preview container
// of Gelen kutusu and Takvim, the Görevlendirme sırası's pane and a list screen's record page: a record pressed
// in the open record is a new step, "‹ <previous record>" at its head; Esc closes one step; "Kendi ekranında aç" opens
// the record in its own screen, a step whose way back is the container (G24); the screen reader hears the change.
// G21 (desktop): Görevler keeps today's Peek until E4 (madde 9), so an exam pressed in a task's Peek is a step in it.

// A window `width` px wide, driven by a mouse (`fine`) or a finger; media queries are answered from the two.
function screenOf(width: number, fine: boolean) {
  vi.stubGlobal('matchMedia', (query: string) => {
    const minWidths = [...query.matchAll(/min-width:\s*(\d+)px/g)].map((match) => Number(match[1]))
    const pointer = query.includes('pointer: fine') ? fine : query.includes('pointer: coarse') ? !fine : true
    const known = minWidths.length > 0 || query.includes('pointer')
    return { matches: known && pointer && minWidths.every((min) => width >= min), media: query, addEventListener: () => {}, removeEventListener: () => {} }
  })
}
afterEach(() => vi.unstubAllGlobals())

const menu = (role: Role) => getNavigationItems(userOf(role)).find((item) => isCurrentPath(nav.pathname, item.href))?.label
const address = () => `${window.location.pathname}${window.location.search}`
const panel = (name: string) => getByRole('complementary', { name: `Kayıt: ${name}` })
const recordPage = () => document.querySelector<HTMLElement>('[data-part="record-page"]')
const announced = () => document.querySelector('[data-part="record-announcer"]')?.textContent ?? ''
async function settle() {
  await flush()
  await flush()
  await flush()
}
async function escape() {
  await act(async () => { (document.activeElement ?? document.body).dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })) })
  await settle()
}

const periodOf = (items: unknown[]) => ({ items, page: 1, pageSize: 50, total: items.length, totalPages: 1, kip: 'kisi', donemAcik: true, aralik: { from: null, to: null }, onayliSayi: items.length })
const summaryOf = (id: string, name: string) => ({ id, name, role: 'user', isActive: true, totalPoints: 8, rank: 1, total: 10, deviation: -3.8, periodTaskCount: 1, lastTaskDate: null })
const supervision = {
  id: 't1', description: 'GMI 211 final sınavı gözetmenliği', status: 'approved', points: 4, date: '2026-12-08T00:00:00.000Z', hoursWorked: null,
  source: 'auto_assigned', notes: null, rejectionReason: null, category: null, assistant: { id: 'u-emre', name: 'Emre Aydın' }, assignedBy: null,
  exam: { id: 'exam-211', courseCode: 'GMI 211', courseName: 'Termodinamik I', date: '2026-12-08T00:00:00.000Z', timeSlot: '10:00-12:00', classroom: 'D-101' },
}
const routes = {
  'GET /api/exams/exam-211': EXAM_GMI_211, 'GET /api/weekly-schedule': [], 'GET /api/people': [], 'GET /api/categories': [],
  'GET /api/exams': [EXAM_GMI_211], 'GET /api/exam-supervisors': [], 'GET /api/calendar/tasks': [],
  'GET /api/tasks': periodOf([supervision]), 'GET /api/tasks/t1': supervision,
  'GET /api/people/u-emre/summary': summaryOf('u-emre', 'Emre Aydın'),
}

describe('G21 (masaüstü): görev Peek\'inden sınav', () => {
  function Tasks() {
    useScreenHistory()
    return <OpenRecordHost><main><TaskRecord id={nav.pathname.split('/')[2]} /></main></OpenRecordHost>
  }

  it('is a step in the Peek under Görevler, not a page; "‹ görevin adı" returns with focus on the exam', async () => {
    screenOf(1440, true)
    mockApi(routes)
    await renderScreen(<Tasks />, { role: 'admin', path: '/tasks/t1' })
    const exam = await vi.waitFor(() => getByRole('link', { name: 'GMI 211 Termodinamik I' }))
    expect(exam.getAttribute('href')).toBe('/tasks/t1?acik=exam:exam-211')
    await click(exam)
    await settle()

    expect(nav.pathname).toBe('/tasks/t1')
    expect(menu('admin')).toBe('Görevler')
    expect(recordPage()).toBeNull()
    const step = await vi.waitFor(() => panel('GMI 211 Termodinamik I'))
    // One record in reach at a time: the task's Peek under the step is closed, not hidden behind it (WCAG 2.4.11).
    expect([...document.querySelectorAll('[data-part="record-panel"][data-state="open"]')]).toEqual([step])
    expect(document.activeElement).toBe(getByRole('heading', { name: 'GMI 211 Termodinamik I', within: step }))
    const back = getByRole('link', { name: supervision.description, within: step })
    expect(back.getAttribute('href')).toBe('/tasks/t1')
    await click(back)
    await vi.waitFor(() => expect(address()).toBe('/tasks/t1'))
    await settle()
    expect(document.activeElement).toBe(getByRole('link', { name: 'GMI 211 Termodinamik I' }))
  })

  it('a supervisor pressed in that exam is a step over it, "‹ GMI 211 Termodinamik I" goes back one step', async () => {
    screenOf(1440, true)
    mockApi(routes)
    await renderScreen(<Tasks />, { role: 'admin', path: '/tasks/t1' })
    await click(await vi.waitFor(() => getByRole('link', { name: 'GMI 211 Termodinamik I' })))
    await settle()
    const supervisor = await vi.waitFor(() => getByRole('link', { name: 'Emre Aydın', within: panel('GMI 211 Termodinamik I') }))
    await click(supervisor)
    await settle()

    expect(address()).toBe('/tasks/t1?acik=person:u-emre')
    const person = await vi.waitFor(() => panel('Emre Aydın'))
    await click(getByRole('link', { name: 'GMI 211 Termodinamik I', within: person }))
    await vi.waitFor(() => expect(address()).toBe('/tasks/t1?acik=exam:exam-211'))
  })

  it('Esc closes one step of the Peek', async () => {
    screenOf(1440, true)
    mockApi(routes)
    await renderScreen(<Tasks />, { role: 'admin', path: '/tasks/t1' })
    await click(await vi.waitFor(() => getByRole('link', { name: 'GMI 211 Termodinamik I' })))
    await settle()
    await click(await vi.waitFor(() => getByRole('link', { name: 'Emre Aydın', within: panel('GMI 211 Termodinamik I') })))
    await settle()
    await vi.waitFor(() => expect(panel('Emre Aydın')).toBeTruthy())
    await escape()
    await vi.waitFor(() => expect(address()).toBe('/tasks/t1?acik=exam:exam-211'))
    await escape()
    await vi.waitFor(() => expect(address()).toBe('/tasks/t1'))
  })
})

describe('Önizleme kabı (Gelen kutusu): kayıttan kayda', () => {
  function Inbox() {
    useScreenHistory()
    const task = nav.pathname.startsWith('/tasks/')
    return (
      <OpenRecordHost>
        <main>{task ? <TaskRecord id={nav.pathname.split('/')[2]} /> : <><h1>Gelen kutusu</h1><EntityLink kind="task" id="t1">Gözetmenlik işi</EntityLink></>}</main>
      </OpenRecordHost>
    )
  }
  async function openInbox() {
    screenOf(1440, true)
    mockApi(routes)
    await renderScreen(<Inbox />, { role: 'admin', path: '/dashboard' })
    await click(getByRole('link', { name: 'Gözetmenlik işi' }))
    await settle()
    return vi.waitFor(() => panel(supervision.description))
  }

  it('G24: "Kendi ekranında aç" is a step to the task\'s own screen; closing it gives the preview back in place', async () => {
    const peek = await openInbox()
    expect(queryAllByRole('link', { name: 'Görev sayfasını açın', within: peek })).toEqual([])
    const own = getByRole('link', { name: 'Kendi ekranında aç', within: peek })
    expect(own.getAttribute('href')).toBe('/tasks/t1')
    const depth = window.history.length
    await click(own)
    await settle()

    expect(nav.pathname).toBe('/tasks/t1')
    expect(window.history.length).toBe(depth + 1)
    // Madde 5: the Peek it lands in names the way back to the preview, beside its close button.
    const landed = await vi.waitFor(() => panel(supervision.description))
    const back = [...landed.querySelectorAll('a')].find((link) => link.getAttribute('href') === '/dashboard?acik=task:t1')
    // "‹ kaynağın adı": the screen it came from, not the record it opens again (the task's own name).
    expect(back?.textContent).toContain('Gelen kutusu')
    expect(back?.textContent).not.toContain(supervision.description)
    await click(await vi.waitFor(() => getByRole('button', { name: 'Paneli kapat (Esc)' })))
    await vi.waitFor(() => expect(address()).toBe('/dashboard?acik=task:t1'))
    await vi.waitFor(() => expect(panel(supervision.description)).toBeTruthy())
  })

  it('task → exam → person stack in the preview, each naming the step under it; Esc closes one step', async () => {
    const peek = await openInbox()
    await vi.waitFor(() => expect(announced()).toBe(`Görev kaydı açıldı: ${supervision.description}`))
    await click(getByRole('link', { name: 'GMI 211 Termodinamik I', within: peek }))
    await settle()

    expect(address()).toBe('/dashboard?acik=exam:exam-211')
    expect(menu('admin')).toBe('Gelen kutusu')
    const exam = await vi.waitFor(() => panel('GMI 211 Termodinamik I'))
    expect(getByRole('link', { name: supervision.description, within: exam }).getAttribute('href')).toBe('/dashboard?acik=task:t1')
    await vi.waitFor(() => expect(announced()).toBe('Sınav kaydı açıldı: GMI 211 Termodinamik I'))

    await click(await vi.waitFor(() => getByRole('link', { name: 'Emre Aydın', within: exam })))
    await settle()
    expect(address()).toBe('/dashboard?acik=person:u-emre')
    const person = await vi.waitFor(() => panel('Emre Aydın'))
    expect(getByRole('link', { name: 'GMI 211 Termodinamik I', within: person })).toBeTruthy()

    await escape()
    await vi.waitFor(() => expect(address()).toBe('/dashboard?acik=exam:exam-211'))
    await escape()
    await vi.waitFor(() => expect(address()).toBe('/dashboard?acik=task:t1'))
  })

  it('a record already in the stack shortens it: the task pressed again in the person goes back, history does not grow', async () => {
    await openInbox()
    await click(getByRole('link', { name: 'Emre Aydın', within: panel(supervision.description) }))
    await settle()
    const person = await vi.waitFor(() => panel('Emre Aydın'))
    const depth = window.history.length
    const row = await vi.waitFor(() => [...person.querySelectorAll('a')].find((link) => link.textContent?.includes(supervision.description) && link.getAttribute('href') === '/dashboard?acik=task:t1' && !link.closest('[data-slot="record-head"]'))!)
    await click(row)
    await vi.waitFor(() => expect(address()).toBe('/dashboard?acik=task:t1'))
    expect(window.history.length).toBe(depth)
  })
})

describe('Görevler: görevin tek adresi', () => {
  function Tasks() {
    useScreenHistory()
    return <OpenRecordHost><main><TaskRecord id={nav.pathname.split('/')[2]} /></main></OpenRecordHost>
  }

  // ADR-0029 madde 2 and 8: a row of the list under a task's page moves the page to that task, at its own address, in place.
  it("a row under a task's page moves the page to that task's address without a new history step", async () => {
    screenOf(1440, true)
    const second = { ...supervision, id: 't2', description: 'Staj defteri kontrolü', exam: null }
    mockApi({ ...routes, 'GET /api/tasks': periodOf([supervision, second]), 'GET /api/tasks/t2': second })
    await renderScreen(<Tasks />, { role: 'admin', path: '/tasks/t1' })
    const row = await vi.waitFor(() => [...document.querySelectorAll<HTMLAnchorElement>('main a')].find((link) => link.textContent?.includes(second.description))!)
    expect(row.getAttribute('href')).toBe('/tasks/t2')
    const depth = window.history.length
    await click(row)
    await vi.waitFor(() => expect(address()).toBe('/tasks/t2'))
    expect(window.history.length).toBe(depth)
  })
})

describe('Sıra bölmesi: kayıttan kayda', () => {
  // The points layout: the order around /points and its selected person, /points/<id> (bilet 13).
  function Sira() {
    useScreenHistory()
    const id = /^\/points\/([^/]+)$/.exec(nav.pathname)?.[1]
    return <main><OpenRecordHost><PointsScreen>{id ? <PersonnelRecordPage id={id} /> : null}</PointsScreen></OpenRecordHost></main>
  }
  const list = () => getByRole('list', { name: 'Görevlendirme sırası' })
  const rowLink = (name: string) => [...list().querySelectorAll<HTMLAnchorElement>('a')].find((link) => link.textContent?.includes(name))!
  // The Sıra's record pane (QueueLayout, bilet 10 and 13), named for what it holds, with the record's heading in it.
  const pane = (label: string, name: string) => {
    const region = getByRole('region', { name: label })
    getByRole('heading', { name, within: region })
    return region
  }

  it('a task of the person opens in the pane beside the list under "‹ Emre Aydın"; the screen reader hears each record', async () => {
    screenOf(1440, true)
    mockApi({ ...routes, 'GET /api/points': pointsResponse('manager') })
    await renderScreen(<Sira />, { role: 'admin', path: '/points' })
    await click(rowLink('Emre Aydın'))
    await settle()
    const person = await vi.waitFor(() => pane('Seçili kişi', 'Emre Aydın'))
    await vi.waitFor(() => expect(announced()).toBe('Kişi kaydı açıldı: Emre Aydın'))

    await click(await vi.waitFor(() => getByRole('link', { name: new RegExp(supervision.description), within: person })))
    await settle()
    expect(address()).toBe('/points/u-emre?acik=task:t1')
    expect(list()).toBeTruthy()
    const task = await vi.waitFor(() => pane('Görev kaydı', supervision.description))
    await vi.waitFor(() => expect(announced()).toBe(`Görev kaydı açıldı: ${supervision.description}`))
    // The person stays marked in the list under the step (bilet 13).
    expect(rowLink('Emre Aydın').getAttribute('aria-current')).toBe('true')
    const back = getByRole('link', { name: 'Emre Aydın', within: task.querySelector<HTMLElement>('[data-part="stack-head"]')! })
    expect(back.getAttribute('href')).toBe('/points/u-emre')
    await click(back)
    await vi.waitFor(() => expect(address()).toBe('/points/u-emre'))
    await vi.waitFor(() => expect(pane('Seçili kişi', 'Emre Aydın')).toBeTruthy())
  })

  // DESIGN.md Triage çubuğu: as in Personel, a task waiting for a decision keeps its bar under the Sıra's pane.
  it('a pending task opened from the person keeps its decision bar under the pane', async () => {
    const waiting = { ...supervision, status: 'pending', consequence: { kind: 'approve', points: 4 } }
    screenOf(1440, true)
    mockApi({ ...routes, 'GET /api/points': pointsResponse('manager'), 'GET /api/tasks': periodOf([waiting]), 'GET /api/tasks/t1': waiting })
    await renderScreen(<Sira />, { role: 'admin', path: '/points/u-emre' })
    const person = await vi.waitFor(() => pane('Seçili kişi', 'Emre Aydın'))
    await click(await vi.waitFor(() => getByRole('link', { name: new RegExp(supervision.description), within: person })))
    await settle()
    const task = await vi.waitFor(() => pane('Görev kaydı', supervision.description))
    const bar = (await vi.waitFor(() => getByRole('button', { name: 'Onayla', within: task }))).closest('[data-part="record-footer"]')
    expect(bar).toBeTruthy()
    expect(task.querySelector('[data-part="stack-step"]')!.contains(bar)).toBe(false)
  })

  // ADR-0029 madde 3 and 4: an Ar.Gör's person opened from nowhere is in the Görevlendirme sırası (the person address
  // sends it there), and the stack works in it as in every container.
  it("an Ar.Gör's own record from nowhere: an exam in it is a step under \"‹ Can Öztürk\", Esc one step back, \"Kendi ekranında aç\"", async () => {
    screenOf(1440, true)
    const own = { ...summaryOf('user-1', 'Can Öztürk'), upcomingSupervisions: [{ id: 'exam-211', courseCode: 'GMI 211', courseName: 'Termodinamik I', date: '2026-12-08', timeSlot: '10:00-12:00', status: 'approved' }] }
    mockApi({ ...routes, 'GET /api/points': pointsResponse('user'), 'GET /api/people/user-1/summary': own })
    await renderScreen(<Sira />, { role: 'user', path: '/points/user-1' })
    const person = await vi.waitFor(() => pane('Seçili kişi', 'Can Öztürk'))
    await click(await vi.waitFor(() => getByRole('link', { name: /GMI 211 Termodinamik I/, within: person })))
    await settle()
    expect(address()).toBe('/points/user-1?acik=exam:exam-211')
    const exam = await vi.waitFor(() => pane('Sınav kaydı', 'GMI 211 Termodinamik I'))
    expect(getByRole('link', { name: 'Can Öztürk', within: exam.querySelector<HTMLElement>('[data-part="stack-head"]')! }).getAttribute('href')).toBe('/points/user-1')
    expect(getByRole('link', { name: 'Kendi ekranında aç', within: exam }).getAttribute('href')).toBe('/calendar/exams/exam-211')
    await escape()
    await vi.waitFor(() => expect(address()).toBe('/points/user-1'))
    await vi.waitFor(() => expect(pane('Seçili kişi', 'Can Öztürk')).toBeTruthy())
  })
})
