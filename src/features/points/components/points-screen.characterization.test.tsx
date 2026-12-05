import { act } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { PointsScreen } from '@/features/points/components/points-screen'
import { DEMO_PEOPLE, pointsResponse } from '@/test/fixtures'
import { flush } from '@/test/render'
import { BANNED_QUEUE_WORDS, BANNED_RANKING_WORDS, POINTS } from '@/test/copy'
import { findButton, findLink, getByRole, headings, json, mockApi, pageText, press, queryAllByRole, renderScreen, sent, status } from '@/test/screen'

// Görevlendirme sırası (E2, ADR-0023; was D7 Puan Tablosu): the next person, then one narrow list of PointRow. A row opens the person's record
// (`/points/<id>`, or the Peek on a desktop mouse), where the API decides what the reader sees (ADR-0002).
const list = () => getByRole('list', { name: POINTS.listName })
const rows = () => [...list().querySelectorAll<HTMLElement>('[data-part="point-row"]')].filter((row) => !row.hasAttribute('aria-hidden'))
const slot = (row: Element, name: string) => row.querySelector(`[data-slot="${name}"]`)?.textContent
// Radix opens a menu on Enter or pointer down, as the Menu part's own tests do.
async function openMenu(label: string) {
  const trigger = findButton(label)!
  trigger.focus()
  await act(async () => { trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })) })
  await flush()
}
const rowOf = (name: string) => rows().find((row) => slot(row, 'name')?.startsWith(name))!

describe('points table for an Ar.Gör', () => {
  it('user sees every active person with name, total and rank, in rank order', async () => {
    mockApi({ 'GET /api/points': pointsResponse('user') })
    await renderScreen(<PointsScreen />, { role: 'user' })

    expect(rows()).toHaveLength(10)
    DEMO_PEOPLE.forEach((person, index) => {
      expect(slot(rows()[index], 'rank'), person.name).toBe(String(index + 1))
      expect(slot(rows()[index], 'name')).toContain(person.name)
      expect(slot(rows()[index], 'points'), person.name).toBe(String(person.points))
    })
    expect(sent('GET', '/api/points')[0].query.get('department')).toBe('GMIM')
  })

  it('shows the next person block with rank 1, points and the rule text', async () => {
    mockApi({ 'GET /api/points': pointsResponse('user') })
    await renderScreen(<PointsScreen />, { role: 'user' })

    const block = getByRole('region', { name: POINTS.nextPerson })
    expect(block.textContent).toContain('Emre Aydın')
    expect(block.textContent).toContain('8 puan')
    expect(block.textContent).toContain(POINTS.rule)
  })

  it('marks the own row with (siz) and a Temsilci with the role, never with a box', async () => {
    mockApi({ 'GET /api/points': pointsResponse('user') })
    await renderScreen(<PointsScreen />, { role: 'user' })

    expect(slot(rowOf('Can Öztürk'), 'self')).toBe(' (siz)')
    expect(rowOf('Mehmet Kaplan').querySelector('[data-slot="self"]')).toBeNull()
    expect(slot(rowOf('Zeynep Arslan'), 'role')).toBe('Temsilci')
  })

  it("each row opens the person's record", async () => {
    mockApi({ 'GET /api/points': pointsResponse('user') })
    await renderScreen(<PointsScreen />, { role: 'user' })

    expect(rowOf('Emre Aydın').querySelector('a')?.getAttribute('href')).toBe('/points/u-emre')
    expect(rowOf('Can Öztürk').querySelector('a')?.getAttribute('href')).toBe('/points/user-1')
  })

  it('on a desktop mouse a row opens the Peek and keeps the page where it is', async () => {
    vi.stubGlobal('matchMedia', (query: string) => ({ matches: true, media: query, addEventListener: () => {}, removeEventListener: () => {} }))
    mockApi({ 'GET /api/points': pointsResponse('user') })
    await renderScreen(<PointsScreen />, { role: 'user', path: '/points' })

    expect(rowOf('Emre Aydın').querySelector('a')?.getAttribute('href')).toBe('/points?peek=person:u-emre')
  })

  it('Excel download and inactive section are manager only (user)', async () => {
    mockApi({ 'GET /api/points': pointsResponse('user') })
    await renderScreen(<PointsScreen />, { role: 'user' })

    expect(findButton('İndir')).toBeUndefined()
    expect(findLink(/Excel/)).toBeUndefined()
    expect(headings()).not.toContain(POINTS.inactiveSection)
  })
})

describe('points table for a manager', () => {
  it.each(['admin', 'baskan', 'dekan'] as const)('Excel download and inactive section are manager only (%s)', async (role) => {
    mockApi({ 'GET /api/points': pointsResponse('manager', { inactive: true }) })
    await renderScreen(<PointsScreen />, { role })

    await openMenu('İndir')
    expect(findLink(POINTS.download)?.getAttribute('href')).toBe('/api/export-excel?type=ranking&department=GMIM')
    const passive = getByRole('region', { name: POINTS.inactiveSection })
    expect(passive.textContent).toContain('Hakan Eski')
    expect(passive.textContent).toContain('21 puan')
    // Passive people are outside the order.
    expect(rows()).toHaveLength(10)
    expect(list().textContent).not.toContain('Hakan Eski')
  })

  it('dekan keeps the department in the Excel link and in record links', async () => {
    mockApi({ 'GET /api/points': { ...pointsResponse('manager'), department: 'DUIM' } })
    await renderScreen(<PointsScreen />, { role: 'dekan', department: 'DUIM', search: 'department=DUIM' })

    await openMenu('İndir')
    expect(findLink(POINTS.download)?.getAttribute('href')).toBe('/api/export-excel?type=ranking&department=DUIM')
    expect(rowOf('Emre Aydın').querySelector('a')?.getAttribute('href')).toBe('/points/u-emre?department=DUIM')
    expect(sent('GET', '/api/points')[0].query.get('department')).toBe('DUIM')
  })
})

describe('points table states', () => {
  it('says what the order means, and uses no trophy language', async () => {
    mockApi({ 'GET /api/points': pointsResponse('user') })
    await renderScreen(<PointsScreen />)

    expect(pageText()).toContain(POINTS.rule)
    expect(pageText()).not.toMatch(BANNED_RANKING_WORDS)
  })

  it('is called Görevlendirme sırası and never speaks as a ranking or a points table (Y8)', async () => {
    mockApi({ 'GET /api/points': pointsResponse('manager', { inactive: true }) })
    await renderScreen(<PointsScreen />, { role: 'admin' })

    expect(headings()).toContain(POINTS.title)
    expect(getByRole('region', { name: POINTS.nextPerson }).textContent).toContain(POINTS.rule)
    await openMenu('İndir')
    const names = [...document.querySelectorAll('[aria-label]')].map((el) => el.getAttribute('aria-label')).join(' | ')
    expect(pageText()).not.toMatch(BANNED_QUEUE_WORDS)
    expect(names).not.toMatch(BANNED_QUEUE_WORDS)
    expect(getByRole('region', { name: POINTS.inactiveSection }).textContent).toContain(POINTS.notRanked)
  })

  it('shows a status region while loading', async () => {
    mockApi({ 'GET /api/points': () => new Promise(() => {}) })
    await renderScreen(<PointsScreen />)

    expect(status().map((el) => el.getAttribute('aria-label'))).toContain(POINTS.loading)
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

    expect(pageText()).toContain(POINTS.loadError)
    await press('Yeniden dene')
    await flush()
    expect(queryAllByRole('list', { name: POINTS.listName })).toHaveLength(1)
  })
})
