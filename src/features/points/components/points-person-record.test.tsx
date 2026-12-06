import { afterEach, describe, expect, it, vi } from 'vitest'
import { usePathname } from 'next/navigation'
import { OpenRecordHost } from '@/components/entity/open-record-host'
import { PersonnelRecordPage } from '@/features/people/components/personnel-record-page'
import { PointsScreen } from '@/features/points/components/points-screen'
import type { PersonSummary } from '@/features/points/types'
import { ALL_ROLES, pointsResponse } from '@/test/fixtures'
import { click, findLink, flush, getByRole, mockApi, nav, press, queryAllByRole, renderScreen, useScreenHistory } from '@/test/screen'

// G32 (E3.5 bilet 03, 10 and 13; ADR-0029 madde 2 and 6): a person pressed in the Görevlendirme sırası opens in that
// screen and behaves as Personel's person. Wide with a mouse (≥1280 px, fine pointer) the list and the record stand in
// the queue layout (list on the left, record on the right); narrower or by touch it is the page under the Sıra with
// "‹ Görevlendirme sırası". The person is the screen's own selection, the address path (/points/<id>, as /people/<id>);
// a record opened over the person is a step in `acik`, and the person stays marked in the list under it.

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

const summary = (id: string, name: string, rank: number): PersonSummary => ({ id, name, role: 'user', isActive: true, totalPoints: 8, rank, total: 10 })
const task = {
  id: 't-1', description: 'Laboratuvar föyü', date: '2026-11-20T00:00:00.000Z', points: 2, status: 'approved', origin: 'assignment', department: 'GMIM',
  assistant: { id: 'u-emre', name: 'Emre Aydın' }, category: { id: 'c-1', name: 'Laboratuvar' },
}
const periodTasks = (items: unknown[]) => ({ items, page: 1, pageSize: 50, total: items.length, totalPages: 1, kip: 'kisi', donemAcik: true, aralik: { from: '2026-11-01', to: null }, onayliSayi: items.length })

// The Sıra's routes, small: the screen (the points layout) around /points and /points/<id>.
function Sira() {
  useScreenHistory()
  const id = /^\/points\/([^/]+)$/.exec(usePathname())?.[1]
  // As in the portal: the shell's <main> holds OpenRecordHost, which holds the screen.
  return <main><OpenRecordHost><PointsScreen>{id ? <PersonnelRecordPage id={id} /> : null}</PointsScreen></OpenRecordHost></main>
}

async function openSira(role: (typeof ALL_ROLES)[number], path = '/points') {
  mockApi({
    'GET /api/points': pointsResponse(role === 'user' ? 'user' : 'manager'),
    'GET /api/people/u-emre/summary': summary('u-emre', 'Emre Aydın', 1),
    'GET /api/people/u-mehmet/summary': summary('u-mehmet', 'Mehmet Kaplan', 2),
    'GET /api/people/user-1/summary': summary('user-1', 'Can Öztürk', 6),
    'GET /api/tasks': (call: { query: URLSearchParams }) => periodTasks([{ ...task, assistant: { id: call.query.get('assistantId'), name: '' } }]),
    'GET /api/tasks/t-1': { ...task, assistant: { id: role === 'user' ? 'user-1' : 'u-emre', name: role === 'user' ? 'Can Öztürk' : 'Emre Aydın' }, categoryId: 'c-1', notes: null, events: [] },
  })
  await renderScreen(<Sira />, { role, path, search: dept(role) })
}

const dept = (role: string) => role === 'dekan' ? 'department=GMIM' : ''
const withDept = (role: string, path: string) => role === 'dekan' ? `${path}?department=GMIM` : path
const list = () => getByRole('list', { name: 'Görevlendirme sırası' })
const rowLink = (name: string) => [...list().querySelectorAll<HTMLAnchorElement>('a')].find((link) => link.textContent?.includes(name))!
const queues = () => document.querySelectorAll('[data-part="queue-layout"]')
const recordPane = () => document.querySelector<HTMLElement>('[data-slot="queue-record"]')!

async function settle() {
  for (let i = 0; i < 4; i++) await flush()
}

describe.each(ALL_ROLES)('G32 Sıra → kişi kaydı (%s)', (role) => {
  it('wide with a mouse: the person is the selection, in the queue layout beside the list; close returns to the row', async () => {
    screenOf(1440, true)
    await openSira(role)
    const emre = rowLink('Emre Aydın')
    expect(emre.getAttribute('href')).toBe(withDept(role, '/points/u-emre'))
    await click(emre)
    await settle()

    expect(nav.pathname).toBe('/points/u-emre')
    expect(nav.search).toBe(dept(role))
    // One queue layout, the part Onaylar and Personel use: the list in its left pane, the record in its right pane.
    const record = await vi.waitFor(() => getByRole('region', { name: 'Seçili kişi' }))
    expect(queues()).toHaveLength(1)
    expect(queues()[0].querySelector('[data-slot="queue-list"]')!.contains(list())).toBe(true)
    expect(document.querySelector('[data-part="record-panel"]')).toBeNull()
    const heading = await vi.waitFor(() => getByRole('heading', { name: 'Emre Aydın', within: record }))
    expect(rowLink('Emre Aydın').getAttribute('aria-current')).toBe('true')
    // As in Personel the person's name starts the pane: the close button stands in the name's row, no row of its own.
    const close = getByRole('button', { name: 'Paneli kapat (Esc)', within: record })
    expect(heading.parentElement!.contains(close)).toBe(true)
    expect(record.querySelector('[data-slot="record-head"]')).toBeNull()

    // Another person: the selection moves in place, replaced in history, not stacked.
    const depth = window.history.length
    await click(rowLink('Mehmet Kaplan'))
    await settle()
    expect(nav.pathname).toBe('/points/u-mehmet')
    await vi.waitFor(() => getByRole('heading', { name: 'Mehmet Kaplan', within: recordPane() }))
    expect(window.history.length).toBe(depth)
    expect(rowLink('Mehmet Kaplan').getAttribute('aria-current')).toBe('true')
    expect(rowLink('Emre Aydın').hasAttribute('aria-current')).toBe(false)

    await press('Paneli kapat (Esc)')
    await vi.waitFor(() => expect(nav.pathname).toBe('/points'))
    expect(nav.search).toBe(dept(role))
    // Closed, the order fills the screen again and focus is back on the row that opened the record.
    await vi.waitFor(() => expect(queues()).toHaveLength(0))
    expect(queryAllByRole('region', { name: 'Seçili kişi' })).toEqual([])
    await vi.waitFor(() => expect(document.activeElement).toBe(rowLink('Emre Aydın')))
  })

  it('wide with a mouse: Esc closes the record', async () => {
    screenOf(1280, true)
    await openSira(role)
    await click(rowLink('Emre Aydın'))
    await settle()
    await vi.waitFor(() => getByRole('heading', { name: 'Emre Aydın', within: recordPane() }))

    document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
    await vi.waitFor(() => expect(nav.pathname).toBe('/points'))
  })

  // ADR-0024 madde 9, as Personel: with a record beside the list each arrow step is a selection, focus stays in the list.
  it('wide with a mouse: the arrow keys walk the list, each step a selection', async () => {
    screenOf(1440, true)
    await openSira(role, '/points/u-emre')
    await vi.waitFor(() => getByRole('heading', { name: 'Emre Aydın', within: recordPane() }))
    rowLink('Emre Aydın').focus()
    rowLink('Emre Aydın').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }))
    await settle()
    expect(nav.pathname).toBe('/points/u-mehmet')
    expect(document.activeElement).toBe(rowLink('Mehmet Kaplan'))
    await vi.waitFor(() => getByRole('heading', { name: 'Mehmet Kaplan', within: recordPane() }))
    rowLink('Mehmet Kaplan').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, cancelable: true }))
    await settle()
    expect(nav.pathname).toBe('/points/u-emre')
    expect(document.activeElement).toBe(rowLink('Emre Aydın'))
  })

  // Madde 3 and 6: a task opened from the person is a step over the selection; the person stays marked in the list.
  it('wide with a mouse: a task opened in the person is a step, the person stays selected in the list', async () => {
    // A manager sees anyone's tasks of the period, an Ar.Gör their own (ADR-0023).
    const [id, name] = role === 'user' ? ['user-1', 'Can Öztürk'] : ['u-emre', 'Emre Aydın']
    screenOf(1440, true)
    await openSira(role, `/points/${id}`)
    const taskLink = await vi.waitFor(() => { const link = recordPane().querySelector<HTMLAnchorElement>('a[href*="t-1"]'); if (!link) throw new Error('no task row'); return link })
    expect(taskLink.getAttribute('href')).toBe(`/points/${id}?${dept(role) ? `${dept(role)}&` : ''}acik=task:t-1`)
    await click(taskLink)
    await settle()
    expect(nav.pathname).toBe(`/points/${id}`)
    expect(nav.search).toBe(`${dept(role) ? `${dept(role)}&` : ''}acik=task:t-1`)
    await vi.waitFor(() => getByRole('region', { name: 'Görev kaydı' }))
    expect(queues()).toHaveLength(1)
    expect(rowLink(name).getAttribute('aria-current')).toBe('true')
    // The step's way back names the person under it.
    expect(findLink(name)).toBeTruthy()
  })

  it.each([[1279, true], [1024, false], [375, false]] as const)('at %i px (mouse: %s) the record is the page under the Sıra, "‹ Görevlendirme sırası" returns', async (width, fine) => {
    screenOf(width, fine)
    await openSira(role)
    await click(rowLink('Emre Aydın'))
    await settle()

    expect(nav.pathname).toBe('/points/u-emre')
    await vi.waitFor(() => getByRole('heading', { name: 'Emre Aydın' }))
    expect(queryAllByRole('list', { name: 'Görevlendirme sırası' })).toEqual([])
    expect(queues()).toHaveLength(0)
    const back = findLink('Görevlendirme sırası')!
    expect(back.getAttribute('href')).toBe(withDept(role, '/points'))

    await click(back)
    await vi.waitFor(() => expect(nav.pathname).toBe('/points'))
    await vi.waitFor(() => expect(document.activeElement).toBe(rowLink('Emre Aydın')))
  })
})
