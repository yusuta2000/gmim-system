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
    expect(html).toContain('Ada Lovelace')
    expect(html).toContain('href="/dashboard"')
    expect(html).toContain('href="/tasks"')
    expect(html).toContain('aria-current="page"')
    expect(html).not.toContain('href="/management/import"')
  })

  it('renders management links and minimum touch-target classes for managers', () => {
    const html = renderToStaticMarkup(withQueries(
      <AppShell user={user('admin')} department="GMIM"><h1>Ana Sayfa</h1></AppShell>,
    ))

    expect(html).toContain('href="/management/approvals"')
    expect(html).toContain('href="/management/import"')
    expect(html).toContain('min-h-11')
    expect(html).toContain('min-h-16')
    expect(html).toContain('pb-[env(safe-area-inset-bottom)]')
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
