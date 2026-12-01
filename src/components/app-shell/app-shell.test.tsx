import { renderToStaticMarkup } from 'react-dom/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { describe, expect, it, vi } from 'vitest'
import { AppShell } from '@/components/app-shell/app-shell'
import type { PortalSessionUser } from '@/lib/auth/session-repository'

vi.mock('next/navigation', () => ({
  usePathname: () => '/tasks',
}))

// The portal layout puts the shell inside the query provider; navigation links read it to warm data.
const withQueries = (ui: React.ReactElement) => <QueryClientProvider client={new QueryClient()}>{ui}</QueryClientProvider>

const user = (role: PortalSessionUser['role']): PortalSessionUser => ({
  id: `${role}-1`,
  name: 'Ada Lovelace',
  role,
  department: 'GMIM',
})

describe('AppShell', () => {
  it('renders the authenticated department context and stable work navigation', () => {
    const html = renderToStaticMarkup(withQueries(
      <AppShell user={user('user')} department="GMIM"><h1>Görevler</h1></AppShell>,
    ))

    expect(html).toContain('data-department="GMIM"')
    // The person's name lives in the top bar's account control (PortalToolbar), not in the sidebar.
    expect(html).toContain('GMİM')
    expect(html).not.toContain('Ada Lovelace')
    expect(html).toContain('href="/dashboard"')
    expect(html).toContain('href="/tasks"')
    expect(html).toContain('aria-current="page"')
    expect(html).not.toContain('href="/management/import"')
  })

  it('renders management links for managers and a five-tab phone bar', () => {
    const html = renderToStaticMarkup(withQueries(
      <AppShell user={user('admin')} department="GMIM"><h1>Ana Sayfa</h1></AppShell>,
    ))
    const doc = new DOMParser().parseFromString(html, 'text/html')

    expect(html).toContain('href="/management/approvals"')
    expect(html).toContain('href="/management/import"')
    const tabs = [...doc.querySelectorAll('nav[aria-label="Mobil navigasyon"] a')].map((a) => a.textContent)
    expect(tabs).toEqual(['Gelen', 'Görevler', 'Onaylar', 'Puanlar', 'Diğer'])
  })
})

describe('AppShell department colour', () => {
  it('puts the department on the document root so dialogs and notices outside the shell get its colour', async () => {
    const { render } = await import('@/test/render')
    const view = await render(withQueries(<AppShell user={user('dekan')} department="DUIM"><h1>Ana Sayfa</h1></AppShell>))
    expect(document.documentElement.dataset.department).toBe('DUIM')
    await view.unmount()
    expect(document.documentElement.dataset.department).toBeUndefined()
  })
})

describe('AppShell keyboard (ADR-0009 item 3)', () => {
  it('watches the on-screen keyboard once, for every screen: the root says when it is open', async () => {
    const { render } = await import('@/test/render')
    const { act } = await import('react')
    const viewport = Object.assign(new EventTarget(), { height: 844, offsetTop: 0, scale: 1 })
    vi.stubGlobal('visualViewport', viewport)
    vi.stubGlobal('innerHeight', 844)
    const view = await render(withQueries(<AppShell user={user('user')} department="GMIM"><textarea aria-label="Gerekçe" /></AppShell>))
    await act(async () => {
      view.container.querySelector('textarea')!.focus()
      viewport.height = 508
      viewport.dispatchEvent(new Event('resize'))
    })
    expect(document.documentElement.dataset.keyboard).toBe('open')
    // The tab bar is what CSS hides while it is open.
    expect(view.container.querySelector('nav[aria-label="Mobil navigasyon"]')?.getAttribute('data-part')).toBe('phone-tabs')
    await view.unmount()
    vi.unstubAllGlobals()
    expect(document.documentElement.dataset.keyboard).toBeUndefined()
  })
})
