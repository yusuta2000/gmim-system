import { describe, expect, it, vi } from 'vitest'
import { ApprovalsScreen } from '@/features/approvals/components/approvals-screen'
import { OpenRecordHost } from '@/components/entity/open-record-host'
import { PortalContextProvider } from '@/components/app-shell/portal-context'
import { PersonnelRecordPage } from '@/features/people/components/personnel-record-page'
import { ExamRecordPage } from '@/features/calendar/components/exam-record'
import { notificationHref } from '@/components/app-shell/notification-link'
import { PAGE } from '@/test/copy'
import { act } from 'react'
import { alerts, byLabel, click, fill, flush, findButton, getByRole, headings, json, mockApi, nav, pageText, press, queryAllByRole, renderScreen, sent, toast, userOf, useScreenHistory } from '@/test/screen'

const mudek = { id: 'task-mudek', description: 'MÜDEK öz değerlendirme raporu tablo girişi', date: '2026-11-27T00:00:00.000Z', points: 4, hoursWorked: '3 saat', notes: 'Tablolar 2 ve 3', assistant: { id: 'u-ayse', name: 'Ayşe Yıldırım' }, category: { id: 'cat-rapor', name: 'Rapor' } }
const unscored = { id: 'task-erasmus', description: 'Erasmus+ başvurularının ön değerlendirmesi', date: '2026-11-26T00:00:00.000Z', points: 0, hoursWorked: null, notes: null, assistant: { id: 'u-elif', name: 'Elif Şahin' }, category: null }
const duty = { id: 'duty-1', changeType: 'add', dutyName: 'Staj komisyonu', assistant: { id: 'u-emre', name: 'Emre Aydın' } }

// The queue record asks for the person's tasks of the term (bilet 05); none unless a test gives some.
const periodOf = (items: unknown[] = [], extra: Record<string, unknown> = {}) => ({ items, page: 1, pageSize: 50, total: items.length, totalPages: 1, donemAcik: true, aralik: { from: '2026-09-15', to: '2026-12-04' }, ...extra })
const routes = (tasks: unknown, duties: unknown = []) => ({ 'GET /api/approve-task': tasks, 'GET /api/pending-duty': duties, 'GET /api/tasks': periodOf() })
const approved = (...tasks: { id: string; points: number }[]) => ({
  message: 'Görev onaylandı',
  count: tasks.length,
  tasks: tasks.map((task) => ({ ...task, status: 'approved' })),
})

// Rows are picked with their checkbox (the whole row is its target); the decision is in the bar at the foot.
const choose = async (description: string) => {
  const box = queryAllByRole('checkbox').find((el) => el.closest('label')?.textContent?.includes(description)) as HTMLInputElement
  await click(box)
  await flush()
}
const bar = () => document.querySelector('[data-part="action-bar"]')
const inDialog = (label: string) => queryAllByRole('button', { within: getByRole('dialog') }).find((button) => button.textContent === label) as HTMLButtonElement
async function typeReason(text: string) {
  await fill(byLabel<HTMLTextAreaElement>('Gerekçe'), text)
}

// A window of this width, driven by a mouse ('fine') or a finger ('coarse'); the screen asks matchMedia.
function windowOf(width: number, pointer: 'fine' | 'coarse') {
  vi.stubGlobal('matchMedia', (query: string) => {
    const wide = [...query.matchAll(/min-width:\s*(\d+)px/g)].every(([, min]) => width >= Number(min))
    const input = [...query.matchAll(/\(pointer:\s*(\w+)\)/g)].every(([, kind]) => kind === pointer)
    return { matches: wide && input && !query.includes('prefers-reduced-motion'), media: query, addEventListener: () => {}, removeEventListener: () => {} }
  })
}
const recordOf = (task: typeof mudek | typeof unscored, extra: Record<string, unknown> = {}) => ({
  ...task, status: 'pending', source: 'manual', rejectionReason: null, assignedBy: null, exam: null, department: 'GMIM',
  consequence: task.points > 0 ? { kind: 'approve', points: task.points, totalAfter: 20 } : null, ...extra,
})
const queueRoutes = (extra: Record<string, unknown> = {}) => ({
  ...routes([mudek, unscored], [duty]),
  [`GET /api/tasks/${mudek.id}`]: recordOf(mudek),
  [`GET /api/tasks/${unscored.id}`]: recordOf(unscored),
  ...extra,
})
function Queue() {
  useScreenHistory()
  return <OpenRecordHost><main><ApprovalsScreen /></main></OpenRecordHost>
}
const record = () => getByRole('region', { name: 'Seçili bildirim' })
const recordTitle = () => record().querySelector('h2')?.textContent
const pendingRows = () => queryAllByRole('listitem', { within: getByRole('region', { name: 'Onay bekleyen kayıtlar' }) })
const rowLink = (description: string) => pendingRows().map((row) => row.querySelector('a')).find((link) => link?.textContent?.includes(description)) as HTMLAnchorElement
const address = () => `${window.location.pathname}${window.location.search}`

describe('approvals queue on a wide desktop (E1, ADR-0024)', () => {
  it('opens with the first notification beside the list without writing the address', async () => {
    windowOf(1440, 'fine')
    mockApi(queueRoutes())
    await renderScreen(<Queue />, { role: 'admin', path: '/management/approvals' })

    await vi.waitFor(() => expect(recordTitle()).toBe(mudek.description))
    expect(address()).toBe('/management/approvals')
    expect(nav.replace).not.toHaveBeenCalled()
    expect(rowLink(mudek.description).getAttribute('aria-current')).toBe('true')
    // The decision is today's single-record decision, under the record.
    expect(queryAllByRole('button', { within: record() }).map((button) => button.textContent)).toEqual(['Reddet', 'Onayla'])
    // Daimi görev changes stay a section of their own in the queue.
    expect(getByRole('region', { name: 'Daimi görev değişiklikleri' }).textContent).toContain('Staj komisyonu')
  })

  it('a selection changes the record, keeps the list and replaces the address without growing history', async () => {
    windowOf(1440, 'fine')
    mockApi(queueRoutes())
    await renderScreen(<Queue />, { role: 'admin', path: '/management/approvals' })
    await vi.waitFor(() => expect(recordTitle()).toBe(mudek.description))
    const before = window.history.length

    await click(rowLink(unscored.description))
    await vi.waitFor(() => expect(recordTitle()).toBe(unscored.description))
    expect(address()).toBe(`/management/approvals?kayit=task:${unscored.id}`)
    await click(rowLink(mudek.description))
    await vi.waitFor(() => expect(recordTitle()).toBe(mudek.description))
    expect(address()).toBe(`/management/approvals?kayit=task:${mudek.id}`)

    expect(window.history.length).toBe(before)
    expect(nav.push).not.toHaveBeenCalled()
    expect(pendingRows()).toHaveLength(2)
    expect(rowLink(mudek.description).getAttribute('aria-current')).toBe('true')
    expect(rowLink(unscored.description).getAttribute('aria-current')).toBeNull()
  })

  it('arrow keys move the selection along the list', async () => {
    windowOf(1440, 'fine')
    mockApi(queueRoutes())
    await renderScreen(<Queue />, { role: 'admin', path: '/management/approvals' })
    await vi.waitFor(() => expect(recordTitle()).toBe(mudek.description))

    rowLink(mudek.description).focus()
    await act(async () => { document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true })) })
    await vi.waitFor(() => expect(recordTitle()).toBe(unscored.description))
    expect(document.activeElement).toBe(rowLink(unscored.description))
    await act(async () => { document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, cancelable: true })) })
    await vi.waitFor(() => expect(recordTitle()).toBe(mudek.description))
    expect(nav.push).not.toHaveBeenCalled()
  })

  it('a decided notification opens read-only with a note and no decision', async () => {
    windowOf(1440, 'fine')
    const done = { ...mudek, id: 'task-done', description: 'Staj defteri ön kontrolü' }
    mockApi(queueRoutes({ 'GET /api/tasks/task-done': recordOf(done, { status: 'approved', consequence: null }) }))
    await renderScreen(<Queue />, { role: 'admin', path: '/management/approvals', search: 'kayit=task:task-done' })

    await vi.waitFor(() => expect(recordTitle()).toBe(done.description))
    expect(record().textContent).toContain('Bu bildirim işlendi')
    expect(queryAllByRole('button', { within: record() })).toEqual([])
    expect(record().querySelector('[data-part="record-footer"]')).toBeNull()
    expect(address()).toBe('/management/approvals?kayit=task:task-done')
    // No list row is the open one.
    expect(pendingRows().some((row) => row.querySelector('[aria-current]'))).toBe(false)
  })

  it('a record that does not exist gives way to the first notification, replacing the address', async () => {
    windowOf(1440, 'fine')
    mockApi(queueRoutes({ 'GET /api/tasks/task-gone': json({ error: 'NOT_FOUND' }, 404) }))
    await renderScreen(<Queue />, { role: 'admin', path: '/management/approvals', search: 'kayit=task:task-gone' })

    await vi.waitFor(() => expect(address()).toBe('/management/approvals'))
    await vi.waitFor(() => expect(recordTitle()).toBe(mudek.description))
    expect(nav.push).not.toHaveBeenCalled()
  })

  it("a record of the other department gives way to the first notification of this one", async () => {
    windowOf(1440, 'fine')
    const gmim = { ...mudek, id: 'task-gmim' }
    mockApi(queueRoutes({ 'GET /api/tasks/task-gmim': recordOf(gmim, { department: 'GMIM' }) }))
    await renderScreen(<Queue />, { role: 'dekan', department: 'DUIM', path: '/management/approvals', search: 'department=DUIM&kayit=task:task-gmim' })

    await vi.waitFor(() => expect(address()).toBe('/management/approvals?department=DUIM'))
    expect(nav.replace).toHaveBeenCalledTimes(1)
    expect(nav.push).not.toHaveBeenCalled()
  })

  it.each([[1279, 'fine'], [1440, 'coarse']] as const)('at %i px with a %s pointer the list and the record are not side by side', async (width, pointer) => {
    windowOf(width, pointer)
    mockApi(queueRoutes())
    await renderScreen(<Queue />, { role: 'admin', path: '/management/approvals' })

    expect(queryAllByRole('region', { name: 'Seçili bildirim' })).toEqual([])
    expect(pendingRows()).toHaveLength(2)
    expect(sent('GET', `/api/tasks/${mudek.id}`)).toEqual([])
  })
})

// Below the queue's width or with a finger the list and the record are pages of their own (E1 bilet 09, ADR-0024).
const phoneRecord = () => document.querySelector<HTMLElement>('[data-part="record-page"]')
const phoneRecordTitle = () => phoneRecord()?.querySelector('h1')?.textContent
const phoneBar = () => document.querySelector<HTMLElement>('[data-part="record-footer"]')

describe('approvals on a phone or a narrow window: the list, the record as a page, back (E1 bilet 09)', () => {
  it.each([[390, 'coarse'], [1279, 'fine']] as const)('at %i px with a %s pointer the list opens first and a tap opens the record as a step of its own', async (width, pointer) => {
    windowOf(width, pointer)
    mockApi(queueRoutes())
    await renderScreen(<Queue />, { role: 'admin', path: '/management/approvals' })
    expect(pendingRows()).toHaveLength(2)
    expect(phoneRecord()).toBeNull()
    const before = window.history.length

    await click(rowLink(unscored.description))
    await vi.waitFor(() => expect(phoneRecordTitle()).toBe(unscored.description))
    expect(address()).toBe(`/management/approvals?kayit=task:${unscored.id}`)
    expect(nav.push).toHaveBeenCalledTimes(1)
    expect(window.history.length).toBe(before + 1)
    // Focus starts at the record's title, once it has arrived.
    await vi.waitFor(() => expect(document.activeElement).toBe(phoneRecord()!.querySelector('h1')))
    // The list is not on the record's page; the record holds the person's tasks and its own decision.
    expect(queryAllByRole('region', { name: 'Onay bekleyen kayıtlar' })).toEqual([])
    // The person's tasks arrive after the record (their own request).
    await vi.waitFor(() => expect(getByRole('region', { name: "Elif Şahin'in bu dönem görevleri" })).toBeTruthy())
    expect([...phoneBar()!.querySelectorAll('button')].map((button) => button.textContent)).toEqual(['Reddet', 'Onayla'])
    expect(getByRole('link', { name: 'Onaylar' }).getAttribute('href')).toBe('/management/approvals')
  })

  it.each(['the way back', 'browser Back'])('%s returns to the list with the points draft, the chosen rows and focus on the row', async (returnBy) => {
    windowOf(390, 'coarse')
    mockApi(queueRoutes())
    await renderScreen(<Queue />, { role: 'admin', path: '/management/approvals' })
    await choose(mudek.description)
    await click(rowLink(unscored.description))
    await vi.waitFor(() => expect(phoneRecordTitle()).toBe(unscored.description))
    // The points are the row's draft, set in the record's bar: the one field on the page.
    expect(pointsFields(unscored)).toHaveLength(1)
    await fill(pointsFields(unscored)[0], '2')

    if (returnBy === 'the way back') await click(getByRole('link', { name: 'Onaylar' }))
    else window.history.back()
    await vi.waitFor(() => expect(address()).toBe('/management/approvals'))
    await vi.waitFor(() => expect(pendingRows()).toHaveLength(2))
    expect(phoneRecord()).toBeNull()
    expect(pointsFields(unscored)[0].value).toBe('2')
    expect((queryAllByRole('checkbox').find((box) => box.closest('label')?.textContent?.includes(mudek.description)) as HTMLInputElement).checked).toBe(true)
    await vi.waitFor(() => expect(document.activeElement).toBe(rowLink(unscored.description)))
  })

  it('a bell or e-mail link with kayit opens the record directly; the way back replaces it with the list', async () => {
    windowOf(390, 'coarse')
    mockApi(queueRoutes())
    await renderScreen(<Queue />, { role: 'admin', path: '/management/approvals', search: `kayit=task:${mudek.id}` })
    await vi.waitFor(() => expect(phoneRecordTitle()).toBe(mudek.description))
    expect(nav.replace).not.toHaveBeenCalled()

    await click(getByRole('link', { name: 'Onaylar' }))
    await vi.waitFor(() => expect(address()).toBe('/management/approvals'))
    expect(nav.push).not.toHaveBeenCalled()
    expect(nav.back).not.toHaveBeenCalled()
    await vi.waitFor(() => expect(pendingRows()).toHaveLength(2))
  })

  it('a record that does not exist gives way to the list, replacing the address', async () => {
    windowOf(390, 'coarse')
    mockApi(queueRoutes({ 'GET /api/tasks/task-gone': json({ error: 'NOT_FOUND' }, 404) }))
    await renderScreen(<Queue />, { role: 'admin', path: '/management/approvals', search: 'kayit=task:task-gone' })
    await vi.waitFor(() => expect(address()).toBe('/management/approvals'))
    await vi.waitFor(() => expect(pendingRows()).toHaveLength(2))
    expect(phoneRecord()).toBeNull()
  })

  it("after a decision on the record's page the next notification opens in its place", async () => {
    windowOf(390, 'coarse')
    mockApi(queueRoutes({ 'PUT /api/approve-task': approved({ id: mudek.id, points: 4 }) }))
    await renderScreen(<Queue />, { role: 'admin', path: '/management/approvals' })
    await click(rowLink(mudek.description))
    await vi.waitFor(() => expect(phoneRecordTitle()).toBe(mudek.description))
    const pushes = nav.push.mock.calls.length

    await click(inBar(phoneBar(), 'Onayla')!)
    await vi.waitFor(() => expect(address()).toBe(`/management/approvals?kayit=task:${unscored.id}`))
    expect(nav.push.mock.calls.length).toBe(pushes)
    await vi.waitFor(() => expect(phoneRecordTitle()).toBe(unscored.description))
  })
})

// The queue's two bars: the open record's decision under the record, the bulk one under the list (E1 bilet 04).
const recordBar = () => record().querySelector<HTMLElement>('[data-part="action-bar"]')
const bulkBar = () => [...document.querySelectorAll<HTMLElement>('[data-part="action-bar"]')].find((bar) => !record().contains(bar))
const inBar = (bar: HTMLElement | null | undefined, label: string) => [...(bar?.querySelectorAll('button') ?? [])].find((button) => button.textContent === label) as HTMLButtonElement | undefined
const pointsFields = (task: { description: string }) => [...document.querySelectorAll<HTMLInputElement>(`input[aria-label="${task.description} puanı"]`)]
const third = { ...mudek, id: 'task-staj', description: 'Staj defteri ön kontrolü', points: 3, assistant: { id: 'u-can', name: 'Can Öztürk' } }

describe('approvals queue decisions (E1 bilet 04)', () => {
  it('with rows chosen, the record bar decides only the open notification and the bulk bar, under the list, the chosen ones', async () => {
    windowOf(1440, 'fine')
    mockApi({ ...queueRoutes(), 'PUT /api/approve-task': (call: { body: { taskId?: string } }) => (call.body.taskId ? approved(mudek) : approved({ ...unscored, points: 3 })) })
    await renderScreen(<Queue />, { role: 'admin', path: '/management/approvals' })
    await vi.waitFor(() => expect(recordTitle()).toBe(mudek.description))
    await choose(unscored.description)
    await fill(pointsFields(unscored)[0], '3')

    expect(record().contains(bulkBar()!)).toBe(false)
    expect(bulkBar()?.closest('[class~="fixed"]')).toBeNull()
    await click(inBar(recordBar(), 'Onayla')!)
    await flush()
    expect(sent('PUT', '/api/approve-task')[0].body).toEqual({ taskId: mudek.id, action: 'approve', points: 4 })

    await click(inBar(bulkBar(), '1 kaydı onayla')!)
    await flush()
    expect(sent('PUT', '/api/approve-task')[1].body).toEqual({ taskIds: [unscored.id], action: 'approve', points: { [unscored.id]: 3 } })
  })

  it('the open notification has one points field, in its bar; its row shows the draft as text', async () => {
    windowOf(1440, 'fine')
    mockApi(queueRoutes())
    await renderScreen(<Queue />, { role: 'admin', path: '/management/approvals', search: `kayit=task:${unscored.id}` })
    await vi.waitFor(() => expect(recordTitle()).toBe(unscored.description))
    await vi.waitFor(() => expect(recordBar()).not.toBeNull())

    // "Puanı siz belirleyin": the bar is there, and waits for points.
    const value = (description: string) => rowLink(description).closest('li')?.querySelector('[data-slot="aside"]')?.textContent
    expect(pointsFields(unscored)).toHaveLength(1)
    const [bar] = pointsFields(unscored)
    expect(record().contains(bar)).toBe(true)
    expect(value(unscored.description)).toBe('Puan yok')
    expect(inBar(recordBar(), 'Onayla')?.disabled).toBe(true)
    await fill(bar, '6')
    expect(value(unscored.description)).toBe('6 puan')
    expect(inBar(recordBar(), 'Onayla')?.disabled).toBe(false)
    expect(recordBar()?.textContent).toContain('Onaylanırsa 6 puan eklenir.')
    // The other rows keep their own field.
    expect(pointsFields(mudek)).toHaveLength(1)
    expect(record().contains(pointsFields(mudek)[0])).toBe(false)

    // A notification with points: the bar's sentence follows the draft, from the server's total (20 after 4 points).
    await click(rowLink(mudek.description))
    await vi.waitFor(() => expect(recordTitle()).toBe(mudek.description))
    await vi.waitFor(() => expect(record().contains(pointsFields(mudek)[0])).toBe(true))
    expect(pointsFields(mudek)).toHaveLength(1)
    await fill(pointsFields(mudek)[0], '5')
    expect(value(mudek.description)).toBe('5 puan')
    expect(recordBar()?.textContent).toContain('Onaylanırsa 5 puan eklenir, Ayşe Yıldırım 21 puana çıkar.')
    // The draft kept: the row it left has its field back, with the 6.
    expect(pointsFields(unscored)[0].value).toBe('6')
  })

  it('a notification decided on its own leaves the bulk selection', async () => {
    windowOf(1440, 'fine')
    mockApi({ ...queueRoutes(), 'PUT /api/approve-task': approved(mudek) })
    await renderScreen(<Queue />, { role: 'admin', path: '/management/approvals' })
    await vi.waitFor(() => expect(recordTitle()).toBe(mudek.description))
    await choose(mudek.description)
    expect(inBar(bulkBar(), '1 kaydı onayla')).toBeDefined()

    await click(inBar(recordBar(), 'Onayla')!)
    await flush()
    expect(bulkBar()).toBeUndefined()
  })

  it("one filled button: with rows chosen the bulk approval is the primary and the record bar's Onayla steps back, still there", async () => {
    windowOf(1440, 'fine')
    mockApi(queueRoutes())
    await renderScreen(<Queue />, { role: 'admin', path: '/management/approvals' })
    await vi.waitFor(() => expect(recordTitle()).toBe(mudek.description))
    await vi.waitFor(() => expect(recordBar()).not.toBeNull())
    const emphasis = (button?: HTMLButtonElement) => button?.getAttribute('data-emphasis')
    expect(emphasis(inBar(recordBar(), 'Onayla'))).toBe('primary')

    await choose(unscored.description)
    await fill(pointsFields(unscored)[0], '3')
    expect(emphasis(inBar(bulkBar(), '1 kaydı onayla'))).toBe('primary')
    expect(emphasis(inBar(recordBar(), 'Onayla'))).toBe('secondary')
    expect(inBar(recordBar(), 'Onayla')?.disabled).toBe(false)
    expect(document.querySelectorAll('[data-emphasis="primary"]')).toHaveLength(1)

    await choose(unscored.description)
    expect(emphasis(inBar(recordBar(), 'Onayla'))).toBe('primary')
  })

  it('after a decision the next notification is selected, else the previous, else the queue says it is empty', async () => {
    windowOf(1440, 'fine')
    const decided: string[] = []
    mockApi({
      'GET /api/approve-task': () => [mudek, unscored, third].filter((task) => !decided.includes(task.id)),
      'GET /api/pending-duty': [],
      'GET /api/tasks': periodOf(),
      [`GET /api/tasks/${mudek.id}`]: recordOf(mudek),
      [`GET /api/tasks/${unscored.id}`]: recordOf(unscored),
      [`GET /api/tasks/${third.id}`]: recordOf(third),
      'PUT /api/approve-task': (call: { body: { taskId: string; points: number } }) => { decided.push(call.body.taskId); return approved({ id: call.body.taskId, points: call.body.points }) },
    })
    await renderScreen(<Queue />, { role: 'admin', path: '/management/approvals', search: `kayit=task:${unscored.id}` })
    await vi.waitFor(() => expect(recordTitle()).toBe(unscored.description))
    await vi.waitFor(() => expect(recordBar()).not.toBeNull())
    await fill(pointsFields(unscored)[0], '2')

    await click(inBar(recordBar(), 'Onayla')!)
    await vi.waitFor(() => expect(address()).toBe(`/management/approvals?kayit=task:${third.id}`))
    await vi.waitFor(() => expect(recordTitle()).toBe(third.description))
    await click(inBar(recordBar(), 'Onayla')!)
    await vi.waitFor(() => expect(address()).toBe(`/management/approvals?kayit=task:${mudek.id}`))
    await vi.waitFor(() => expect(recordTitle()).toBe(mudek.description))
    await click(inBar(recordBar(), 'Onayla')!)
    await vi.waitFor(() => expect(address()).toBe('/management/approvals'))
    await vi.waitFor(() => expect(record().textContent).toContain('Onay bekleyen kayıt yok'))
    expect(nav.push).not.toHaveBeenCalled()
  })

  // Someone else decided the open notification first: the server answers 409, and from then on it is no longer pending.
  const decidedElsewhere = (search: string) => {
    let done = false
    mockApi({
      ...queueRoutes(),
      'GET /api/approve-task': () => (done ? [unscored] : [mudek, unscored]),
      [`GET /api/tasks/${mudek.id}`]: () => recordOf(mudek, done ? { status: 'approved', consequence: null } : {}),
      'PUT /api/approve-task': () => { done = true; return json({ error: 'CONFLICT', message: 'Bu görev zaten işlenmiş' }, 409) },
    })
    return { search }
  }

  it.each([
    ['the first notification, shown without kayit', ''],
    ['a notification named by kayit', `kayit=task:${mudek.id}`],
  ])('409 on %s: the list and the record are asked again, it stays open read-only and the error stays', async (_case, search) => {
    windowOf(1440, 'fine')
    decidedElsewhere(search)
    await renderScreen(<Queue />, { role: 'admin', path: '/management/approvals', search })
    await vi.waitFor(() => expect(recordTitle()).toBe(mudek.description))
    const askedList = sent('GET', '/api/approve-task').length
    const askedRecord = sent('GET', `/api/tasks/${mudek.id}`).length

    await click(inBar(recordBar(), 'Onayla')!)
    await vi.waitFor(() => expect(sent('GET', '/api/approve-task').length).toBeGreaterThan(askedList))
    await vi.waitFor(() => expect(sent('GET', `/api/tasks/${mudek.id}`).length).toBeGreaterThan(askedRecord))
    await vi.waitFor(() => expect(pendingRows()).toHaveLength(1))
    await flush()

    // The list dropped it, the record stays on it, read-only, saying someone else decided it.
    expect(recordTitle()).toBe(mudek.description)
    expect(address()).toBe(`/management/approvals?kayit=task:${mudek.id}`)
    expect(record().textContent).toContain('Bu bildirim işlendi')
    expect(queryAllByRole('button', { within: record() })).toEqual([])
    expect(alerts()).toEqual(['Bu bildirimi sizden önce başka biri işledi.'])
  })

  it('409 on rejecting the open notification closes the reason dialog and says so in the record', async () => {
    windowOf(1440, 'fine')
    decidedElsewhere('')
    await renderScreen(<Queue />, { role: 'admin', path: '/management/approvals' })
    await vi.waitFor(() => expect(recordTitle()).toBe(mudek.description))

    await click(inBar(recordBar(), 'Reddet')!)
    await typeReason('Mükerrer')
    await click(inDialog('Reddet'))
    await vi.waitFor(() => expect(pendingRows()).toHaveLength(1))
    await flush()

    expect(queryAllByRole('dialog')).toEqual([])
    expect(recordTitle()).toBe(mudek.description)
    expect(alerts()).toEqual(['Bu bildirimi sizden önce başka biri işledi.'])
    expect(sent('PUT', '/api/approve-task')).toHaveLength(1)
  })

  it('rejecting the open notification asks why and sends only it', async () => {
    windowOf(1440, 'fine')
    mockApi({ ...queueRoutes(), 'PUT /api/approve-task': { message: 'Görev reddedildi', count: 1, tasks: [{ ...mudek, status: 'rejected' }] } })
    await renderScreen(<Queue />, { role: 'admin', path: '/management/approvals' })
    await vi.waitFor(() => expect(recordTitle()).toBe(mudek.description))
    await choose(unscored.description)

    await click(inBar(recordBar(), 'Reddet')!)
    expect(getByRole('dialog').textContent).toContain('Gerekçe bildirim olarak şu kişiye gider: Ayşe Yıldırım.')
    await typeReason('Mükerrer')
    await click(inDialog('Reddet'))
    await flush()
    expect(sent('PUT', '/api/approve-task').map((call) => call.body)).toEqual([{ taskId: mudek.id, action: 'reject', rejectionReason: 'Mükerrer' }])
  })
})

// The portal's router, small: the person's one record page (ADR-0028) and the exam's own page, else Onaylar (E1 bilet 07).
function QueueAndRecords() {
  useScreenHistory()
  const person = /^\/people\/([^/]+)$/.exec(nav.pathname)?.[1]
  const exam = /^\/calendar\/exams\/([^/]+)$/.exec(nav.pathname)?.[1]
  return <OpenRecordHost><main>{person ? <PersonnelRecordPage id={person} /> : exam ? <ExamRecordPage id={exam} /> : <ApprovalsScreen />}</main></OpenRecordHost>
}
const examOfTask = { id: 'exam-seyir', courseCode: 'DUIM 201', courseName: 'Seyir', date: '2026-12-10', timeSlot: '09:30', classroom: 'A-101' }
const recordsRoutes = () => ({
  ...queueRoutes({ [`GET /api/tasks/${unscored.id}`]: recordOf(unscored, { exam: examOfTask }) }),
  [`GET /api/people/${unscored.assistant.id}/summary`]: { ...unscored.assistant, department: 'GMIM' },
  [`GET /api/exams/${examOfTask.id}`]: { ...examOfTask, status: 'approved', supervisors: [], declined: [], requiredSupervisors: 1, day: 'Perşembe', department: 'GMIM' },
  'GET /api/points': { people: [], canViewDetails: true }, 'GET /api/people': [], 'GET /api/categories': [], 'GET /api/weekly-schedule': [], 'GET /api/exams': [], 'GET /api/exam-supervisors': [], 'GET /api/calendar/tasks': [],
})

describe('approvals queue: to a person or an exam and back to the same notification (E1 bilet 07)', () => {
  it.each([
    // E3.5 bilet 04 and 05: the person and the exam open in the queue pane, the notification kept in the address.
    ['person', unscored.assistant.name, `/management/approvals?kayit=task:${unscored.id}&acik=person:${unscored.assistant.id}`, 'back link'],
    ['person', unscored.assistant.name, `/management/approvals?kayit=task:${unscored.id}&acik=person:${unscored.assistant.id}`, 'browser Back'],
    ['exam', 'DUIM 201 Seyir', `/management/approvals?kayit=task:${unscored.id}&acik=exam:${examOfTask.id}`, 'back link'],
    ['exam', 'DUIM 201 Seyir', `/management/approvals?kayit=task:${unscored.id}&acik=exam:${examOfTask.id}`, 'browser Back'],
  ])('the %s link (%s, %s) opens it; %s returns with the draft, the selection and focus', async (_kind, name, page, returnBy) => {
    windowOf(1440, 'fine')
    mockApi(recordsRoutes())
    await renderScreen(<QueueAndRecords />, { role: 'admin', path: '/management/approvals' })
    await vi.waitFor(() => expect(recordTitle()).toBe(mudek.description))
    await click(rowLink(unscored.description))
    await vi.waitFor(() => expect(recordTitle()).toBe(unscored.description))
    await fill(pointsFields(unscored)[0], '3')
    await choose(mudek.description)
    const source = `/management/approvals?kayit=task:${unscored.id}`

    await click(getByRole('link', { name, within: record() }))
    await vi.waitFor(() => expect(address()).toBe(page))
    expect(nav.push).toHaveBeenCalledTimes(1)
    // The way back names the notification it came from.
    const back = await vi.waitFor(() => getByRole('link', { name: "Elif Şahin'in bildirimi" }))
    expect(back.getAttribute('href')).toBe(source)

    if (returnBy === 'back link') await click(back)
    else window.history.back()
    await vi.waitFor(() => expect(address()).toBe(source))
    await vi.waitFor(() => expect(recordTitle()).toBe(unscored.description))
    expect(pointsFields(unscored)[0].value).toBe('3')
    expect((queryAllByRole('checkbox').find((box) => box.closest('label')?.textContent?.includes(mudek.description)) as HTMLInputElement).checked).toBe(true)
    await vi.waitFor(() => expect(document.activeElement).toBe(getByRole('link', { name, within: record() })))
  })

  it('a person page reached another way does not speak of a notification', async () => {
    windowOf(1440, 'fine')
    mockApi(recordsRoutes())
    await renderScreen(<QueueAndRecords />, { role: 'admin', path: `/people/${unscored.assistant.id}` })
    await vi.waitFor(() => expect(pageText()).toContain(unscored.assistant.name))
    expect(pageText()).not.toContain('bildirimi')
  })
})

describe('approvals screen', () => {
  it.each(['close', 'browser Back'])('returns from a DUİM notification page on %s with its selection, zero-point draft and its row focused', async (returnBy) => {
    const source = '/management/approvals?department=DUIM'
    const target = `/management/approvals?department=DUIM&kayit=task:${unscored.id}`
    mockApi({ ...routes([unscored]), [`GET /api/tasks/${unscored.id}`]: recordOf(unscored, { department: 'DUIM' }) })

    await renderScreen(<Queue />, { role: 'dekan', department: 'DUIM', path: '/management/approvals', search: 'department=DUIM' })
    expect(byLabel(`${unscored.description} puanı`).value).toBe('')
    await choose(unscored.description)
    await fill(byLabel(`${unscored.description} puanı`), '0')
    // Below the queue's width the row opens the notification as a page of its own (E1 bilet 09).
    await click(rowLink(unscored.description))
    await vi.waitFor(() => expect(address()).toBe(target))
    if (returnBy === 'close') await click(getByRole('link', { name: 'Onaylar' }))
    else window.history.back()
    await vi.waitFor(() => expect(address()).toBe(source))
    await vi.waitFor(() => expect(pendingRows()).toHaveLength(1))
    expect(byLabel(`${unscored.description} puanı`).value).toBe('0')
    expect(findButton('1 kaydı onayla')?.disabled).toBe(false)
    await vi.waitFor(() => expect(document.activeElement).toBe(rowLink(unscored.description)))
  })

  it('clears the approval draft on explicit deselection or a department change', async () => {
    mockApi(routes([unscored]))
    const user = userOf('dekan')
    function Portal() {
      useScreenHistory()
      return <PortalContextProvider user={user}><OpenRecordHost><main><ApprovalsScreen /></main></OpenRecordHost></PortalContextProvider>
    }
    await renderScreen(<Portal />, { role: 'dekan', path: '/management/approvals', search: 'department=DUIM' })
    const points = () => byLabel(`${unscored.description} puanı`)
    await choose(unscored.description)
    await fill(points(), '0')
    await choose(unscored.description)
    expect(points().value).toBe('')

    await choose(unscored.description)
    await fill(points(), '0')
    await act(async () => { nav.replace('/management/approvals?department=GMIM') })
    await flush()
    expect(points().value).toBe('')
    expect(findButton('1 kaydı onayla')).toBeUndefined()
    await act(async () => { nav.replace('/management/approvals?department=DUIM') })
    expect(points().value).toBe('')
  })

  // E3.5 bilet 04: the person opens in the queue pane, the Dekan's department kept; one Back returns.
  it("the person's name in the queue record opens them in the pane and one Back returns to the same notification", async () => {
    windowOf(1440, 'fine')
    mockApi({ ...routes([mudek, unscored]), [`GET /api/tasks/${unscored.id}`]: recordOf(unscored, { department: 'DUIM' }), [`GET /api/tasks/${mudek.id}`]: recordOf(mudek, { department: 'DUIM' }), [`GET /api/people/${unscored.assistant.id}/summary`]: { ...unscored.assistant, department: 'DUIM' } })
    const source = `department=DUIM&kayit=task:${unscored.id}`
    await renderScreen(<Queue />, { role: 'dekan', department: 'DUIM', path: '/management/approvals', search: 'department=DUIM' })
    await vi.waitFor(() => expect(recordTitle()).toBe(mudek.description))
    await click(rowLink(unscored.description))
    await vi.waitFor(() => expect(recordTitle()).toBe(unscored.description))
    await fill(byLabel(`${unscored.description} puanı`), '0')
    expect(nav.search).toBe(source)

    await click(getByRole('link', { name: unscored.assistant.name, within: record() }))
    await vi.waitFor(() => expect(address()).toBe(`/management/approvals?${source}&acik=person:${unscored.assistant.id}`))
    expect(nav.push).toHaveBeenCalledTimes(1)
    window.history.back()
    await vi.waitFor(() => expect(nav.search).toBe(source))
    await vi.waitFor(() => expect(recordTitle()).toBe(unscored.description))
    expect(byLabel(`${unscored.description} puanı`).value).toBe('0')
  })

  it('manager sees each waiting task with who and when, and its points in place', async () => {
    mockApi(routes([mudek, unscored], [duty]))
    await renderScreen(<ApprovalsScreen />, { role: 'admin' })

    expect(headings()).toContain(PAGE.approvals)
    const rows = queryAllByRole('listitem', { within: getByRole('region', { name: 'Onay bekleyen kayıtlar' }) })
    expect(rows.map((row) => row.querySelector('[data-slot="meta"]')?.textContent)).toEqual(['Ayşe Yıldırım, 27 Kas', 'Elif Şahin, 26 Kas, puanı siz belirleyin'])
    // K2: no status tag on an approval row; the section says they wait.
    expect(rows.some((row) => row.querySelector('[data-tag]'))).toBe(false)
    expect(byLabel(`${mudek.description} puanı`).value).toBe('4')
    // Below the queue's width, notes and hours are one tap away, on the notification's own page.
    expect(rows[0].querySelector('a')?.getAttribute('href')).toBe('/?kayit=task:task-mudek')
    expect(pageText()).toContain('Staj komisyonu')
    expect(pageText()).toContain('Ekleme')
    // Nothing selected: no decision bar.
    expect(bar()).toBeNull()
  })

  it('asks the department it is showing', async () => {
    mockApi(routes([], []))
    await renderScreen(<ApprovalsScreen />, { role: 'dekan', department: 'DUIM', search: 'department=DUIM' })

    expect(sent('GET', '/api/approve-task')[0].query.get('department')).toBe('DUIM')
    expect(sent('GET', '/api/pending-duty')[0].query.get('department')).toBe('DUIM')
  })

  it("selecting three rows shows '3 kaydı onayla'", async () => {
    const third = { ...mudek, id: 'task-staj', description: 'Staj defteri ön kontrolü', points: 3, assistant: { id: 'u-can', name: 'Can Öztürk' } }
    mockApi(routes([mudek, third, { ...unscored, points: 2, category: { id: 'c', name: 'Genel' } }]))
    await renderScreen(<ApprovalsScreen />, { role: 'admin' })
    await choose(mudek.description)
    await choose(third.description)
    await choose(unscored.description)

    expect(bar()?.textContent).toContain('3 kayıt seçili, toplam 9 puan')
    expect(findButton('3 kaydı onayla')).toBeDefined()
    // Tümünü seç clears when all are chosen.
    await click(queryAllByRole('checkbox').find((el) => el.closest('label')?.textContent === 'Tümünü seç')!)
    await flush()
    expect(bar()).toBeNull()
  })

  it('decides at most 25 at a time: select-all takes the first 25 and says so', async () => {
    const many = Array.from({ length: 30 }, (_, i) => ({ ...mudek, id: `task-${i}`, description: `Kayıt ${i + 1}` }))
    mockApi({ ...routes(many), 'PUT /api/approve-task': approved(...many.slice(0, 25)) })
    await renderScreen(<ApprovalsScreen />, { role: 'admin' })
    await click(queryAllByRole('checkbox').find((el) => el.closest('label')?.textContent?.startsWith('Tümünü seç'))!)
    await flush()

    expect(bar()?.textContent).toContain('25 kayıt seçili')
    expect(pageText()).toContain('Bir seferde en fazla 25 kayıt')
    await choose('Kayıt 30')
    expect(findButton('26 kaydı onayla')?.disabled).toBe(true)
    await choose('Kayıt 30')
    await press('25 kaydı onayla')
    expect((sent('PUT', '/api/approve-task')[0].body as { taskIds: string[] }).taskIds).toHaveLength(25)
  })

  it('the notice appears only after the server confirms, then the rows leave', async () => {
    let answer!: (body: unknown) => void
    let decided = false
    mockApi({ 'GET /api/approve-task': () => (decided ? [] : [mudek, unscored]), 'GET /api/pending-duty': [], 'PUT /api/approve-task': () => new Promise((resolve) => { answer = resolve }) })
    await renderScreen(<ApprovalsScreen />, { role: 'admin' })
    await click(queryAllByRole('checkbox').find((el) => el.closest('label')?.textContent === 'Tümünü seç')!)
    await fill(byLabel(`${unscored.description} puanı`), '3')
    await press('2 kaydı onayla')

    expect(findButton('Gönderiliyor')?.disabled).toBe(true)
    expect(toast.custom).not.toHaveBeenCalled()
    expect(sent('PUT', '/api/approve-task')[0].body).toEqual({ taskIds: ['task-mudek', 'task-erasmus'], action: 'approve', points: { 'task-mudek': 4, 'task-erasmus': 3 } })
    decided = true
    await act(async () => { answer(approved(mudek, { ...unscored, points: 3 })) })
    await flush()
    await flush()
    expect(toast.custom).toHaveBeenCalledTimes(1)
    expect(bar()).toBeNull()
    // The decided rows fade and fold away in place (220 ms, spec E1) while the rest close the gap; they take no input.
    const leaving = queryAllByRole('listitem', { within: getByRole('region', { name: 'Onay bekleyen kayıtlar' }) })
    expect(leaving.map((row) => row.dataset.leaving)).toEqual(['', ''])
    expect(leaving.every((row) => row.hasAttribute('inert'))).toBe(true)
    await act(async () => { await new Promise((resolve) => setTimeout(resolve, 260)) })
    await flush()
    expect(pageText()).toContain('Onay bekleyen kayıt yok')
  })

  it('only rows confirmed in the response leave even when more rows were selected', async () => {
    let decided = false
    mockApi({ 'GET /api/approve-task': () => (decided ? [unscored] : [mudek, unscored]), 'GET /api/pending-duty': [], 'PUT /api/approve-task': () => { decided = true; return approved(mudek) } })
    await renderScreen(<ApprovalsScreen />, { role: 'admin' })
    await choose(mudek.description)
    await choose(unscored.description)
    await fill(byLabel(`${unscored.description} puanı`), '3')
    await press('2 kaydı onayla')
    await flush()

    const rows = () => queryAllByRole('listitem', { within: getByRole('region', { name: 'Onay bekleyen kayıtlar' }) })
    expect(rows().map((row) => [row.textContent?.includes(mudek.description), row.dataset.leaving])).toEqual([[true, ''], [false, undefined]])
    await act(async () => { await new Promise((resolve) => setTimeout(resolve, 260)) })
    await flush()
    expect(rows().map((row) => row.dataset.leaving)).toEqual([undefined])
    expect(pageText()).toContain(unscored.description)
  })

  it('a decided row does not come back while the list is still catching up', async () => {
    // The refreshed list can take longer than the exit; until it lands, the decided row stays out.
    let refreshed!: (body: unknown) => void
    let decided = false
    mockApi({
      'GET /api/approve-task': () => (decided ? new Promise((resolve) => { refreshed = resolve }) : [mudek, unscored]),
      'GET /api/pending-duty': [],
      'PUT /api/approve-task': () => { decided = true; return approved(mudek) },
    })
    await renderScreen(<ApprovalsScreen />, { role: 'admin' })
    await choose(mudek.description)
    await press('1 kaydı onayla')
    await flush()
    await act(async () => { await new Promise((resolve) => setTimeout(resolve, 260)) })
    await flush()

    const titles = () => queryAllByRole('listitem', { within: getByRole('region', { name: 'Onay bekleyen kayıtlar' }) }).map((row) => row.querySelector('[data-slot="title"]')?.textContent)
    expect(titles()).toEqual([unscored.description])
    await act(async () => { refreshed([unscored]) })
    await flush()
    expect(titles()).toEqual([unscored.description])
  })

  it('a row the server sends back is not taken along by the next exit', async () => {
    const third = { ...mudek, id: 'task-staj', description: 'Staj defteri ön kontrolü', assistant: { id: 'u-can', name: 'Can Öztürk' } }
    let round = 0
    mockApi({
      'GET /api/approve-task': () => [[mudek, unscored, third], [unscored, third], [unscored]][round],
      'GET /api/pending-duty': [],
      'PUT /api/approve-task': () => approved([mudek, third][round++]),
    })
    await renderScreen(<ApprovalsScreen />, { role: 'admin' })
    await fill(byLabel(`${unscored.description} puanı`), '3')
    await choose(mudek.description)
    await choose(unscored.description)
    await press('2 kaydı onayla')
    await flush()
    await act(async () => { await new Promise((resolve) => setTimeout(resolve, 260)) })
    await flush()

    const rows = () => queryAllByRole('listitem', { within: getByRole('region', { name: 'Onay bekleyen kayıtlar' }) })
    const titleOf = (row: HTMLElement) => row.querySelector('[data-slot="title"]')?.textContent
    // The refreshed list still has it: it is back, an ordinary row.
    expect(rows().map(titleOf)).toEqual([unscored.description, third.description])
    await choose(third.description)
    await press('1 kaydı onayla')
    await flush()

    const during = rows().map((row) => [titleOf(row), row.dataset.leaving, row.hasAttribute('inert')])
    expect(during).toEqual([[unscored.description, undefined, false], [third.description, '', true]])
  })

  it('after the rows leave, focus is on the page heading, not lost', async () => {
    let decided = false
    mockApi({ 'GET /api/approve-task': () => (decided ? [unscored] : [mudek, unscored]), 'GET /api/pending-duty': [], 'PUT /api/approve-task': () => { decided = true; return approved(mudek) } })
    await renderScreen(<ApprovalsScreen />, { role: 'admin' })
    await choose(mudek.description)
    findButton('1 kaydı onayla')!.focus()
    await press('1 kaydı onayla')
    await flush()
    await act(async () => { await new Promise((resolve) => setTimeout(resolve, 260)) })
    await flush()

    expect(document.activeElement?.tagName).toBe('H1')
    expect(document.activeElement?.textContent).toBe(PAGE.approvals)
  })

  it('with reduced motion the rows go when their 150 ms fade ends', async () => {
    const original = window.matchMedia
    window.matchMedia = vi.fn((query: string) => ({ ...original(query), matches: query.includes('prefers-reduced-motion: reduce') })) as typeof window.matchMedia
    try {
      let decided = false
      mockApi({ 'GET /api/approve-task': () => (decided ? [unscored] : [mudek, unscored]), 'GET /api/pending-duty': [], 'PUT /api/approve-task': () => { decided = true; return approved(mudek) } })
      await renderScreen(<ApprovalsScreen />, { role: 'admin' })
      await choose(mudek.description)
      await press('1 kaydı onayla')
      await flush()
      await act(async () => { await new Promise((resolve) => setTimeout(resolve, 180)) })
      await flush()

      expect(pageText()).not.toContain(mudek.description)
    } finally {
      window.matchMedia = original
    }
  })

  it('keeps approval controls at touch size', async () => {
    mockApi(routes([mudek]))
    await renderScreen(<ApprovalsScreen />, { role: 'admin' })
    const all = queryAllByRole('checkbox').find((box) => box.closest('label')?.textContent === 'Tümünü seç')!
    expect([...all.closest('label')!.classList]).toContain('lg:not-any-pointer-coarse:min-h-8')
    expect([...byLabel(`${mudek.description} puanı`).classList]).toContain('lg:not-any-pointer-coarse:h-9')
  })

  it('uses 16 px for the touch points input', async () => {
    mockApi(routes([mudek]))
    await renderScreen(<ApprovalsScreen />, { role: 'admin' })
    expect([...byLabel(`${mudek.description} puanı`).classList]).toEqual(expect.arrayContaining(['text-base', 'not-any-pointer-coarse:text-sm']))
  })

  it('shows the points unit beside the input on phones', async () => {
    mockApi(routes([unscored]))
    await renderScreen(<ApprovalsScreen />, { role: 'admin' })
    const input = byLabel(`${unscored.description} puanı`)
    expect(input.nextElementSibling?.textContent).toBe('puan')
    expect(input.nextElementSibling?.classList.contains('hidden')).toBe(false)
    expect(input.getAttribute('placeholder')).toBeNull()
  })

  it('places the floating approvals bar above the keyboard without tab space', async () => {
    mockApi(routes([mudek]))
    await renderScreen(<ApprovalsScreen />, { role: 'admin' })
    await choose(mudek.description)
    expect(bar()?.closest('[class~="fixed"]')?.className).toContain('bottom-[calc(var(--phone-tabs-space)+var(--keyboard-inset)+0.75rem)]')
  })

  it('points field is editable before approval', async () => {
    mockApi({ ...routes([mudek]), 'PUT /api/approve-task': approved({ ...mudek, points: 6 }) })
    await renderScreen(<ApprovalsScreen />, { role: 'admin' })
    await fill(byLabel(`${mudek.description} puanı`), '6')
    await choose(mudek.description)
    await press('1 kaydı onayla')

    expect(sent('PUT', '/api/approve-task')[0].body).toMatchObject({ action: 'approve', points: { 'task-mudek': 6 } })
  })

  it('a categorized zero-point task can be approved at its starting value', async () => {
    mockApi({ ...routes([{ ...mudek, points: 0 }]), 'PUT /api/approve-task': approved({ ...mudek, points: 0 }) })
    await renderScreen(<ApprovalsScreen />, { role: 'admin' })
    expect(byLabel(`${mudek.description} puanı`).value).toBe('0')
    await choose(mudek.description)

    expect(findButton('1 kaydı onayla')?.disabled).toBe(false)
    await press('1 kaydı onayla')
    expect(sent('PUT', '/api/approve-task')[0].body).toEqual({ taskIds: ['task-mudek'], action: 'approve', points: { 'task-mudek': 0 } })
  })

  it('a task with no points and no category asks the reviewer for points before approving', async () => {
    mockApi({ ...routes([unscored]), 'PUT /api/approve-task': approved({ ...unscored, points: 3 }) })
    await renderScreen(<ApprovalsScreen />, { role: 'admin' })
    expect(byLabel(`${unscored.description} puanı`).value).toBe('')
    await choose(unscored.description)

    expect(bar()?.textContent).toContain('Seçtiğiniz kayıtlardan birine puan verin.')
    expect(findButton('1 kaydı onayla')?.disabled).toBe(true)
    await fill(byLabel(`${unscored.description} puanı`), '3')
    expect(findButton('1 kaydı onayla')?.disabled).toBe(false)
    await press('1 kaydı onayla')
    expect(sent('PUT', '/api/approve-task')[0].body).toMatchObject({ taskIds: ['task-erasmus'], points: { 'task-erasmus': 3 } })
  })

  it('reject asks for a reason and sends it', async () => {
    mockApi({ ...routes([mudek, unscored]), 'PUT /api/approve-task': { message: 'Görev reddedildi', count: 1, tasks: [{ ...unscored, status: 'rejected' }] } })
    await renderScreen(<ApprovalsScreen />, { role: 'admin' })
    await choose(unscored.description)
    await press('Reddet')

    expect(getByRole('dialog').textContent).toContain('Gerekçe bildirim olarak şu kişiye gider: Elif Şahin.')
    expect(inDialog('Reddet').disabled).toBe(true)
    await typeReason('Barem dışı iş')
    await click(inDialog('Reddet'))
    await flush()

    expect(sent('PUT', '/api/approve-task').map((call) => call.body)).toEqual([{ taskIds: ['task-erasmus'], action: 'reject', rejectionReason: 'Barem dışı iş' }])
  })

  it('a failed batch keeps the rows selected and shows the error', async () => {
    mockApi({ ...routes([mudek]), 'PUT /api/approve-task': json({ error: 'CONFLICT', message: 'Bu görev zaten işlenmiş' }, 409) })
    await renderScreen(<ApprovalsScreen />, { role: 'admin' })
    await choose(mudek.description)
    await press('1 kaydı onayla')

    expect(alerts()).toEqual(['Bu görev zaten işlenmiş'])
    expect(toast.custom).not.toHaveBeenCalled()
    expect(findButton('1 kaydı onayla')?.disabled).toBe(false)
    expect((queryAllByRole('checkbox').find((el) => el.closest('label')?.textContent?.includes(mudek.description)) as HTMLInputElement).checked).toBe(true)
  })

  it('pending duty changes are still listed and approvable', async () => {
    mockApi({ ...routes([], [duty]), 'PUT /api/pending-duty': { message: 'Değişiklik onaylandı' } })
    await renderScreen(<ApprovalsScreen />, { role: 'admin' })
    await press('Onayla')
    await press('Reddet')

    expect(sent('PUT', '/api/pending-duty').map((call) => call.body)).toEqual([
      { changeId: 'duty-1', action: 'approve' },
      { changeId: 'duty-1', action: 'reject' },
    ])
  })

  it('shows the empty state text for both lists', async () => {
    mockApi(routes([], []))
    await renderScreen(<ApprovalsScreen />, { role: 'admin' })

    expect(pageText()).toContain('Onay bekleyen kayıt yok')
    expect(pageText()).toContain('Bekleyen değişiklik yok')
  })

  it('shows an error with a retry button that asks both lists again', async () => {
    let attempt = 0
    mockApi({ 'GET /api/approve-task': () => (++attempt <= 1 ? json({ error: 'X' }, 500) : [mudek]), 'GET /api/pending-duty': () => (attempt <= 1 ? json({ error: 'X' }, 500) : []) })
    await renderScreen(<ApprovalsScreen />, { role: 'admin' })

    expect(pageText()).toContain('Onaylar alınamadı')
    await press('Yeniden dene')
    expect(sent('GET', '/api/approve-task')).toHaveLength(2)
    expect(pageText()).toContain('MÜDEK öz değerlendirme raporu tablo girişi')
  })

  it('says which list failed when only one does', async () => {
    mockApi({ ...routes([mudek]), 'GET /api/pending-duty': json({ error: 'X' }, 500) })
    await renderScreen(<ApprovalsScreen />, { role: 'admin' })

    expect(pageText()).toContain('Daimi görev onayları alınamadı')
    expect(pageText()).toContain('MÜDEK öz değerlendirme raporu tablo girişi')
    expect(alerts()).toEqual(['Daimi görev onayları alınamadı.'])
  })

  it('shows no empty or error text while loading', async () => {
    mockApi({ 'GET /api/approve-task': () => new Promise(() => {}), 'GET /api/pending-duty': () => new Promise(() => {}) })
    await renderScreen(<ApprovalsScreen />, { role: 'admin' })

    expect(pageText()).not.toContain('Onay bekleyen kayıt yok')
    expect(pageText()).not.toContain('alınamadı')
  })
})

describe("the person's tasks of the term in the queue record (E1 bilet 05)", () => {
  // A task of Ayşe's in the term on day `day` of November, similar or not.
  const termTask = (day: number, benzer: boolean, extra: Record<string, unknown> = {}) => ({
    id: `t-${day}`, number: day, description: `Görev ${day} Kasım`, hoursWorked: null, date: `2026-11-${String(day).padStart(2, '0')}T00:00:00.000Z`, points: 2,
    status: 'approved', source: 'manual', notes: null, rejectionReason: null, assistantId: 'u-ayse', categoryId: 'cat-rapor', createdAt: '2026-11-01T00:00:00.000Z',
    assistant: { id: 'u-ayse', name: 'Ayşe Yıldırım', department: 'GMIM', totalPoints: 20, isActive: true }, category: { id: 'cat-rapor', name: 'Rapor', points: 2 }, benzer, ...extra,
  })
  const terms = () => getByRole('region', { name: "Ayşe Yıldırım'ın bu dönem görevleri" })
  const termRows = () => queryAllByRole('listitem', { within: terms() })
  async function openQueue(period: unknown) {
    windowOf(1440, 'fine')
    mockApi(queueRoutes({ 'GET /api/tasks': period }))
    await renderScreen(<Queue />, { role: 'admin', path: '/management/approvals' })
    await vi.waitFor(() => expect(recordTitle()).toBe(mudek.description))
  }

  it('shows the similar ones first and marked, then the newest up to five, each with day, barem, points and status', async () => {
    const items = [termTask(25, true), termTask(3, true, { status: 'pending' }), termTask(28, false), termTask(20, false), termTask(18, false), termTask(10, false)]
    await openQueue(periodOf(items))

    await vi.waitFor(() => expect(termRows()).toHaveLength(5))
    expect(termRows().map((row) => row.querySelector('[data-slot="title"]')?.textContent)).toEqual(['Görev 25 Kasım', 'Görev 3 Kasım', 'Görev 28 Kasım', 'Görev 20 Kasım', 'Görev 18 Kasım'])
    // The mark is a word, not a colour alone, and only on the similar ones.
    expect(termRows().map((row) => row.querySelector('[data-slot="mark"]')?.textContent ?? null)).toEqual(['Benzer', 'Benzer', null, null, null])
    const first = termRows()[0]
    // The day before the barem: on a phone the line is cut at its end, and the day must stay (görsel inceleme 7).
    expect(first.querySelector('[data-slot="meta"]')?.textContent).toBe('BenzerOnaylandı, 25 Kas, Rapor')
    expect(first.querySelector('[data-slot="value"]')?.textContent).toBe('2 puan')
    expect(termRows()[1].querySelector('[data-tag]')?.textContent).toBe('Onay bekliyor')
    expect(terms().textContent).toContain('Tümü (6)')
    expect(terms().textContent).not.toContain('Benzer görev yok')
    // Each row opens the task in the queue pane, over the notification (ADR-0029 madde 3).
    expect(termRows()[0].querySelector('a')?.getAttribute('href')).toBe('/management/approvals?acik=task:t-25')
  })

  it('more than five similar: the first five and "N benzer daha"', async () => {
    const items = [27, 26, 25, 24, 23, 22, 21].map((day) => termTask(day, true)).concat(termTask(28, false))
    await openQueue(periodOf(items))

    await vi.waitFor(() => expect(termRows()).toHaveLength(5))
    expect(termRows().every((row) => row.querySelector('[data-slot="mark"]'))).toBe(true)
    expect(terms().textContent).toContain('2 benzer daha')
    expect(terms().textContent).toContain('Tümü (8)')
  })

  it('no similar task says so above the newest ones', async () => {
    await openQueue(periodOf([termTask(28, false), termTask(20, false)]))

    await vi.waitFor(() => expect(termRows()).toHaveLength(2))
    expect(terms().textContent).toContain('Benzer görev yok')
  })

  it('no task in the term is one line', async () => {
    await openQueue(periodOf([]))

    await vi.waitFor(() => expect(terms().textContent).toContain('Bu dönem görev yok'))
    expect(terms().textContent).not.toContain('Benzer görev yok')
    expect(termRows()).toHaveLength(0)
  })

  it('without an open term the heading says "son görevleri", never "bu dönem"', async () => {
    await openQueue(periodOf([termTask(28, true)], { donemAcik: false }))

    const section = await vi.waitFor(() => getByRole('region', { name: "Ayşe Yıldırım'ın son görevleri" }))
    expect(section.textContent).not.toMatch(/bu dönem/i)
  })

  it("asks for the notification's person, similar to it, in the term", async () => {
    await openQueue(periodOf())

    await vi.waitFor(() => expect(sent('GET', '/api/tasks')).not.toHaveLength(0))
    const query = sent('GET', '/api/tasks')[0].query
    expect(Object.fromEntries(query)).toMatchObject({ donem: 'acik', benzer: mudek.id, assistantId: mudek.assistant.id, department: 'GMIM' })
  })

  it("asks for the person's tasks as soon as the list names the notification, not after its record", async () => {
    windowOf(390, 'coarse')
    mockApi(queueRoutes({ [`GET /api/tasks/${unscored.id}`]: () => new Promise(() => {}) }))
    await renderScreen(<Queue />, { role: 'admin', path: '/management/approvals' })
    await click(rowLink(unscored.description))

    await vi.waitFor(() => expect(sent('GET', '/api/tasks')).not.toHaveLength(0))
    expect(Object.fromEntries(sent('GET', '/api/tasks')[0].query)).toMatchObject({ donem: 'acik', benzer: unscored.id, assistantId: unscored.assistant.id, department: 'GMIM' })
    expect(sent('GET', `/api/tasks/${unscored.id}`)).toHaveLength(1)
  })

  it('while the tasks load the decision bar says so and Onayla stays usable', async () => {
    let arrive: (value: unknown) => void = () => {}
    windowOf(1440, 'fine')
    mockApi(queueRoutes({ 'GET /api/tasks': () => new Promise((resolve) => { arrive = resolve }) }))
    await renderScreen(<Queue />, { role: 'admin', path: '/management/approvals' })
    await vi.waitFor(() => expect(recordBar()).not.toBeNull())

    expect(recordBar()?.textContent).toContain('Kişinin görevleri yükleniyor.')
    expect(inBar(recordBar(), 'Onayla')?.disabled).toBe(false)
    await act(async () => arrive(periodOf([termTask(28, false)])))
    await vi.waitFor(() => expect(termRows()).toHaveLength(1))
    expect(recordBar()?.textContent).not.toContain('yükleniyor')
  })

  it("the Dekan's DUİM notification asks in DUİM", async () => {
    windowOf(1440, 'fine')
    mockApi({ ...routes([mudek]), [`GET /api/tasks/${mudek.id}`]: recordOf(mudek, { department: 'DUIM' }) })
    await renderScreen(<Queue />, { role: 'dekan', department: 'DUIM', path: '/management/approvals', search: 'department=DUIM' })
    await vi.waitFor(() => expect(recordTitle()).toBe(mudek.description))

    await vi.waitFor(() => expect(sent('GET', '/api/tasks')).not.toHaveLength(0))
    expect(sent('GET', '/api/tasks').every((call) => call.query.get('department') === 'DUIM')).toBe(true)
    expect(sent('GET', '/api/tasks')[0].query.get('benzer')).toBe(mudek.id)
  })
})

describe('entering the queue from a bell notification or a mail (E1 bilet 08)', () => {
  const bellHref = (relatedId: string) => notificationHref({ title: 'Onay Bekleyen Görev', type: 'task_pending', relatedId, taskDepartment: 'GMIM' }, 'admin')!

  it('a bell link opens the notification it names, not the first one', async () => {
    windowOf(1440, 'fine')
    mockApi(queueRoutes())
    const href = bellHref(unscored.id)
    const [path, search] = href.split('?')
    await renderScreen(<Queue />, { role: 'admin', path, search })

    await vi.waitFor(() => expect(recordTitle()).toBe(unscored.description))
    expect(rowLink(unscored.description).getAttribute('aria-current')).toBe('true')
    expect(address()).toBe(href)
  })

  it('a bell link to a notification already decided opens it read-only', async () => {
    windowOf(1440, 'fine')
    const done = { ...mudek, id: 'task-done', description: 'Staj defteri ön kontrolü' }
    mockApi(queueRoutes({ 'GET /api/tasks/task-done': recordOf(done, { status: 'approved', consequence: null }) }))
    const [path, search] = bellHref(done.id).split('?')
    await renderScreen(<Queue />, { role: 'admin', path, search })

    await vi.waitFor(() => expect(recordTitle()).toBe(done.description))
    expect(record().textContent).toContain('Bu bildirim işlendi')
    expect(queryAllByRole('button', { within: record() })).toEqual([])
  })

  it('a notification link saved in the old ?peek=task: form becomes ?kayit= in place', async () => {
    windowOf(1440, 'fine')
    mockApi(queueRoutes())
    await renderScreen(<Queue />, { role: 'admin', path: '/management/approvals', search: `department=GMIM&peek=task:${unscored.id}` })

    await vi.waitFor(() => expect(address()).toBe(`/management/approvals?department=GMIM&kayit=task:${unscored.id}`))
    await vi.waitFor(() => expect(recordTitle()).toBe(unscored.description))
    expect(nav.push).not.toHaveBeenCalled()
  })
})

describe('every task of the person in the same record (E1 bilet 06)', () => {
  // 45 tasks of Ayşe's: two similar, then the newest. The fake server pages and searches like GET /api/tasks?donem=acik.
  const task = (n: number) => ({
    id: `p-${n}`, number: n, description: n % 3 === 0 ? `Rapor yazımı ${n}` : `Toplantı ${n}`, hoursWorked: null, date: '2026-11-20T00:00:00.000Z', points: 1,
    status: 'approved', source: 'manual', notes: null, rejectionReason: null, assistantId: 'u-ayse', categoryId: null, createdAt: '2026-11-20T00:00:00.000Z',
    assistant: { id: 'u-ayse', name: 'Ayşe Yıldırım', department: 'GMIM', totalPoints: 20, isActive: true }, category: null, benzer: n <= 2,
  })
  const everyTask = Array.from({ length: 45 }, (_, i) => task(i + 1))
  const periodRoute = (call: { query: URLSearchParams }) => {
    const search = call.query.get('search')?.toLocaleLowerCase('tr') ?? ''
    const found = everyTask.filter((row) => row.description.toLocaleLowerCase('tr').includes(search))
    const page = Number(call.query.get('page') ?? 1)
    const pageSize = Number(call.query.get('pageSize') ?? 20)
    return periodOf(found.slice((page - 1) * pageSize, page * pageSize), { page, pageSize, total: found.length, totalPages: Math.ceil(found.length / pageSize) })
  }
  const terms = () => getByRole('region', { name: "Ayşe Yıldırım'ın bu dönem görevleri" })
  const termRows = () => queryAllByRole('listitem', { within: terms() })
  const lastPeriodQuery = () => Object.fromEntries(sent('GET', '/api/tasks').at(-1)!.query)
  const toggle = () => queryAllByRole('button', { within: terms() }).find((button) => button.hasAttribute('aria-expanded')) as HTMLButtonElement
  const notice = `kayit=task:${mudek.id}`

  async function openQueue(search = '', routes: Record<string, unknown> = {}) {
    windowOf(1440, 'fine')
    mockApi(queueRoutes({ 'GET /api/tasks': periodRoute, ...routes }))
    await renderScreen(<Queue />, { role: 'admin', path: '/management/approvals', search })
    await vi.waitFor(() => expect(recordTitle()).toBe(mudek.description))
    await vi.waitFor(() => expect(termRows().length).toBeGreaterThan(0))
  }

  it('"Tümü" opens pages of 20 with a search in the same record, the decision bar stays, "Daralt" closes it', async () => {
    await openQueue()
    expect(termRows()).toHaveLength(5)
    expect(toggle().textContent).toBe('Tümü (45)')
    expect(toggle().getAttribute('aria-expanded')).toBe('false')
    const before = window.history.length

    await click(toggle())
    await vi.waitFor(() => expect(termRows()).toHaveLength(20))
    expect(address()).toBe(`/management/approvals?gorevler=ac&${notice}`)
    expect(lastPeriodQuery()).toMatchObject({ page: '1', pageSize: '20', benzer: mudek.id })
    expect(toggle().textContent).toBe('Daralt')
    expect(toggle().getAttribute('aria-expanded')).toBe('true')
    // Similar ones stay first.
    expect(termRows().slice(0, 2).every((row) => row.querySelector('[data-slot="mark"]'))).toBe(true)
    // The decision bar is still under the record, outside the part that scrolls.
    const footer = record().querySelector('[data-part="record-footer"]')!
    expect(queryAllByRole('button', { within: footer as HTMLElement }).map((button) => button.textContent)).toEqual(['Reddet', 'Onayla'])
    expect(footer.contains(terms())).toBe(false)

    await click(findButton('Sonraki')!)
    await vi.waitFor(() => expect(address()).toBe(`/management/approvals?gorevler=ac&sayfa=2&${notice}`))
    await vi.waitFor(() => expect(terms().textContent).toContain('Sayfa 2 / 3'))
    expect(lastPeriodQuery()).toMatchObject({ page: '2', pageSize: '20' })

    await fill(byLabel('Görevlerde ara'), 'rapor')
    // A new search starts at the first page.
    await vi.waitFor(() => expect(address()).toBe(`/management/approvals?gorevler=ac&ara=rapor&${notice}`))
    await vi.waitFor(() => expect(termRows()).toHaveLength(15))
    expect(lastPeriodQuery()).toMatchObject({ search: 'rapor', page: '1' })
    expect(termRows().every((row) => row.textContent?.includes('Rapor yazımı'))).toBe(true)

    await click(toggle())
    await vi.waitFor(() => expect(address()).toBe(`/management/approvals?${notice}`))
    await vi.waitFor(() => expect(termRows()).toHaveLength(5))
    expect(toggle().textContent).toBe('Tümü (45)')
    // Opening, paging, searching and closing replace the address; none is a step back.
    expect(window.history.length).toBe(before)
    expect(nav.push).not.toHaveBeenCalled()
  })

  // E3.5 bilet 05 (ADR-0029 madde 3): the task opens in the queue pane, a step over the notification.
  it('a task opens in the pane and Back brings the notification, the page and the search back', async () => {
    const source = `gorevler=ac&sayfa=2&ara=toplant%C4%B1&${notice}`
    const records = Object.fromEntries(everyTask.map((row) => [`GET /api/tasks/${row.id}`, { ...row, assignedBy: null, exam: null, department: 'GMIM', consequence: null }]))
    await openQueue(source, records)
    await vi.waitFor(() => expect(terms().textContent).toContain('Sayfa 2 / 2'))
    expect(byLabel('Görevlerde ara').value).toBe('toplantı')
    const opened = termRows()[0].querySelector('a')!
    const id = opened.getAttribute('href')!.split('acik=task:').at(-1)

    await click(opened)
    await vi.waitFor(() => expect(address()).toBe(`/management/approvals?${source}&acik=task:${id}`))
    expect(nav.push).toHaveBeenCalledTimes(1)
    window.history.back()
    await vi.waitFor(() => expect(nav.search).toBe(source))
    await vi.waitFor(() => expect(terms().textContent).toContain('Sayfa 2 / 2'))
    expect(recordTitle()).toBe(mudek.description)
    expect(byLabel('Görevlerde ara').value).toBe('toplantı')
    // The second page of the 30 "Toplantı" tasks.
    expect(termRows()).toHaveLength(10)
    expect(termRows().every((row) => row.textContent?.includes('Toplantı'))).toBe(true)
  })

  it('another notification starts with its tasks closed', async () => {
    await openQueue(`gorevler=ac&sayfa=2&${notice}`)
    await click(rowLink(unscored.description))
    await vi.waitFor(() => expect(address()).toBe(`/management/approvals?kayit=task:${unscored.id}`))
  })
})
