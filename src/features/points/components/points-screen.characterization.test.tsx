import { describe, expect, it } from 'vitest'
import { PointsScreen } from '@/features/points/components/points-screen'
import { DEMO_AVERAGE_POINTS, DEMO_PEOPLE, DEMO_TOTAL_POINTS, pointsResponse } from '@/test/fixtures'
import { click, flush } from '@/test/render'
import { BANNED_RANKING_WORDS, POINTS } from '@/test/copy'
import { findLink, getByRole, headings, json, labelled, mockApi, pageText, press, queryAllByRole, renderScreen, sent, status } from '@/test/screen'

const queue = () => getByRole('region', { name: POINTS.queueRegion })
const queueRows = () => queryAllByRole('listitem', { within: queue() })
// The first list item that holds the name is the row itself (details nest inside it).
const rowOf = (name: string) => queryAllByRole('listitem').find((li) => li.textContent?.includes(name))!
const toggleOf = (name: string) => queryAllByRole('button', { within: rowOf(name) })[0] ?? null
const summaryHas = (label: string, value: number) => queryAllByRole('group', { name: `${label}: ${value}`, within: getByRole('region', { name: 'Puan tablosu özeti' }) }).length === 1

describe('points table for an Ar.Gör', () => {
  it('user sees every active person with name, total and rank, in rank order', async () => {
    mockApi({ 'GET /api/points': pointsResponse('user') })
    await renderScreen(<PointsScreen />, { role: 'user' })

    const rows = queueRows()
    expect(rows).toHaveLength(10)
    DEMO_PEOPLE.forEach((person, index) => {
      expect(labelled(rows[index], POINTS.queueRankLabel(index + 1, 10)), person.name).toHaveLength(1)
      expect(rows[index].textContent).toContain(person.name)
      expect(queryAllByRole('group', { name: `${person.points} puan`, within: rows[index] }), person.name).toHaveLength(1)
    })
    expect(sent('GET', '/api/points')[0].query.get('department')).toBe('GMIM')
  })

  it('user sees the department totals, with the average rounded', async () => {
    mockApi({ 'GET /api/points': pointsResponse('user') })
    await renderScreen(<PointsScreen />, { role: 'user' })

    expect(summaryHas('Aktif kişi', 10)).toBe(true)
    expect(summaryHas('Toplam puan', DEMO_TOTAL_POINTS)).toBe(true)
    expect(summaryHas('Ortalama puan', DEMO_AVERAGE_POINTS)).toBe(true)
  })

  it('user sees who is first in line and which row is theirs', async () => {
    mockApi({ 'GET /api/points': pointsResponse('user') })
    await renderScreen(<PointsScreen />, { role: 'user' })

    expect(rowOf('Emre Aydın').textContent).toContain(POINTS.firstInLine)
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
    expect(headings()).not.toContain(POINTS.inactiveHeading)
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

    expect(headings()).toContain(POINTS.inactiveHeading)
    expect(rowOf('Hakan Eski').textContent).toContain('Pasif')
    expect(rowOf('Hakan Eski').textContent).toContain('21')
    expect(labelled(rowOf('Hakan Eski'), POINTS.notRanked)).toHaveLength(1)
    expect(queueRows()).toHaveLength(10)
    expect(summaryHas('Toplam puan', DEMO_TOTAL_POINTS)).toBe(true)
  })

  it('dekan keeps the department in the Excel link', async () => {
    mockApi({ 'GET /api/points': { ...pointsResponse('manager'), department: 'DUIM' } })
    await renderScreen(<PointsScreen />, { role: 'dekan', department: 'DUIM', search: 'department=DUIM' })

    expect(findLink('Excel indir')?.getAttribute('href')).toBe('/api/export-excel?type=ranking&department=DUIM')
    expect(sent('GET', '/api/points')[0].query.get('department')).toBe('DUIM')
  })
})

describe('points table states', () => {
  it('says the table is not a success ranking, and uses no trophy language', async () => {
    mockApi({ 'GET /api/points': pointsResponse('user') })
    await renderScreen(<PointsScreen />)

    expect(pageText()).toContain(POINTS.notSuccessRanking)
    expect(pageText().replace(POINTS.notSuccessRanking, '')).not.toMatch(BANNED_RANKING_WORDS)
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

    expect(headings()).toContain(POINTS.loadError)
    await press('Yeniden dene')
    await flush()
    expect(getByRole('region', { name: POINTS.queueRegion })).toBeDefined()
  })
})
