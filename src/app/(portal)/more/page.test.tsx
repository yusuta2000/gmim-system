import { renderToStaticMarkup } from 'react-dom/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/auth/session', () => ({ getSessionUser: vi.fn() }))
vi.mock('next/navigation', () => ({
  redirect: (to: string) => { throw new Error(`NEXT_REDIRECT ${to}`) },
  usePathname: () => '/more',
}))
vi.mock('next/link', () => ({ default: ({ children, prefetch: _p, ...rest }: { children: React.ReactNode; prefetch?: boolean } & Record<string, unknown>) => <a {...rest}>{children}</a> }))
vi.mock('@/components/app-shell/portal-context', async (original) => ({
  ...(await original<typeof import('@/components/app-shell/portal-context')>()),
  useOptionalPortalContext: () => null,
}))

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { getSessionUser } from '@/lib/auth/session'
import MorePage from '@/app/(portal)/more/page'

const sessionUser = getSessionUser as unknown as ReturnType<typeof vi.fn>
const html = async () => renderToStaticMarkup(<QueryClientProvider client={new QueryClient()}>{await MorePage()}</QueryClientProvider>)

describe('the "Diğer" page', () => {
  beforeEach(() => vi.clearAllMocks())

  it('redirects a user to /dashboard', async () => {
    sessionUser.mockResolvedValue({ id: 'user-1', name: 'Can Öztürk', role: 'user', department: 'GMIM' })
    await expect(MorePage()).rejects.toThrow('NEXT_REDIRECT /dashboard')
  })

  it('a signed-out visitor is sent to /dashboard (the portal layout then asks for login)', async () => {
    sessionUser.mockResolvedValue(null)
    await expect(MorePage()).rejects.toThrow('NEXT_REDIRECT /dashboard')
  })

  it.each(['admin', 'baskan', 'dekan'])('lists for %s what the tab bar leaves out, then the account', async (role) => {
    sessionUser.mockResolvedValue({ id: `${role}-1`, name: 'Zeynep Arslan', role, department: 'GMIM' })
    const doc = new DOMParser().parseFromString(await html(), 'text/html')
    expect(doc.querySelector('h1')?.textContent).toBe('Diğer')
    // The dean's links keep the department in the address (spec §2 item 2).
    const account = doc.querySelector('section[aria-label="Hesap"] a')!
    expect(account.getAttribute('href')!.replace('?department=GMIM', '')).toBe('/account')
    expect(account.textContent).toContain('Zeynep Arslan')
    const links = [...doc.querySelectorAll('a')].filter((a) => a !== account).map((a) => [a.textContent, a.getAttribute('href')!.replace('?department=GMIM', '')])
    if (role === 'dekan') expect([...doc.querySelectorAll('a')].every((a) => a.getAttribute('href')!.endsWith('?department=GMIM'))).toBe(true)
    expect(links).toEqual([
      ['Görevlendirme sırası', '/points'], ['Duyurular', '/announcements'], ['Personel', '/people'],
      ['Veri Aktarımı', '/management/import'], ['Puan Baremleri', '/management/categories'],
      ['Dönem Yönetimi', '/management/periods'], ['Yurtdışı Telafisi', '/management/absence'], ['Raporlar', '/management/reports'],
    ])
    expect([...doc.querySelectorAll('h2')].map((h) => h.textContent)).toEqual(['Yönetim', 'Hesap'])
  })
})
