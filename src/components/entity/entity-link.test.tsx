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
  it('renders an ink link to the record page', async () => {
    pointer(false)
    await renderScreen(<p><EntityLink kind="task" id="t1">Staj defteri kontrolü</EntityLink></p>, { path: '/dashboard' })
    const link = getByRole('link', { name: 'Staj defteri kontrolü' })
    expect(link.getAttribute('href')).toBe('/tasks/t1')
    expect(link.dataset.part).toBe('entity-link')
  })

  it('keeps ?department= for dekan', async () => {
    pointer(false)
    await renderScreen(<EntityLink kind="task" id="t1">Görev</EntityLink>, { role: 'dekan', path: '/tasks', search: 'department=DUIM' })
    expect(getByRole('link', { name: 'Görev' }).getAttribute('href')).toBe('/tasks/t1?department=DUIM')
  })

  it('on a desktop pointer opens the peek instead of navigating', async () => {
    pointer(true)
    await renderScreen(<EntityLink kind="person" id="p1">Can Öztürk</EntityLink>, { role: 'dekan', path: '/points', search: 'department=DUIM' })
    const link = getByRole('link', { name: 'Can Öztürk' })
    const event = new MouseEvent('click', { bubbles: true, cancelable: true })
    link.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(true)
    expect(nav.push).toHaveBeenCalledWith('/points?department=DUIM&peek=person:p1', { scroll: false })
  })

  it('on a phone navigates to the record address from record-links', async () => {
    pointer(false)
    await renderScreen(<EntityLink kind="person" id="p1">Can Öztürk</EntityLink>, { path: '/tasks/t9' })
    const link = getByRole('link', { name: 'Can Öztürk' })
    // Today a person has no page of their own: the link goes to the points list (D7 turns it into /points/<id>).
    expect(link.getAttribute('href')).toBe('/points')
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
