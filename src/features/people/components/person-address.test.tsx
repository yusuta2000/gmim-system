import { afterEach, describe, expect, it, vi } from 'vitest'
import { PeekHost } from '@/components/entity/peek-host'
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
  const taskId = /^\/tasks\/([^/]+)$/.exec(nav.pathname)?.[1]
  return <PeekHost><main>{person ? <PersonnelRecordPage id={person} /> : taskId ? <TaskRecord id={taskId} /> : <PointsScreen />}</main></PeekHost>
}

describe('one person address (ADR-0028)', () => {
  it('a Görevlendirme sırası row opens the record page, which goes back by that name to the same place', async () => {
    pointer(true)
    mockApi({ 'GET /api/points': pointsResponse('user'), 'GET /api/people/u-emre/summary': emre })
    await renderScreen(<Portal />, { role: 'user', path: '/points' })
    await click(getByRole('link', { name: /Emre Aydın/ }))
    await vi.waitFor(() => expect(nav.pathname).toBe('/people/u-emre'))
    const back = await vi.waitFor(() => getByRole('link', { name: 'Görevlendirme sırası', within: document.querySelector<HTMLElement>('[data-part="record-page"]')! }))
    expect(back.getAttribute('href')).toBe('/points')
    await click(back)
    await vi.waitFor(() => expect(nav.pathname).toBe('/points'))
  })

  it("a task's person names the task on the way back", async () => {
    pointer(false)
    mockApi({ 'GET /api/tasks/t1': task, 'GET /api/people/u-emre/summary': emre, 'GET /api/people/admin-1/summary': json({ error: 'NOT_FOUND' }, 404) })
    await renderScreen(<Portal />, { role: 'admin', path: '/tasks/t1' })
    const person = await vi.waitFor(() => getByRole('link', { name: 'Emre Aydın' }))
    expect(person.getAttribute('href')).toBe('/people/u-emre')
    expect(getByRole('link', { name: 'Zeynep Arslan' }).getAttribute('href')).toBe('/people/admin-1')
    await click(person)
    await vi.waitFor(() => expect(nav.pathname).toBe('/people/u-emre'))
    await vi.waitFor(() => expect(findLink('Staj defteri kontrolü')?.getAttribute('href')).toBe('/tasks/t1'))
  })

  it.each([
    ['admin', 'Personel', '/people'],
    ['baskan', 'Personel', '/people'],
    ['user', 'Görevlendirme sırası', '/points'],
  ] as const)('opened from nowhere, %s goes back to %s', async (role, label, href) => {
    pointer(false)
    mockApi({ 'GET /api/people/u-emre/summary': emre })
    await renderScreen(<PeekHost><main><PersonnelRecordPage id="u-emre" /></main></PeekHost>, { role, path: '/people/u-emre' })
    await vi.waitFor(() => expect(getByRole('heading', { name: 'Emre Aydın' })).toBeTruthy())
    expect(findLink(label)?.getAttribute('href')).toBe(href)
  })

  it('an Ar.Gör asking for a passive person is told it is not found, with the way back to the Görevlendirme sırası', async () => {
    pointer(false)
    mockApi({ 'GET /api/people/u-gone/summary': json({ error: 'NOT_FOUND' }, 404) })
    await renderScreen(<PeekHost><main><PersonnelRecordPage id="u-gone" /></main></PeekHost>, { role: 'user', path: '/people/u-gone' })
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
