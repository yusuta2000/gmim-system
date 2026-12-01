import { act } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Check, Inbox } from 'lucide-react'

vi.mock('next/link', () => ({
  default: ({ prefetch, children, ...rest }: { prefetch?: boolean; children: React.ReactNode } & Record<string, unknown>) => (
    <a data-prefetch={String(prefetch)} {...rest}>{children}</a>
  ),
}))
vi.mock('@/lib/route-prefetch', () => ({ prefetchRoute: vi.fn(async () => {}) }))
vi.mock('@/components/app-shell/portal-context', () => ({
  useOptionalPortalContext: () => ({ user: { id: 'admin-1', role: 'admin', department: 'GMIM' }, department: 'GMIM' }),
}))

import { NavItem } from '@/components/design-system/nav-item'
import { prefetchRoute } from '@/lib/route-prefetch'
import { render, type Rendered } from '@/test/render'

const wrap = (ui: React.ReactElement) => <QueryClientProvider client={new QueryClient()}>{ui}</QueryClientProvider>
let view: Rendered | undefined
beforeEach(() => vi.mocked(prefetchRoute).mockClear())
afterEach(async () => { await view?.unmount(); view = undefined })

const anchor = () => document.querySelector('a')!
const fire = (event: Event) => act(async () => { anchor().dispatchEvent(event) })
const pointer = (type: string, pointerType: string) => Object.assign(new Event(type, { bubbles: true }), { pointerType })

describe('NavItem', () => {
  it('marks the selected item with aria-current=page', () => {
    const html = renderToStaticMarkup(wrap(<>
      <NavItem icon={Inbox} label="Gelen kutusu" href="/dashboard" selected />
      <NavItem icon={Check} label="Onaylar" href="/management/approvals" selected={false} />
    </>))
    const doc = new DOMParser().parseFromString(html, 'text/html')
    const links = [...doc.querySelectorAll('a')]
    expect(links.map((a) => a.getAttribute('aria-current'))).toEqual(['page', null])
    expect(links.map((a) => a.getAttribute('href'))).toEqual(['/dashboard', '/management/approvals'])
    expect(doc.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true')
  })

  it('reads the count with an accessible label', () => {
    const html = renderToStaticMarkup(wrap(<NavItem icon={Check} label="Onaylar" href="/management/approvals" selected={false} count={5} />))
    const link = new DOMParser().parseFromString(html, 'text/html').querySelector('a')!
    // The bare digit is for the eye; a screen reader hears what it counts.
    const hidden = [...link.querySelectorAll('[aria-hidden="true"]')].map((el) => el.textContent).join('')
    expect(hidden).toContain('5')
    const spoken = [...link.childNodes].map(function read(node): string {
      if (node instanceof Element && node.getAttribute('aria-hidden') === 'true') return ''
      return node instanceof Element ? [...node.childNodes].map(read).join('') : node.textContent ?? ''
    }).join(' ').replace(/\s+/g, ' ').trim()
    expect(spoken).toBe('Onaylar 5 bekliyor')
  })

  it('shows no count when there is nothing waiting, and caps a large count', () => {
    const none = renderToStaticMarkup(wrap(<NavItem icon={Check} label="Onaylar" href="/management/approvals" selected={false} count={0} />))
    expect(none).not.toContain('bekliyor')
    const many = renderToStaticMarkup(wrap(<NavItem icon={Check} label="Onaylar" href="/management/approvals" selected={false} count={140} />))
    expect(many).toContain('99+')
    expect(many).toContain('140 bekliyor')
  })

  it('NavItem prefetches its route on hover, focus and touchstart', async () => {
    view = await render(wrap(<NavItem icon={Inbox} label="Puan Tablosu" href="/points" selected={false} />))
    expect(prefetchRoute).not.toHaveBeenCalled()
    expect(anchor().getAttribute('data-prefetch')).toBe('undefined')

    await fire(pointer('pointerover', 'touch'))
    await fire(pointer('pointerenter', 'touch'))
    expect(prefetchRoute).not.toHaveBeenCalled()

    await fire(pointer('pointerover', 'mouse'))
    await fire(pointer('pointerenter', 'mouse'))
    expect(prefetchRoute).toHaveBeenLastCalledWith(expect.anything(), '/points', expect.objectContaining({ role: 'admin' }), 'GMIM')
    expect(anchor().getAttribute('data-prefetch')).toBe('true')

    await act(async () => { anchor().focus() })
    await fire(new Event('touchstart', { bubbles: true }))
    expect(prefetchRoute).toHaveBeenCalledTimes(3)
  })
})
