import { act } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { OpenRecordHost } from '@/components/entity/open-record-host'
import { PeopleScreen } from '@/features/people/components/people-screen'
import { PersonnelRecordPage } from '@/features/people/components/personnel-record-page'
import { person } from '@/test/fixtures'
import { click, fill, findLink, getByRole, mockApi, nav, queryAllByRole, renderScreen, sent, useScreenHistory } from '@/test/screen'

// E3 bilet 05 (ADR-0028 madde 5): Personel is a directory. A wide window with a mouse: the people on the left, the
// selected person's record on the right; the selection is the address path, replaced, and the list stays mounted.
// Narrower or by touch: the list and the record are pages of their own.
const people = [
  person('dekan-1', 'Özcan Dekan', 'dekan'),
  person('baskan-1', 'Bölüm Başkanı', 'baskan'),
  person('user-2', 'Zehra Aksoy', 'user'),
  person('admin-1', 'Burak Temsilci', 'admin'),
  person('user-1', 'Can Öztürk', 'user'),
  person('u-eski', 'Hakan Eski', 'user', { isActive: false }),
]
const summary = (id: string) => {
  const p = people.find((row) => row.id === id)!
  return { id, name: p.name, role: p.role, isActive: p.isActive, totalPoints: 10, rank: 1, total: 4, breakdown: [] }
}
const noTasks = { items: [], page: 1, pageSize: 50, total: 0, totalPages: 1, kip: 'kisi', donemAcik: true, aralik: { from: null, to: null }, onayliSayi: 0 }
const routes = () => ({
  'GET /api/people': people,
  'GET /api/tasks': noTasks,
  ...Object.fromEntries(people.map((p) => [`GET /api/people/${p.id}/summary`, summary(p.id)])),
})

function windowOf(wide: boolean) {
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: wide, media: query, addEventListener: () => {}, removeEventListener: () => {} }))
}
afterEach(() => vi.unstubAllGlobals())

// Personel's routes, small: the shared layout (the directory) around /people and /people/<id>.
function Personel() {
  useScreenHistory()
  const id = /^\/people\/([^/]+)$/.exec(nav.pathname)?.[1]
  return <OpenRecordHost><main><PeopleScreen>{id ? <PersonnelRecordPage id={id} /> : null}</PeopleScreen></main></OpenRecordHost>
}
const searchField = () => { const field = document.querySelector<HTMLInputElement>('input[aria-label="Kişilerde ara"]'); if (!field) throw new Error('no search field'); return field }
const personLink = (name: string) => queryAllByRole('link').find((link) => link.querySelector('[data-slot="title"]')?.textContent === name)
const listPane = () => document.querySelector<HTMLElement>('[data-slot="queue-list"]')!
const recordPane = () => getByRole('region', { name: 'Seçili kişi' })
const rowNames = (within: HTMLElement, label: string) => [...getByRole('region', { name: label, within }).querySelectorAll('[data-slot="title"]')].map((title) => title.textContent)

describe('Personel directory, wide window with a mouse', () => {
  it('opens with the list on the left and the first active person on the right, in the order: assistants, management, passive', async () => {
    windowOf(true)
    mockApi(routes())
    await renderScreen(<Personel />, { role: 'admin', path: '/people' })
    await vi.waitFor(() => expect(getByRole('heading', { name: 'Burak Temsilci', within: recordPane() })).toBeTruthy())
    const sections = [...listPane().querySelectorAll('section')].map((section) => section.getAttribute('aria-label'))
    expect(sections).toEqual(['Araştırma görevlileri ve temsilciler', 'Bölüm yönetimi', 'Pasif kişiler'])
    expect(rowNames(listPane(), 'Araştırma görevlileri ve temsilciler')).toEqual(['Burak Temsilci', 'Can Öztürk', 'Zehra Aksoy'])
    expect(rowNames(listPane(), 'Pasif kişiler')).toEqual(['Hakan Eski'])
    expect(personLink('Burak Temsilci')?.getAttribute('aria-current')).toBe('true')
    // Both panes are named regions, so a screen reader can jump between them.
    expect(getByRole('region', { name: 'Kişiler' })).toBe(listPane())
    // The first person is shown, not written into the address.
    expect(nav.pathname).toBe('/people')
  })

  it('replaces the address when another person is chosen, and keeps the list mounted', async () => {
    windowOf(true)
    mockApi(routes())
    await renderScreen(<Personel />, { role: 'admin', path: '/people' })
    const search = await vi.waitFor(() => searchField())
    await click(personLink('Can Öztürk')!)
    await vi.waitFor(() => expect(nav.pathname).toBe('/people/user-1'))
    expect(nav.push).not.toHaveBeenCalled()
    await vi.waitFor(() => expect(getByRole('heading', { name: 'Can Öztürk', within: recordPane() })).toBeTruthy())
    expect(searchField()).toBe(search)
  })

  it('walks the list with the arrow keys, each step a selection', async () => {
    windowOf(true)
    mockApi(routes())
    await renderScreen(<Personel />, { role: 'admin', path: '/people/admin-1' })
    const first = await vi.waitFor(() => personLink('Burak Temsilci')!)
    first.focus()
    await act(async () => { first.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true })) })
    await vi.waitFor(() => expect(nav.pathname).toBe('/people/user-1'))
    expect(document.activeElement).toBe(personLink('Can Öztürk'))
  })

  it('finds a person by name', async () => {
    windowOf(true)
    mockApi(routes())
    await renderScreen(<Personel />, { role: 'admin', path: '/people' })
    await fill(await vi.waitFor(() => searchField()), 'zehra')
    expect(queryAllByRole('link', { within: listPane() }).map((link) => link.textContent)).toEqual([expect.stringContaining('Zehra Aksoy')])
  })

  it('keeps the Dekan\'s department in every person address', async () => {
    windowOf(true)
    mockApi(routes())
    await renderScreen(<Personel />, { role: 'dekan', department: 'DUIM', path: '/people', search: 'department=DUIM' })
    await vi.waitFor(() => expect(personLink('Can Öztürk')?.getAttribute('href')).toBe('/people/user-1?department=DUIM'))
  })
})

describe('Personel directory, narrow window or touch', () => {
  it('shows the list as a page; a row opens the record as a step, and "Personel" goes back to the list', async () => {
    windowOf(false)
    mockApi(routes())
    await renderScreen(<Personel />, { role: 'admin', path: '/people' })
    await click(await vi.waitFor(() => personLink('Can Öztürk')!))
    await vi.waitFor(() => expect(nav.pathname).toBe('/people/user-1'))
    expect(nav.push).toHaveBeenCalled()
    await vi.waitFor(() => expect(getByRole('heading', { name: 'Can Öztürk' })).toBeTruthy())
    expect(document.querySelector('input[aria-label="Kişilerde ara"]')).toBeNull()
    await click(findLink('Personel')!)
    await vi.waitFor(() => expect(nav.pathname).toBe('/people'))
    await vi.waitFor(() => expect(document.activeElement).toBe(personLink('Can Öztürk')))
  })
})

// E3 bilet 07: the person's management actions from the record head ("⋯", Kişi işlemleri) as well as from the row,
// the same list in the same order, Kaldır last and behind a danger dialog; after an action list and record refresh.
describe('management actions from the record', () => {
  const recordMenu = () => document.querySelector<HTMLButtonElement>('[data-slot="queue-record"] button[aria-label="Kişi işlemleri"]')
  const menuItems = () => [...document.querySelectorAll('[role="menuitem"]')].map((item) => item.textContent)
  const summaryOf = (id: string) => ({ ...summary(id), department: 'GMIM', permanentDuties: [], upcomingSupervisions: [], contact: { email: null, phone: null } })
  const managerRoutes = () => ({ ...routes(), ...Object.fromEntries(people.map((p) => [`GET /api/people/${p.id}/summary`, summaryOf(p.id)])) })

  it('offers the row menu\'s actions in the record head, Kaldır last and dangerous', async () => {
    windowOf(true)
    mockApi(managerRoutes())
    await renderScreen(<Personel />, { role: 'admin', path: '/people/user-1' })
    const more = await vi.waitFor(() => recordMenu()!)
    await click(more)
    expect(menuItems()).toEqual(['Takvimini gör', 'Parola sıfırla', 'Temsilci yap', 'Pasife al', 'Daimi görevler', 'Kaldır'])
    expect(document.querySelector('[role="menuitem"][data-destructive]')?.textContent).toBe('Kaldır')
  })

  it('makes the person passive from the record and refreshes the list and the record', async () => {
    windowOf(true)
    mockApi({ ...managerRoutes(), 'PUT /api/toggle-active': { message: 'Kişi pasife alındı.' } })
    await renderScreen(<Personel />, { role: 'admin', path: '/people/user-1' })
    await click(await vi.waitFor(() => recordMenu()!))
    await click([...document.querySelectorAll<HTMLElement>('[role="menuitem"]')].find((item) => item.textContent === 'Pasife al')!)
    await vi.waitFor(() => expect(sent('PUT', '/api/toggle-active').map((call) => call.body)).toEqual([{ assistantId: 'user-1', isActive: false }]))
    await vi.waitFor(() => expect(sent('GET', '/api/people').length).toBeGreaterThan(1))
    await vi.waitFor(() => expect(sent('GET', '/api/people/user-1/summary').length).toBeGreaterThan(1))
  })

  it('moves to the next person when the open one is removed', async () => {
    windowOf(true)
    let removed = false
    mockApi({ ...managerRoutes(), 'GET /api/people': () => (removed ? people.filter((p) => p.id !== 'user-1') : people), 'DELETE /api/remove-assistant': () => { removed = true; return { message: 'Kaldırıldı.' } } })
    await renderScreen(<Personel />, { role: 'admin', path: '/people/user-1' })
    await click(await vi.waitFor(() => recordMenu()!))
    await click([...document.querySelectorAll<HTMLElement>('[role="menuitem"]')].find((item) => item.textContent === 'Kaldır')!)
    await click(await vi.waitFor(() => [...document.querySelectorAll<HTMLButtonElement>('[role="alertdialog"] button')].find((button) => button.textContent === 'Kaldır')!))
    // Can Öztürk was between Burak Temsilci and Zehra Aksoy: the next one is Zehra.
    await vi.waitFor(() => expect(nav.pathname).toBe('/people/user-2'))
  })

  it('shows the Bölüm Başkanı only the actions their role allows, and none on the Dekan', async () => {
    windowOf(true)
    mockApi(managerRoutes())
    await renderScreen(<Personel />, { role: 'baskan', path: '/people/dekan-1' })
    await vi.waitFor(() => expect(getByRole('heading', { name: 'Özcan Dekan', within: recordPane() })).toBeTruthy())
    expect(recordMenu()).toBeNull()
  })
})
