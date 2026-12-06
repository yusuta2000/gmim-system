import { act } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { PointsScreen } from '@/features/points/components/points-screen'
import { DEMO_PEOPLE, pointsResponse } from '@/test/fixtures'
import { flush } from '@/test/render'
import { BANNED_QUEUE_WORDS, BANNED_RANKING_WORDS, POINTS } from '@/test/copy'
import { findButton, findLink, getByRole, headings, json, mockApi, pageText, press, queryAllByRole, renderScreen, sent, status } from '@/test/screen'

// Görevlendirme sırası (E2, ADR-0023; was D7 Puan Tablosu): the next person, then one narrow list of PointRow. A row opens the person's record
// (the one record address `/people/<id>`, ADR-0028), where the API decides what the reader sees (ADR-0002).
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
    // Emre has had no task this period (fixture); the next person's last task is how a Temsilci sees "who got one last".
    expect(block.textContent).toContain('Bu dönem görevi yok')
    expect(pageText()).toContain(POINTS.rule)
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
    await renderScreen(<PointsScreen />, { role: 'user', path: '/points' })

    expect(rowOf('Emre Aydın').querySelector('a')?.getAttribute('href')).toBe('/points?acik=person:u-emre')
    expect(rowOf('Can Öztürk').querySelector('a')?.getAttribute('href')).toBe('/points?acik=person:user-1')
  })

  // ADR-0029 madde 2 (bilet 03; was ADR-0028's one record page): the person opens in the Sıra itself, beside the list or as
  // the page under it, so the address stays /points. The layouts are in points-person-record.test.tsx.
  it('in the Görevlendirme sırası a row opens the person in the same screen', async () => {
    vi.stubGlobal('matchMedia', (query: string) => ({ matches: true, media: query, addEventListener: () => {}, removeEventListener: () => {} }))
    mockApi({ 'GET /api/points': pointsResponse('user') })
    await renderScreen(<PointsScreen />, { role: 'user', path: '/points' })

    expect(rowOf('Emre Aydın').querySelector('a')?.getAttribute('href')).toBe('/points?acik=person:u-emre')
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
    await renderScreen(<PointsScreen />, { role: 'dekan', department: 'DUIM', path: '/points', search: 'department=DUIM' })

    await openMenu('İndir')
    expect(findLink(POINTS.download)?.getAttribute('href')).toBe('/api/export-excel?type=ranking&department=DUIM')
    expect(rowOf('Emre Aydın').querySelector('a')?.getAttribute('href')).toBe('/points?department=DUIM&acik=person:u-emre')
    expect(sent('GET', '/api/points')[0].query.get('department')).toBe('DUIM')
  })
})

describe("equal share and the reader's own place (E2, ADR-0023 madde 1)", () => {
  it("shows the department's points, the number of people and the equal share at the top", async () => {
    mockApi({ 'GET /api/points': pointsResponse('manager') })
    await renderScreen(<PointsScreen />, { role: 'baskan' })

    const block = getByRole('region', { name: POINTS.fairShare })
    expect(block.textContent).toContain('11,8 puan')
    expect(block.textContent).toContain('118')
    expect(block.textContent).toMatch(/10\skişi/)
  })

  it.each(['user', 'admin'] as const)('a person in the order sees their rank, points and deviation at the top (%s)', async (role) => {
    const data = pointsResponse('user')
    if (role === 'admin') data.people = data.people.map((person) => ({ ...person, isCurrentUser: person.id === 'admin-1' }))
    mockApi({ 'GET /api/points': data })
    await renderScreen(<PointsScreen />, { role })

    const own = getByRole('region', { name: POINTS.ownPlace }).textContent!.toLocaleLowerCase('tr-TR')
    if (role === 'user') {
      expect(own).toMatch(/3\s\/\s10/)
      expect(own).toContain('10 puan')
      expect(own).toContain(POINTS.deviationName(-1.8))
    } else {
      expect(own).toMatch(/7\s\/\s10/)
      expect(own).toContain('13 puan')
      expect(own).toContain(POINTS.deviationName(1.2))
    }
  })

  it.each(['baskan', 'dekan'] as const)('a reader outside the order has no own place (%s)', async (role) => {
    mockApi({ 'GET /api/points': pointsResponse('manager') })
    await renderScreen(<PointsScreen />, { role })

    expect(queryAllByRole('region', { name: POINTS.ownPlace })).toEqual([])
  })

  it('a passive Ar.Gör sees their own row but has no own place', async () => {
    const data = pointsResponse('user')
    data.people = [...data.people.map((person) => ({ ...person, isCurrentUser: false })), { id: 'me', name: 'Pasif Ben', totalPoints: 4, isActive: false, role: 'user', isCurrentUser: true, rank: null }]
    mockApi({ 'GET /api/points': data })
    await renderScreen(<PointsScreen />, { role: 'user' })

    expect(queryAllByRole('region', { name: POINTS.ownPlace })).toEqual([])
  })

  it('writes each deviation as a signed number and reads it out with its direction', async () => {
    mockApi({ 'GET /api/points': pointsResponse('user') })
    await renderScreen(<PointsScreen />, { role: 'user' })

    expect(slot(rowOf('Emre Aydın'), 'deviation')).toContain('−3,8')
    const deniz = rowOf('Deniz Çelik').querySelector('[data-slot="deviation"]')!
    expect(deniz.textContent).toContain('+5,2')
    expect(deniz.textContent).toContain(POINTS.deviationName(5.2))
    expect(slot(rowOf('Ayşe Yıldırım'), 'deviation')).toContain(POINTS.deviationName(0.2))
  })

  it("shows each person's task count this period and last task, with words for screen readers", async () => {
    mockApi({ 'GET /api/points': pointsResponse('user') })
    await renderScreen(<PointsScreen />, { role: 'user' })

    const deniz = rowOf('Deniz Çelik')
    // Below lg the cells carry their own words ("5 görev", "son 3 Ara 2026"); the desktop header names the columns.
    expect(deniz.querySelector('[data-slot="task-count"] [aria-hidden="true"]')?.textContent).toMatch(/^5( görev)?$/)
    expect(slot(deniz, 'task-count')).toContain('görev sayısı 5')
    expect(deniz.querySelector('[data-slot="last-task"] [aria-hidden="true"]')?.textContent).toMatch(/^(son )?3 Ara 2026$/)
    expect(slot(deniz, 'last-task')).toContain('son görev 3 Aralık 2026')
    // No task yet this period: 0 and a dash, never an empty cell.
    const emre = rowOf('Emre Aydın')
    expect(emre.querySelector('[data-slot="task-count"] [aria-hidden="true"]')?.textContent).toMatch(/^0( görev)?$/)
    expect(emre.querySelector('[data-slot="last-task"] [aria-hidden="true"]')?.textContent).toMatch(/^(son )?—$/)
    expect(slot(emre, 'last-task')).toContain('son görev yok')
  })

  it('rows carry the deviation as a signed number only, read in words; no bar in the row (option A)', async () => {
    mockApi({ 'GET /api/points': pointsResponse('user') })
    await renderScreen(<PointsScreen />, { role: 'user' })

    for (const row of rows()) {
      expect(row.querySelector('[data-slot="deviation-bar"]')).toBeNull()
      expect(row.querySelector('[data-slot="deviation"] .sr-only')?.textContent).toMatch(/^, eşit pay/)
    }
  })

  // Option A (Fatih, 2026-12-05): the deviation is a signed number in the row and nothing else; no bar, no strip.
  it('shows no picture of the deviation, only the numbers', async () => {
    mockApi({ 'GET /api/points': pointsResponse('user') })
    await renderScreen(<PointsScreen />, { role: 'user' })
    expect(document.querySelector('[data-part="fair-share-strip"], [data-slot="deviation-bar"]')).toBeNull()
    expect(slot(rowOf('Deniz Çelik'), 'deviation')).toContain('+5,2')
  })

  it('shows no equal share when nobody is active', async () => {
    mockApi({ 'GET /api/points': { ...pointsResponse('user'), people: [], rankedCount: 0, fairShare: null } })
    await renderScreen(<PointsScreen />, { role: 'baskan' })

    expect(pageText()).toContain('Aktif araştırma görevlisi bulunmuyor.')
    expect(queryAllByRole('region', { name: POINTS.fairShare })).toEqual([])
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
    expect(pageText()).toContain(POINTS.rule)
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
