import { afterEach, describe, expect, it, vi } from 'vitest'
import { EntityLink } from '@/components/entity/entity-link'
import { click, nav, renderScreen } from '@/test/screen'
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
    await renderScreen(<EntityLink kind="task" id="t1">Görev</EntityLink>, { role: 'dekan', path: '/tasks', search: 'department=DUIM' })
    expect(getByRole('link', { name: 'Görev' }).getAttribute('href')).toBe('/tasks?department=DUIM&acik=task:t1')
  })

  // E3 (ADR-0028): outside the Görevlendirme sırası (bilet 03) a person still has one record address and no Peek, on every
  // pointer, until their source-screen containers (bilet 04).
  it('a person goes to the one record address on a desktop pointer too, never to a peek', async () => {
    pointer(true)
    await renderScreen(<EntityLink kind="person" id="p1">Can Öztürk</EntityLink>, { role: 'dekan', path: '/calendar', search: 'department=DUIM' })
    const link = getByRole('link', { name: 'Can Öztürk' })
    expect(link.getAttribute('href')).toBe('/people/p1?department=DUIM')
    await click(link)
    expect(nav.push).not.toHaveBeenCalledWith(expect.stringContaining('acik=person'), expect.anything())
  })

  it('on a phone navigates to the record address from record-links', async () => {
    pointer(false)
    await renderScreen(<EntityLink kind="person" id="p1">Can Öztürk</EntityLink>, { path: '/tasks/t9' })
    const link = getByRole('link', { name: 'Can Öztürk' })
    expect(link.getAttribute('href')).toBe('/people/p1')
    await click(link)
    expect(nav.push).not.toHaveBeenCalled()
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
