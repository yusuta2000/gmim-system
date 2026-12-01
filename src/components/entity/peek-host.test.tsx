import { afterEach, describe, expect, it, vi } from 'vitest'
import { PeekHost } from '@/components/entity/peek-host'
import { findLink, getByRole, mockApi, nav, pageText, press, queryAllByRole, renderScreen } from '@/test/screen'

function pointer(fine: boolean) {
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: fine, media: query, addEventListener: () => {}, removeEventListener: () => {} }))
}
afterEach(() => vi.unstubAllGlobals())

const list = <ol aria-label="Puan listesi"><li>Can Öztürk</li></ol>
// What GET /api/people/[id]/summary answers an Ar.Gör about a colleague (ADR-0002): name, total, rank.
const colleague = { id: 'p3', name: 'Can Öztürk', totalPoints: 10, rank: 3, total: 10 }

describe('PeekHost', () => {
  it('opens the record named in ?peek= and closes by removing it', async () => {
    pointer(true)
    mockApi({ 'GET /api/people/p3/summary': colleague })
    await renderScreen(<PeekHost>{list}</PeekHost>, { path: '/points', search: 'peek=person:p3' })

    // The list stays; the record is a landmark beside it, named after the record.
    expect(getByRole('list', { name: 'Puan listesi' })).toBeTruthy()
    const panel = getByRole('complementary', { name: 'Kayıt: Can Öztürk' })
    expect(panel.textContent).toContain('10 puan, sıra 3 / 10')
    expect(queryAllByRole('region', { name: 'İletişim', within: panel })).toEqual([])

    await press('Paneli kapat (Esc)')
    expect(nav.push).toHaveBeenCalledWith('/points', { scroll: false })
  })

  it('keeps the other parameters when it closes', async () => {
    pointer(true)
    mockApi({ 'GET /api/exams/e1': { id: 'e1', courseCode: 'GEM 312E', courseName: 'Gemi Dinamiği', instructor: 'Hoca', date: '2026-12-11T00:00:00.000Z', day: 'Cuma', timeSlot: '09:30-11:30', classroom: 'D-101', requiredSupervisors: 2, notes: null, supervisors: [], declined: [], categoryId: null } })
    await renderScreen(<PeekHost>{list}</PeekHost>, { role: 'dekan', path: '/calendar', search: 'department=DUIM&peek=exam:e1' })
    expect(getByRole('complementary', { name: 'Kayıt: GEM 312E Gemi Dinamiği' })).toBeTruthy()
    await press('Paneli kapat (Esc)')
    expect(nav.push).toHaveBeenCalledWith('/calendar?department=DUIM', { scroll: false })
  })

  it('on a phone shows the record as the page, with a back link to the list', async () => {
    pointer(false)
    mockApi({ 'GET /api/people/p3/summary': colleague })
    await renderScreen(<PeekHost>{list}</PeekHost>, { path: '/points', search: 'peek=person:p3' })
    expect(queryAllByRole('list', { name: 'Puan listesi' })).toEqual([])
    expect(getByRole('heading', { name: 'Can Öztürk' })).toBeTruthy()
    expect(document.querySelector('h1')?.textContent).toBe('Puan Tablosu')
    expect(findLink('Puan Tablosu')?.getAttribute('href')).toBe('/points')
    // Canvas T 11: an Ar.Gör is told why there is nothing more.
    expect(pageText()).toContain('Başka bir kişinin yalnız puanını ve sırasını görürsünüz.')
  })

  it('says the record is not there when the server answers 404', async () => {
    pointer(true)
    mockApi({ 'GET /api/exams/e9': () => new Response(JSON.stringify({ error: 'NOT_FOUND' }), { status: 404 }) })
    await renderScreen(<PeekHost>{list}</PeekHost>, { path: '/calendar', search: 'peek=exam:e9' })
    expect(pageText()).toContain('Bu kayıt bulunamadı ya da görme yetkiniz yok.')
  })

  it('draws only the page when ?peek= is absent or names no known kind', async () => {
    pointer(true)
    await renderScreen(<PeekHost>{list}</PeekHost>, { path: '/points', search: 'peek=announcement:a1' })
    expect(getByRole('list', { name: 'Puan listesi' })).toBeTruthy()
    expect(queryAllByRole('complementary')).toEqual([])
  })
})
