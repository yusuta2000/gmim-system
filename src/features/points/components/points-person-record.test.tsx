import { afterEach, describe, expect, it, vi } from 'vitest'
import { OpenRecordHost } from '@/components/entity/open-record-host'
import { PointsScreen } from '@/features/points/components/points-screen'
import type { PersonSummary } from '@/features/points/types'
import { ALL_ROLES, pointsResponse } from '@/test/fixtures'
import { click, findLink, flush, getByRole, mockApi, nav, press, queryAllByRole, renderScreen, useScreenHistory } from '@/test/screen'

// G32 (E3.5 bilet 03 and 10, ADR-0029 madde 2): a person pressed in the Görevlendirme sırası opens in that screen. Wide
// with a mouse (≥1280 px, fine pointer) the list and the record stand in the queue layout Onaylar and Personel use (list
// on the left, record on the right); narrower or by touch it is the page under the Sıra with "‹ Görevlendirme sırası".
// The address stays /points, so the menu keeps the Sıra selected.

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

const summary = (id: string, name: string, rank: number): PersonSummary => ({ id, name, totalPoints: 8, rank, total: 10 })
const periodTasks = { items: [], page: 1, pageSize: 50, total: 0, totalPages: 0, kip: 'kisi', donemAcik: true, aralik: { from: '2026-11-01', to: null }, onayliSayi: 0 }

function Sira() {
  useScreenHistory()
  // As in the portal: the shell's <main> holds OpenRecordHost, which holds the screen.
  return <main><OpenRecordHost><PointsScreen /></OpenRecordHost></main>
}

async function openSira(role: (typeof ALL_ROLES)[number]) {
  mockApi({
    'GET /api/points': pointsResponse(role === 'user' ? 'user' : 'manager'),
    'GET /api/people/u-emre/summary': summary('u-emre', 'Emre Aydın', 1),
    'GET /api/people/u-mehmet/summary': summary('u-mehmet', 'Mehmet Kaplan', 2),
    'GET /api/tasks': periodTasks,
  })
  await renderScreen(<Sira />, { role, path: '/points', search: role === 'dekan' ? 'department=GMIM' : '' })
}

const list = () => getByRole('list', { name: 'Görevlendirme sırası' })
const rowLink = (name: string) => [...list().querySelectorAll<HTMLAnchorElement>('a')].find((link) => link.textContent?.includes(name))!
const queues = () => document.querySelectorAll('[data-part="queue-layout"]')
const query = (role: string, id: string) => `${role === 'dekan' ? 'department=GMIM&' : ''}acik=person:${id}`

async function press_(link: HTMLAnchorElement) {
  await click(link)
  await flush()
  await flush()
  await flush()
}

describe.each(ALL_ROLES)('G32 Sıra → kişi kaydı (%s)', (role) => {
  it('wide with a mouse: the record opens in the queue layout beside the list, the menu stays on the Sıra, close returns to the row', async () => {
    screenOf(1440, true)
    await openSira(role)
    const emre = rowLink('Emre Aydın')
    expect(emre.getAttribute('href')).toBe(`/points?${query(role, 'u-emre')}`)
    await press_(emre)

    expect(nav.pathname).toBe('/points')
    expect(nav.search).toBe(query(role, 'u-emre'))
    // One queue layout, the part Onaylar and Personel use: the list in its left pane, the record in its right pane, both
    // inside the screen. No record panel of its own.
    const record = await vi.waitFor(() => getByRole('region', { name: 'Seçili kişi' }))
    expect(queues()).toHaveLength(1)
    expect(queues()[0].querySelector('[data-slot="queue-list"]')!.contains(list())).toBe(true)
    expect(queues()[0].querySelector('[data-slot="queue-record"]')).toBe(record)
    expect(document.querySelector('[data-part="record-panel"]')).toBeNull()
    expect(document.querySelector('main')!.contains(record)).toBe(true)
    expect(getByRole('heading', { name: 'Emre Aydın', within: record })).toBeTruthy()
    expect(rowLink('Emre Aydın').getAttribute('aria-current')).toBe('true')
    // Focus follows the record to its heading, so a screen reader starts at the person's name.
    await vi.waitFor(() => expect(document.activeElement?.textContent).toBe('Emre Aydın'))
    expect(record.contains(document.activeElement)).toBe(true)

    // Another person: the same container moves to them, the open record is replaced in history, not stacked.
    const depth = window.history.length
    await press_(rowLink('Mehmet Kaplan'))
    expect(nav.search).toBe(query(role, 'u-mehmet'))
    await vi.waitFor(() => getByRole('heading', { name: 'Mehmet Kaplan', within: getByRole('region', { name: 'Seçili kişi' }) }))
    expect(window.history.length).toBe(depth)
    expect(queues()).toHaveLength(1)
    expect(rowLink('Mehmet Kaplan').getAttribute('aria-current')).toBe('true')
    await vi.waitFor(() => expect(document.activeElement?.textContent).toBe('Mehmet Kaplan'))
    expect(rowLink('Emre Aydın').hasAttribute('aria-current')).toBe(false)

    await press('Paneli kapat (Esc)')
    await vi.waitFor(() => expect(nav.search).toBe(role === 'dekan' ? 'department=GMIM' : ''))
    expect(nav.pathname).toBe('/points')
    // Closed, the order fills the screen again.
    await vi.waitFor(() => expect(queues()).toHaveLength(0))
    expect(queryAllByRole('region', { name: 'Seçili kişi' })).toEqual([])
    await vi.waitFor(() => expect(document.activeElement).toBe(rowLink('Emre Aydın')))
  })

  it('wide with a mouse: Esc closes the record', async () => {
    screenOf(1280, true)
    await openSira(role)
    await press_(rowLink('Emre Aydın'))
    await vi.waitFor(() => getByRole('heading', { name: 'Emre Aydın', within: getByRole('region', { name: 'Seçili kişi' }) }))

    document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
    await vi.waitFor(() => expect(nav.search).toBe(role === 'dekan' ? 'department=GMIM' : ''))
  })

  it.each([[1279, true], [1024, false], [375, false]] as const)('at %i px (mouse: %s) the record is the page under the Sıra, "‹ Görevlendirme sırası" returns', async (width, fine) => {
    screenOf(width, fine)
    await openSira(role)
    await press_(rowLink('Emre Aydın'))

    expect(nav.pathname).toBe('/points')
    expect(nav.search).toBe(query(role, 'u-emre'))
    await vi.waitFor(() => getByRole('heading', { name: 'Emre Aydın' }))
    expect(queryAllByRole('list', { name: 'Görevlendirme sırası' })).toEqual([])
    expect(queues()).toHaveLength(0)
    const back = findLink('Görevlendirme sırası')!
    expect(back.getAttribute('href')).toBe(role === 'dekan' ? '/points?department=GMIM' : '/points')

    await click(back)
    await vi.waitFor(() => expect(nav.search).toBe(role === 'dekan' ? 'department=GMIM' : ''))
    await vi.waitFor(() => expect(document.activeElement).toBe(rowLink('Emre Aydın')))
  })
})
