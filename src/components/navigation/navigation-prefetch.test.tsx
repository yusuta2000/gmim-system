import { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

vi.mock('next/navigation', () => ({ usePathname: () => '/dashboard', useSearchParams: () => new URLSearchParams(), useRouter: () => ({ replace: vi.fn() }) }))
// next/link needs the app router; the stand-in keeps the `prefetch` prop visible so the test can see whether the page itself is loaded ahead.
vi.mock('next/link', () => ({
  default: ({ prefetch, children, ...rest }: { prefetch?: boolean; children: React.ReactNode } & Record<string, unknown>) => (
    <a data-prefetch={String(prefetch)} {...rest}>{children}</a>
  ),
}))

import { PortalContextProvider } from '@/components/app-shell/portal-context'
import { DesktopSidebar } from '@/components/navigation/desktop-sidebar'
import { MobileBottomNav } from '@/components/navigation/mobile-bottom-nav'
import { flush, render, type Rendered } from '@/test/render'
import type { PortalSessionUser } from '@/lib/auth/session-repository'

const user = { id: 'admin-1', name: 'Zeynep Arslan', role: 'admin', department: 'GMIM' } as PortalSessionUser
const requested: string[] = []
let view: Rendered

beforeEach(() => {
  requested.length = 0
  vi.stubGlobal('fetch', vi.fn(async (input: string) => { requested.push(String(input)); return new Response('[]', { status: 200 }) }))
})
afterEach(async () => { await view?.unmount(); vi.unstubAllGlobals() })

// The portal always draws navigation inside its context: that is where a link learns the person and the department.
const wrap = (ui: React.ReactElement) => (
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
    <PortalContextProvider user={user}>{ui}</PortalContextProvider>
  </QueryClientProvider>
)
// A manager's navigation asks for the pending approvals once, to show the Onaylar count; that is not a page being warmed.
const countRequests = ['/api/approve-task?department=GMIM', '/api/pending-duty?department=GMIM']
const warmed = () => requested.filter((url) => !countRequests.includes(url))
const link = (name: string) => [...document.querySelectorAll('a')].find((a) => a.textContent === name)!
const prefetchOf = (name: string) => link(name).getAttribute('data-prefetch')
const fire = (el: Element, event: Event) => act(async () => { el.dispatchEvent(event) })
const pointer = (type: string, pointerType: string) => Object.assign(new Event(type, { bubbles: true }), { pointerType })

describe('sidebar prefetch', () => {
  it('loads the page and its data when the pointer reaches a link', async () => {
    view = await render(wrap(<DesktopSidebar user={user} />))
    await fire(link('Puan Tablosu'), pointer('pointerover', 'mouse'))
    await fire(link('Puan Tablosu'), pointer('pointerenter', 'mouse'))
    await flush()
    expect(prefetchOf('Puan Tablosu')).toBe('true')
    expect(prefetchOf('Duyurular')).toBe('undefined')
    expect(requested).toContain('/api/points?department=GMIM')
  })

  it('loads on keyboard focus', async () => {
    view = await render(wrap(<DesktopSidebar user={user} />))
    await act(async () => { link('Duyurular').focus() })
    await flush()
    expect(prefetchOf('Duyurular')).toBe('true')
    expect(requested).toContain('/api/announcements?department=GMIM')
  })

  it('does not warm any page until a link is touched', async () => {
    view = await render(wrap(<DesktopSidebar user={user} />))
    await flush()
    expect(warmed()).toEqual([])
    expect([...document.querySelectorAll('a')].every((a) => a.getAttribute('data-prefetch') === 'undefined')).toBe(true)
  })

  it('ignores touch-emulated pointer events on hover (only a mouse warms a link)', async () => {
    view = await render(wrap(<DesktopSidebar user={user} />))
    await fire(link('Puan Tablosu'), pointer('pointerover', 'touch'))
    await fire(link('Puan Tablosu'), pointer('pointerenter', 'touch'))
    await flush()
    expect(warmed()).toEqual([])
  })
})

describe('mobile bar prefetch', () => {
  it('loads on first touch', async () => {
    view = await render(wrap(<MobileBottomNav user={user} />))
    await fire(link('Puanlar'), new Event('touchstart', { bubbles: true }))
    await flush()
    expect(prefetchOf('Puanlar')).toBe('true')
    expect(requested).toContain('/api/points?department=GMIM')
  })
})
