import { describe, expect, it } from 'vitest'
import { PointsScreen } from '@/features/points/components/points-screen'
import { DEMO_AVERAGE_POINTS, DEMO_PEOPLE, DEMO_TOTAL_POINTS, pointsResponse } from '@/test/fixtures'
import { click, flush } from '@/test/render'
import { findLink, headings, json, mockApi, pageText, press, renderScreen, sent, status } from '@/test/screen'

const rowOf = (name: string) => [...document.querySelectorAll('li')].find((li) => li.textContent?.includes(name))!
const toggleOf = (name: string) => rowOf(name).querySelector('button')
const summary = (label: string) => [...document.querySelectorAll('section[aria-label="Puan tablosu özeti"] p')].find((p) => p.textContent === label)?.nextElementSibling?.textContent

describe('points table for an Ar.Gör', () => {
  it('user sees every active person with name, total and rank, in rank order', async () => {
    mockApi({ 'GET /api/points': pointsResponse('user') })
    await renderScreen(<PointsScreen />, { role: 'user' })

    const rows = [...document.querySelectorAll('ol > li')]
    expect(rows.map((li) => li.querySelector('[aria-label^="Görevlendirme önceliği"]')?.textContent)).toEqual(DEMO_PEOPLE.map((_, i) => `${i + 1}/10`))
    DEMO_PEOPLE.forEach((person, index) => {
      expect(rows[index].textContent).toContain(person.name)
      expect(rows[index].textContent).toContain(String(person.points))
    })
    expect(sent('GET', '/api/points')[0].query.get('department')).toBe('GMIM')
  })

  it('user sees the department totals, with the average rounded', async () => {
    mockApi({ 'GET /api/points': pointsResponse('user') })
    await renderScreen(<PointsScreen />, { role: 'user' })

    expect(summary('Aktif kişi')).toBe('10')
    expect(summary('Toplam puan')).toBe(String(DEMO_TOTAL_POINTS))
    expect(summary('Ortalama puan')).toBe(String(DEMO_AVERAGE_POINTS))
  })

  it('user sees who is first in line and which row is theirs', async () => {
    mockApi({ 'GET /api/points': pointsResponse('user') })
    await renderScreen(<PointsScreen />, { role: 'user' })

    expect(rowOf('Emre Aydın').textContent).toContain('Yeni görev için ilk öncelik')
    expect(rowOf('Can Öztürk').textContent).toContain('Siz')
    expect(rowOf('Can Öztürk').textContent).toContain('10 kişi içinde 3. görevlendirme önceliği')
    expect(rowOf('Zeynep Arslan').textContent).toContain('Temsilci')
    expect(rowOf('Mehmet Kaplan').textContent).not.toContain('Siz')
  })

  it('user can open only their own breakdown', async () => {
    mockApi({ 'GET /api/points': pointsResponse('user') })
    await renderScreen(<PointsScreen />, { role: 'user' })

    expect(toggleOf('Emre Aydın')).toBeNull()
    const own = toggleOf('Can Öztürk')!
    expect(own.getAttribute('aria-expanded')).toBe('false')
    await click(own)
    expect(own.getAttribute('aria-expanded')).toBe('true')
    expect(rowOf('Can Öztürk').textContent).toContain('Kategori dağılımı')
    expect(rowOf('Can Öztürk').textContent).toContain('Gözetmenlik, mesai dışı')
  })

  it('user gets no Excel download and no passive people', async () => {
    mockApi({ 'GET /api/points': pointsResponse('user') })
    await renderScreen(<PointsScreen />, { role: 'user' })

    expect(findLink('Excel indir')).toBeUndefined()
    expect(headings()).not.toContain('Pasif kullanıcılar')
  })
})

describe('points table for a manager', () => {
  it.each(['admin', 'baskan', 'dekan'] as const)('%s can open every breakdown and download the ranking', async (role) => {
    mockApi({ 'GET /api/points': pointsResponse('manager', { inactive: true }) })
    await renderScreen(<PointsScreen />, { role })

    expect(findLink('Excel indir')?.getAttribute('href')).toBe('/api/export-excel?type=ranking&department=GMIM')
    for (const person of DEMO_PEOPLE) expect(toggleOf(person.name), person.name).not.toBeNull()
    await click(toggleOf('Emre Aydın')!)
    expect(rowOf('Emre Aydın').textContent).toContain('Kategori dağılımı')
  })

  it('manager sees passive people apart, outside the ranking and the totals', async () => {
    mockApi({ 'GET /api/points': pointsResponse('manager', { inactive: true }) })
    await renderScreen(<PointsScreen />, { role: 'admin' })

    expect(headings()).toContain('Pasif kullanıcılar')
    expect(rowOf('Hakan Eski').textContent).toContain('Pasif')
    expect(rowOf('Hakan Eski').textContent).toContain('21')
    expect(rowOf('Hakan Eski').querySelector('[aria-label="Sıralamaya dahil değil"]')).not.toBeNull()
    expect(document.querySelectorAll('ol > li')).toHaveLength(10)
    expect(summary('Toplam puan')).toBe(String(DEMO_TOTAL_POINTS))
  })

  it('dekan keeps the department in the Excel link', async () => {
    mockApi({ 'GET /api/points': { ...pointsResponse('manager'), department: 'DUIM' } })
    await renderScreen(<PointsScreen />, { role: 'dekan', department: 'DUIM', search: 'department=DUIM' })

    expect(findLink('Excel indir')?.getAttribute('href')).toBe('/api/export-excel?type=ranking&department=DUIM')
    expect(sent('GET', '/api/points')[0].query.get('department')).toBe('DUIM')
  })
})

describe('points table states', () => {
  it('says the table is not a success ranking', async () => {
    mockApi({ 'GET /api/points': pointsResponse('user') })
    await renderScreen(<PointsScreen />)

    expect(pageText()).toContain('Bu bir başarı sıralaması değildir.')
  })

  it('shows a status region while loading', async () => {
    mockApi({ 'GET /api/points': () => new Promise(() => {}) })
    await renderScreen(<PointsScreen />)

    expect(status().map((el) => el.getAttribute('aria-label'))).toContain('Puan tablosu yükleniyor')
  })

  it('shows the empty state text', async () => {
    mockApi({ 'GET /api/points': { ...pointsResponse('user'), people: [], rankedCount: 0 } })
    await renderScreen(<PointsScreen />)

    expect(pageText()).toContain('Aktif araştırma görevlisi bulunmuyor.')
  })

  it('shows an error with a retry button', async () => {
    let attempt = 0
    mockApi({ 'GET /api/points': () => (++attempt === 1 ? json({ error: 'X' }, 500) : pointsResponse('user')) })
    await renderScreen(<PointsScreen />)

    expect(headings()).toContain('Puan tablosu yüklenemedi')
    await press('Yeniden dene')
    await flush()
    expect(headings()).toContain('Görevlendirme önceliği')
  })
})
