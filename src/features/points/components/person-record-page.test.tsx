import { describe, expect, it, vi } from 'vitest'
import { PersonRecordPage } from '@/features/points/components/person-record-page'
import type { PersonSummary } from '@/features/points/types'
import { findLink, getByRole, json, headings, mockApi, nav, pageText, press, queryAllByRole, renderArrived, renderScreen } from '@/test/screen'


// The person's record at /points/<id> (D7, brief §9.7). The summary endpoint shapes the answer per reader (ADR-0002;
// its own tests in the visibility matrix); these tests show that the page draws exactly what came back. The old
// PointRow tests ("an Ar.Gör opens only their own breakdown") moved here.
const colleague: PersonSummary = { id: 'u-mehmet', name: 'Mehmet Kaplan', totalPoints: 10, rank: 2, total: 10, deviation: -5.2, periodTaskCount: 12, lastTaskDate: '2026-12-03T00:00:00.000Z' }
const self: PersonSummary = {
  id: 'user-1', name: 'Can Öztürk', totalPoints: 10, rank: 3, total: 10,
  breakdown: [{ name: 'Gözetmenlik, mesai dışı', points: 5, count: 1 }, { name: 'Tutanak', points: 5, count: 2 }],
}
const forManager: PersonSummary = {
  id: 'u-emre', name: 'Emre Aydın', totalPoints: 8, rank: 1, total: 10, role: 'user', isActive: true,
  breakdown: [{ name: 'Gözetmenlik (mesai içi)', points: 3, count: 1 }, { name: 'Staj komisyonu', points: 3, count: 1 }, { name: 'Tutanak', points: 2, count: 1 }],
  contact: { email: 'emre.aydin@ornek.test', phone: null },
  recentTasks: Array.from({ length: 5 }, (_, i) => ({ id: `t-${i}`, description: `Görev ${i + 1}`, status: 'approved', date: `2026-11-2${i}T00:00:00.000Z`, points: 2, source: 'external' })),
  upcomingSupervisions: [{ id: 'exam-211', courseCode: 'GMI 211', courseName: 'Termodinamik I', date: '2026-12-08T00:00:00.000Z', timeSlot: '09:30-11:30', status: 'accepted' }],
}
const periodTasks = {
  items: Array.from({ length: 7 }, (_, i) => ({ id: `t-${i}`, description: `Görev ${i + 1}`, status: 'approved', date: `2026-11-2${i}T00:00:00.000Z`, points: 2, source: 'external', category: null, benzer: false })),
  page: 1, pageSize: 50, total: 7, totalPages: 1, kip: 'kisi', donemAcik: true, aralik: { from: '2026-11-01', to: null }, onayliSayi: 7,
}
const open = (summary: PersonSummary, role: 'user' | 'admin' | 'baskan' | 'dekan') => {
  mockApi({ [`GET /api/people/${summary.id}/summary`]: summary, 'GET /api/tasks': periodTasks })
  return renderScreen(<PersonRecordPage id={summary.id} />, { role, path: `/points/${summary.id}` })
}
const breakdownTable = () => queryAllByRole('table', { name: 'Onaylı görevler (tüm kayıtlar)' })

describe('person record', () => {
  it('user opening another person sees only name, points and rank', async () => {
    await open(colleague, 'user')

    expect(headings()).toContain('Mehmet Kaplan')
    expect(pageText()).toContain('Görev sırası 2 / 10')
    // The Görevlendirme sırası's facts in its own words (E3 bilet 02, ADR-0023): a signed number, said in words to a reader.
    expect(pageText()).toContain('Paydan sapma−5,2, eşit payın 5,2 puan altında')
    expect(pageText()).toContain('Bu dönemki görev12')
    expect(pageText()).toContain('Son görev3 Ara 2026')
    expect(breakdownTable()).toEqual([])
    for (const hidden of ['Son görevler', 'Yaklaşan gözetmenlikler', 'E-posta']) expect(pageText(), hidden).not.toContain(hidden)
    expect(pageText()).toContain('Başka bir kişinin puanını, sırasını ve eşit paya göre durumunu görürsünüz. Görevleri, barem dökümü ve iletişim bilgisi yalnız yöneticilere görünür.')
  })

  it('user opening self sees own breakdown', async () => {
    await open(self, 'user')

    expect(breakdownTable()).toHaveLength(1)
    expect(breakdownTable()[0].textContent).toContain('Gözetmenlik, mesai dışı')
    expect(pageText()).not.toContain('Başka bir kişinin')
  })

  // E3 bilet 04: the period's tasks (first rows and "Tümü (N)") in place of the last five.
  it('manager sees breakdown, the period tasks and upcoming supervisions', async () => {
    await open(forManager, 'admin')

    expect(breakdownTable()).toHaveLength(1)
    const tasks = await vi.waitFor(() => getByRole('region', { name: 'Bu dönemin görevleri' }))
    expect(queryAllByRole('link', { within: tasks })).toHaveLength(5)
    expect(tasks.textContent).toContain('Tümü (7)')
    expect(getByRole('region', { name: 'Yaklaşan gözetmenlikler' }).textContent).toContain('GMI 211 Termodinamik I')
    expect(pageText()).toContain('emre.aydin@ornek.test')
  })

  it('on a phone the record is the page, with a back link to the table', async () => {
    // Even arriving from the inbox, the way back is the table (the page's own list).
    mockApi({ [`GET /api/people/${colleague.id}/summary`]: colleague, 'GET /api/tasks': periodTasks })
    await renderArrived(<PersonRecordPage id={colleague.id} />, { role: 'user', path: `/points/${colleague.id}`, from: '/dashboard' })

    expect(document.querySelector('h1')?.textContent).toBe('Görevlendirme sırası')
    expect(findLink('Görevlendirme sırası')?.getAttribute('href')).toBe('/points')
  })

  it('on desktop leaves the points table visible and closes to it', async () => {
    vi.stubGlobal('matchMedia', (query: string) => ({ matches: query.includes('min-width: 1024px'), media: query, addEventListener: () => {}, removeEventListener: () => {} }))
    mockApi({
      [`GET /api/people/${colleague.id}/summary`]: colleague,
      'GET /api/points': { people: [{ ...colleague, isActive: true }], canViewDetails: false },
    })
    await renderScreen(<PersonRecordPage id={colleague.id} />, { path: `/points/${colleague.id}` })

    expect(getByRole('list', { name: 'Görevlendirme sırası' })).toBeTruthy()
    expect(getByRole('complementary', { name: 'Kayıt: Mehmet Kaplan' })).toBeTruthy()
    await press('Paneli kapat (Esc)')
    expect(nav.push).toHaveBeenCalledWith('/points', { scroll: false })
  })

  // ADR-0029 madde 4: a person not found on a record page of its own goes back to the person's own screen, by role.
  it.each([
    ['user', 'Görevlendirme sırasına dön', '/points'],
    ['admin', 'Personele dön', '/people'],
  ] as const)('a person not found goes back, for %s, to %s', async (role, label, href) => {
    mockApi({ 'GET /api/people/u-gone/summary': json({ error: 'NOT_FOUND' }, 404) })
    await renderScreen(<PersonRecordPage id="u-gone" />, { role, path: '/points/u-gone' })
    expect(findLink(label)?.getAttribute('href')).toBe(href)
  })
})
