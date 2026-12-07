import { act } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { EntityLink } from '@/components/entity/entity-link'
import { click, mockApi, nav, renderScreen } from '@/test/screen'
import { getByRole } from '@/test/screen'

// A desktop mouse matches `(min-width: 1024px) and (pointer: fine)`; a phone or a tablet finger does not.
function pointer(fine: boolean) {
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: fine, media: query, addEventListener: () => {}, removeEventListener: () => {} }))
}
afterEach(() => vi.unstubAllGlobals())

describe('EntityLink', () => {
  // ADR-0029 madde 1 and 6: a task opens in the screen it is pressed on, on every pointer; the address is that screen
  // with the record open, so a new tab lands on the same place.
  it('renders an ink link that opens the task in this screen', async () => {
    for (const fine of [false, true]) {
      pointer(fine)
      const view = await renderScreen(<p><EntityLink kind="task" id="t1">Staj defteri kontrolü</EntityLink></p>, { path: '/dashboard', search: 'filtre=bugun' })
      const link = getByRole('link', { name: 'Staj defteri kontrolü' })
      expect(link.getAttribute('href')).toBe('/dashboard?filtre=bugun&acik=task:t1')
      expect(link.dataset.part).toBe('entity-link')
      await view.unmount()
    }
  })

  it('keeps ?department= for dekan', async () => {
    pointer(false)
    await renderScreen(<EntityLink kind="task" id="t1">Görev</EntityLink>, { role: 'dekan', path: '/calendar', search: 'department=DUIM' })
    expect(getByRole('link', { name: 'Görev' }).getAttribute('href')).toBe('/calendar?department=DUIM&acik=task:t1')
  })

  // Görevler holds its own task as the whole page at the task's address (ADR-0029 madde 2, one address per record).
  it("opens a task pressed in Görevler at the task's own address, the department kept", async () => {
    pointer(false)
    await renderScreen(<EntityLink kind="task" id="t1">Görev</EntityLink>, { role: 'dekan', path: '/tasks', search: 'department=DUIM' })
    expect(getByRole('link', { name: 'Görev' }).getAttribute('href')).toBe('/tasks/t1?department=DUIM')
  })

  // ADR-0028 madde 1: in Personel a person is the screen's own selection, so a name there goes to the person's address,
  // never to a peek; every other screen holds the person itself (ADR-0029, bilet 03 and 04).
  // E3.5 bilet 05 (ADR-0029 madde 3): in Personel another person opens in the pane, a step over the selected person.
  it('a person pressed in Personel opens over the selected person, the department kept', async () => {
    pointer(true)
    await renderScreen(<EntityLink kind="person" id="p1">Can Öztürk</EntityLink>, { role: 'dekan', path: '/people/p2', search: 'department=DUIM' })
    expect(getByRole('link', { name: 'Can Öztürk' }).getAttribute('href')).toBe('/people/p2?department=DUIM&acik=person:p1')
  })

  // E3.5 bilet 04 (ADR-0029): elsewhere a person opens in the screen it is pressed on, like a task.
  it('a person pressed on a task page opens in that page', async () => {
    pointer(false)
    await renderScreen(<EntityLink kind="person" id="p1">Can Öztürk</EntityLink>, { path: '/tasks/t9' })
    const link = getByRole('link', { name: 'Can Öztürk' })
    expect(link.getAttribute('href')).toBe('/tasks/t9?acik=person:p1')
    await click(link)
    expect(nav.push).not.toHaveBeenCalled()
  })

  // E3.6 görsel inceleme 4 (DESIGN.md "Önizleme kartı": içerik iskeleti kartın kendi şeklinde): while the person's
  // summary is on its way the card holds the meta line's place, so it does not open as a bare name and then grow.
  it('holds the meta line with a skeleton until the summary arrives', async () => {
    pointer(true)
    let arrive: (body: unknown) => void = () => {}
    mockApi({ 'GET /api/people/p1/summary': () => new Promise((resolve) => { arrive = resolve }) })
    await renderScreen(<p><EntityLink kind="person" id="p1">Can Öztürk</EntityLink></p>, { role: 'admin', path: '/tasks/t9' })
    const link = getByRole('link', { name: 'Can Öztürk' })
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }))
      link.focus()
      await new Promise((r) => setTimeout(r, 450))
    })
    const card = getByRole('tooltip')
    expect(card.textContent).toContain('Can Öztürk')
    expect(card.querySelector('[aria-busy="true"]')).not.toBeNull()

    await act(async () => { arrive({ id: 'p1', name: 'Can Öztürk', role: 'user', totalPoints: 10, rank: 3, total: 10 }); await new Promise((r) => setTimeout(r, 50)) })
    expect(getByRole('tooltip').textContent).toContain('10 puan, sıra 3 / 10')
    expect(getByRole('tooltip').querySelector('[aria-busy="true"]')).toBeNull()
  })

  it('an announcement has no Peek: a desktop click follows the link', async () => {
    pointer(true)
    await renderScreen(<EntityLink kind="announcement" id="a1">Toplantı</EntityLink>, { path: '/dashboard' })
    const link = getByRole('link', { name: 'Toplantı' })
    expect(link.getAttribute('href')).toBe('/announcements/a1')
    await click(link)
    expect(nav.push).not.toHaveBeenCalled()
  })
})
