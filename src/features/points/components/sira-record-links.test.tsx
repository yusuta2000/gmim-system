import { afterEach, describe, expect, it, vi } from 'vitest'
import { usePathname } from 'next/navigation'
import { OpenRecordHost } from '@/components/entity/open-record-host'
import { PersonnelRecordPage } from '@/features/people/components/personnel-record-page'
import { PointsScreen } from '@/features/points/components/points-screen'
import type { PersonSummary } from '@/features/points/types'
import { MANAGER_ROLES, pointsResponse } from '@/test/fixtures'
import { click, flush, getByRole, mockApi, nav, renderScreen, useScreenHistory } from '@/test/screen'

// E3.5 bilet 12 (envanter satır 45): a manager pressed a link in the person open in the Görevlendirme sırası and landed
// on /people/<id>, the menu on Personel. A record open in the Sıra keeps every way onward in the Sıra (ADR-0029 madde 1
// and 3): the person is the screen's selection, as in Personel, so it offers no "Kendi ekranında aç" to Personel, and a
// person pressed in a record over it is a step in the same pane.
afterEach(() => vi.unstubAllGlobals())

function wide() {
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: true, media: query, addEventListener: () => {}, removeEventListener: () => {} }))
}

const emre: PersonSummary = { id: 'u-emre', name: 'Emre Aydın', role: 'user', isActive: true, totalPoints: 8, rank: 1, total: 10 }
const task = {
  id: 't-1', description: 'Laboratuvar föyü', date: '2026-11-20T00:00:00.000Z', points: 2, status: 'approved', origin: 'assignment', department: 'GMIM',
  assistant: { id: 'u-emre', name: 'Emre Aydın' }, category: { id: 'c-1', name: 'Laboratuvar' },
}
const periodTasks = { items: [task], page: 1, pageSize: 50, total: 1, totalPages: 1, kip: 'kisi', donemAcik: true, aralik: { from: '2026-11-01', to: null }, onayliSayi: 1 }

// The Sıra's routes, small: the screen around /points and its person (as the app's points layout).
function Sira() {
  useScreenHistory()
  const id = /^\/points\/([^/]+)$/.exec(usePathname())?.[1]
  return <main><OpenRecordHost><PointsScreen>{id ? <PersonnelRecordPage id={id} /> : null}</PointsScreen></OpenRecordHost></main>
}

describe.each(MANAGER_ROLES)('G32b Sıra kişi kaydındaki bağlantılar Sıra’da kalır (%s)', (role) => {
  it('no link in the open person leads to another screen', async () => {
    wide()
    mockApi({
      'GET /api/points': pointsResponse('manager'),
      'GET /api/people/u-emre/summary': emre,
      'GET /api/tasks': periodTasks,
    })
    await renderScreen(<Sira />, { role, path: '/points', search: role === 'dekan' ? 'department=GMIM' : '' })
    const row = [...getByRole('list', { name: 'Görevlendirme sırası' }).querySelectorAll<HTMLAnchorElement>('a')].find((link) => link.textContent?.includes('Emre Aydın'))!
    await click(row)
    for (let i = 0; i < 4; i++) await flush()
    const record = await vi.waitFor(() => getByRole('region', { name: 'Seçili kişi' }))
    await vi.waitFor(() => expect(record.querySelector('a[href*="t-1"]')).toBeTruthy())

    const leaving = [...record.querySelectorAll<HTMLAnchorElement>('a[href]')].map((link) => link.getAttribute('href')!).filter((href) => !href.startsWith('/points'))
    expect(leaving).toEqual([])
    expect(nav.pathname.startsWith('/points')).toBe(true)
  })
})
