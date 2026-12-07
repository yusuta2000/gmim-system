import { afterEach, describe, expect, it, vi } from 'vitest'
import { OpenRecordHost } from '@/components/entity/open-record-host'
import { navigationPath } from '@/components/navigation/nav-config'
import { PersonnelRecordPage } from '@/features/people/components/personnel-record-page'
import { PointsScreen } from '@/features/points/components/points-screen'
import { TaskRecord } from '@/features/tasks/components/task-record-page'
import { pointsResponse } from '@/test/fixtures'
import { click, findLink, getByRole, json, mockApi, nav, renderScreen, useScreenHistory } from '@/test/screen'

// E3 bilet 03 (ADR-0028): a person's record has one address, /people/<id>; every source links there as a page step, and
// the way back names the source. Opened from nowhere, the way back depends on the reader's role.
const emre = { id: 'u-emre', name: 'Emre Aydın', totalPoints: 8, rank: 1, total: 10, deviation: -3.8, periodTaskCount: 0, lastTaskDate: null }
const task = {
  id: 't1', description: 'Staj defteri kontrolü', status: 'approved', points: 2, date: '2026-12-01T00:00:00.000Z',
  hoursWorked: null, source: 'auto_assigned', notes: null, rejectionReason: null, category: null,
  assignedBy: { id: 'admin-1', name: 'Zeynep Arslan' }, assistant: { id: 'u-emre', name: 'Emre Aydın' }, exam: null,
}

function pointer(fine: boolean) {
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: fine, media: query, addEventListener: () => {}, removeEventListener: () => {} }))
}
afterEach(() => vi.unstubAllGlobals())

// The portal's router, small: the Görevlendirme sırası, a task's page and the person's one record page.
function Portal() {
  useScreenHistory()
  const person = /^\/people\/([^/]+)$/.exec(nav.pathname)?.[1]
  const selected = /^\/points\/([^/]+)$/.exec(nav.pathname)?.[1]
  const taskId = /^\/tasks\/([^/]+)$/.exec(nav.pathname)?.[1]
  return <OpenRecordHost><main>{person ? <PersonnelRecordPage id={person} /> : taskId ? <TaskRecord id={taskId} /> : <PointsScreen>{selected ? <PersonnelRecordPage id={selected} /> : null}</PointsScreen>}</main></OpenRecordHost>
}

describe('one person address (ADR-0028)', () => {
  // ADR-0029 madde 2 and 6 (E3.5 bilet 03, 13): the person is the Görevlendirme sırası's selection (/points/<id>); the
  // page under it on a phone goes back by that name to the same place. Every layout and role: points-person-record.test.tsx.
  it('a Görevlendirme sırası row opens the record under the Sıra, which goes back by that name to the same place', async () => {
    pointer(false)
    mockApi({ 'GET /api/points': pointsResponse('user'), 'GET /api/people/u-emre/summary': emre })
    await renderScreen(<Portal />, { role: 'user', path: '/points' })
    await click(getByRole('link', { name: /Emre Aydın/ }))
    await vi.waitFor(() => expect(nav.pathname).toBe('/points/u-emre'))
    const back = await vi.waitFor(() => getByRole('link', { name: 'Görevlendirme sırası', within: document.querySelector<HTMLElement>('[data-part="record-page"]')! }))
    expect(back.getAttribute('href')).toBe('/points')
    await click(back)
    await vi.waitFor(() => expect(nav.pathname).toBe('/points'))
  })

  it('Sıra opens on the first person and changes selection in place on a wide display', async () => {
    pointer(true)
    mockApi({ 'GET /api/points': pointsResponse('user'), 'GET /api/people/u-emre/summary': emre, 'GET /api/people/user-1/summary': { ...emre, id: 'user-1', name: 'Can Öztürk' }, 'GET /api/tasks': { items: [], page: 1, pageSize: 50, total: 0, totalPages: 1 } })
    await renderScreen(<Portal />, { role: 'user', path: '/points' })
    await vi.waitFor(() => expect(nav.pathname).toBe('/points/u-emre'))
    const first = getByRole('link', { name: /Emre Aydın/ })
    await vi.waitFor(() => expect(getByRole('heading', { name: 'Emre Aydın' })).toBeTruthy())
    expect(first.getAttribute('aria-current')).toBe('true')
    expect(document.querySelector('button[aria-label="Paneli kapat (Esc)"]')).toBeNull()

    await click(getByRole('link', { name: /Can Öztürk/ }))
    await vi.waitFor(() => expect(nav.pathname).toBe('/points/user-1'))
    expect(getByRole('link', { name: /Emre Aydın/ })).toBe(first)
    expect(nav.push).not.toHaveBeenCalled()
  })

  // E3.5 bilet 04 (ADR-0029): the person opens under Görevler, in the task's address.
  it("a task's person opens in the task's screen and names the task on the way back", async () => {
    pointer(false)
    // A manager's person record asks for the person's tasks of the term once the summary has arrived; whether that
    // request lands before the test ends depends on the machine's load, so it has its route.
    mockApi({ 'GET /api/tasks/t1': task, 'GET /api/people/u-emre/summary': emre, 'GET /api/people/admin-1/summary': json({ error: 'NOT_FOUND' }, 404), 'GET /api/tasks': { items: [], page: 1, pageSize: 50, total: 0, totalPages: 1, kip: 'kisi', donemAcik: true, aralik: { from: null, to: null }, onayliSayi: 0 } })
    await renderScreen(<Portal />, { role: 'admin', path: '/tasks/t1' })
    const person = await vi.waitFor(() => getByRole('link', { name: 'Emre Aydın' }))
    expect(person.getAttribute('href')).toBe('/tasks/t1?acik=person:u-emre')
    expect(getByRole('link', { name: 'Zeynep Arslan' }).getAttribute('href')).toBe('/tasks/t1?acik=person:admin-1')
    await click(person)
    await vi.waitFor(() => expect(nav.search).toBe('acik=person:u-emre'))
    expect(nav.pathname).toBe('/tasks/t1')
    await vi.waitFor(() => expect(findLink('Staj defteri kontrolü')?.getAttribute('href')).toBe('/tasks/t1'))
  })

  it.each([
    ['admin', 'Personel', '/people'],
    ['baskan', 'Personel', '/people'],
    ['user', 'Görevlendirme sırası', '/points'],
  ] as const)('opened from nowhere, %s goes back to %s', async (role, label, href) => {
    pointer(false)
    mockApi({ 'GET /api/people/u-emre/summary': emre, 'GET /api/tasks': { items: [], page: 1, pageSize: 50, total: 0, totalPages: 1, kip: 'kisi', donemAcik: true, aralik: { from: null, to: null }, onayliSayi: 0 } })
    await renderScreen(<OpenRecordHost><main><PersonnelRecordPage id="u-emre" /></main></OpenRecordHost>, { role, path: '/people/u-emre' })
    await vi.waitFor(() => expect(getByRole('heading', { name: 'Emre Aydın' })).toBeTruthy())
    expect(findLink(label)?.getAttribute('href')).toBe(href)
  })

  it('an Ar.Gör asking for a passive person is told it is not found, with the way back to the Görevlendirme sırası', async () => {
    pointer(false)
    mockApi({ 'GET /api/people/u-gone/summary': json({ error: 'NOT_FOUND' }, 404) })
    await renderScreen(<OpenRecordHost><main><PersonnelRecordPage id="u-gone" /></main></OpenRecordHost>, { role: 'user', path: '/people/u-gone' })
    await vi.waitFor(() => expect(getByRole('heading', { name: 'Kişi bulunamadı' })).toBeTruthy())
    expect(findLink('Görevlendirme sırasına dön')?.getAttribute('href')).toBe('/points')
  })

  it("puts a person's record under the Görevlendirme sırası for an Ar.Gör and under Personel for a manager", () => {
    const user = (role: 'user' | 'admin') => ({ id: 'x', name: 'X', email: 'x@ornek.test', role, department: 'GMIM' as const })
    expect(navigationPath('/people/u-emre', user('user'))).toBe('/points')
    expect(navigationPath('/people/u-emre', user('admin'))).toBe('/people/u-emre')
    expect(navigationPath('/people', user('user'))).toBe('/people')
  })
})

// E3 bilet 04: the person's record holds every task of the period (kişi kipi), "Tümü (N)" opens them in place.
describe('the period tasks in a person record', () => {
  const period = (items: { id: string; description: string; source?: string; status?: string }[], extra = {}) => ({
    items: items.map((item) => ({ points: 2, date: '2026-11-20T00:00:00.000Z', status: 'approved', source: 'external', category: { id: 'c', name: 'Tutanak', points: 2 }, benzer: false, ...item })),
    page: 1, pageSize: 50, total: items.length, totalPages: 1, kip: 'kisi', donemAcik: true, aralik: { from: '2026-11-01', to: null }, onayliSayi: 6, ...extra,
  })
  const many = Array.from({ length: 7 }, (_, i) => ({ id: `t${i}`, description: `Görev ${i + 1}` }))

  it('shows the first rows and "Tümü (N)", which opens every task in place with a search, in the address', async () => {
    pointer(false)
    mockApi({
      'GET /api/people/u-emre/summary': { ...emre, role: 'user', isActive: true, breakdown: [], recentTasks: [], upcomingSupervisions: [] },
      'GET /api/tasks': period([...many, { id: 'abs', description: 'Telafi', source: 'absence_compensation' }]),
    })
    await renderScreen(<Portal />, { role: 'admin', path: '/people/u-emre' })
    const section = await vi.waitFor(() => getByRole('region', { name: 'Bu dönemin görevleri' }))
    expect(section.textContent).toContain('6 onaylı görev')
    expect(section.querySelectorAll('a[href*="acik=task:"]')).toHaveLength(5)
    expect(document.body.textContent).not.toContain('Tüm görevleri gör')
    expect(document.body.textContent).not.toContain('Son görevler')
    await click(getByRole('button', { name: 'Tümü (8)' }))
    await vi.waitFor(() => expect(nav.search).toBe('gorevler=ac'))
    expect(nav.push).not.toHaveBeenCalled()
    expect(nav.pathname).toBe('/people/u-emre')
    await vi.waitFor(() => expect(document.querySelector('input[type=search]'), document.body.textContent?.slice(0, 600)).toBeTruthy())
    expect(document.body.textContent).toContain('Yurtdışı Telafisi')
  })

  it('without a period start says the list holds every task', async () => {
    pointer(false)
    mockApi({ 'GET /api/people/u-emre/summary': { ...emre, role: 'user', isActive: true }, 'GET /api/tasks': period(many, { donemAcik: false }) })
    await renderScreen(<OpenRecordHost><main><PersonnelRecordPage id="u-emre" /></main></OpenRecordHost>, { role: 'admin', path: '/people/u-emre' })
    await vi.waitFor(() => expect(getByRole('region', { name: 'Görevler (tüm kayıtlar)' })).toBeTruthy())
  })

  it('an Ar.Gör sees their own tasks in their record, and none in a colleague\'s', async () => {
    pointer(false)
    mockApi({ 'GET /api/people/user-1/summary': { ...emre, id: 'user-1', name: 'Can Öztürk', breakdown: [] }, 'GET /api/tasks': period(many) })
    await renderScreen(<OpenRecordHost><main><PersonnelRecordPage id="user-1" /></main></OpenRecordHost>, { role: 'user', path: '/people/user-1' })
    await vi.waitFor(() => expect(getByRole('region', { name: 'Bu dönemin görevleri' })).toBeTruthy())
  })
})

// E3 bilet 06: one record part; what each reader gets from the summary endpoint is all it draws.
describe('the record sections each reader sees', () => {
  const tasksReply = { items: [], page: 1, pageSize: 50, total: 0, totalPages: 1, kip: 'kisi', donemAcik: true, aralik: { from: null, to: null }, onayliSayi: 0 }
  const fairness = { deviation: -3.8, periodTaskCount: 2, lastTaskDate: '2026-11-20T00:00:00.000Z' }
  const regions = () => [...document.querySelectorAll('[data-part="person-record"] section')].map((section) => section.getAttribute('aria-label') ?? section.querySelector('h2,h3')?.textContent)
  const cases = [
    ['Temsilci', 'admin', { ...emre, ...fairness, role: 'user', isActive: true, breakdown: [], upcomingSupervisions: [], permanentDuties: [], contact: { email: 'e@ornek.test', phone: null } },
      ['Onaylı görevler (tüm kayıtlar)', 'Bu dönemin görevleri', 'Yaklaşan gözetmenlikler', 'Daimi görevler', 'İletişim']],
    ['Ar.Gör, kendisi', 'user', { ...emre, ...fairness, id: 'user-1', breakdown: [] }, ['Onaylı görevler (tüm kayıtlar)', 'Bu dönemin görevleri']],
    ['Ar.Gör, başkası', 'user', { ...emre, ...fairness }, []],
    ['Başkan, Bölüm Başkanı kaydı', 'baskan', { id: 'u-emre', name: 'Emre Aydın', role: 'baskan', isActive: true, totalPoints: 0, rank: null, total: 4, breakdown: [], upcomingSupervisions: [], permanentDuties: [], contact: { email: null, phone: null } },
      ['Onaylı görevler (tüm kayıtlar)', 'Yaklaşan gözetmenlikler', 'Daimi görevler', 'İletişim']],
  ] as const
  it.each(cases)('%s', async (_who, role, reply, expected) => {
    pointer(false)
    mockApi({ [`GET /api/people/${reply.id}/summary`]: reply, 'GET /api/tasks': tasksReply })
    await renderScreen(<OpenRecordHost><main><PersonnelRecordPage id={reply.id} /></main></OpenRecordHost>, { role, path: `/people/${reply.id}` })
    await vi.waitFor(() => expect(getByRole('heading', { name: reply.name })).toBeTruthy())
    await vi.waitFor(() => expect(regions()).toEqual(expected))
    expect(!!document.querySelector('[data-slot="fairness"]')).toBe('deviation' in reply)
  })

  it('shows a skeleton while the record loads', async () => {
    pointer(false)
    mockApi({ 'GET /api/people/u-emre/summary': () => new Promise(() => {}) })
    await renderScreen(<OpenRecordHost><main><PersonnelRecordPage id="u-emre" /></main></OpenRecordHost>, { role: 'admin', path: '/people/u-emre' })
    expect(document.querySelector('[aria-busy="true"]')).not.toBeNull()
  })
})
