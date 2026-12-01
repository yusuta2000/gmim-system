import { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn(), push: vi.fn(), refresh: vi.fn() }) }))
vi.mock('@/components/app-shell/portal-context', () => ({
  usePortalContext: () => ({ user: { id: 'user-1', name: 'Ada Yılmaz', role: 'user', department: 'GMIM' }, department: 'GMIM', setDepartment: vi.fn() }),
  portalHref: (href: string) => href,
}))
vi.mock('@/components/app-shell/page-help', () => ({ PageHelpButton: () => null }))
const toastError = vi.fn()
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: (...args: unknown[]) => toastError(...args) } }))

import { PortalToolbar } from '@/components/app-shell/portal-toolbar'
import { click, flush, render, submit, type, type Rendered } from '@/test/render'

let view: Rendered
const fetchMock = vi.fn()

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock)
  vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => {}, removeItem: () => {} })
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }))
})
afterEach(async () => { await view?.unmount(); fetchMock.mockReset(); toastError.mockReset(); vi.unstubAllGlobals(); document.body.innerHTML = '' })

describe('password dialog', () => {
  it('sends PUT to /api/change-password and shows the server message when the current password is wrong', async () => {
    fetchMock.mockImplementation((url: string) =>
      Promise.resolve(url === '/api/change-password'
        ? new Response(JSON.stringify({ error: 'Mevcut şifre hatalı' }), { status: 401 })
        : new Response(JSON.stringify({ notifications: [], unreadCount: 0 }), { status: 200 })))
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    view = await render(<QueryClientProvider client={client}><PortalToolbar /></QueryClientProvider>)
    await flush()
    await click(document.querySelector('button[aria-label="Şifre değiştir"]')!)
    await type(document.getElementById('portal-current-password') as HTMLInputElement, 'yanlis')
    await type(document.getElementById('portal-new-password') as HTMLInputElement, 'yenisifre')
    await submit(document.querySelector('form')!)
    await flush()
    const call = fetchMock.mock.calls.find(([url]) => url === '/api/change-password')!
    expect(call[1].method).toBe('PUT')
    expect(JSON.parse(call[1].body)).toEqual({ currentPassword: 'yanlis', newPassword: 'yenisifre' })
    expect(toastError).toHaveBeenCalledWith('Mevcut şifre hatalı')
  })
})

describe('notification polling', () => {
  it('asks for notifications again every 60 seconds while the page is open', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    try {
      fetchMock.mockImplementation(() => Promise.resolve(new Response(JSON.stringify({ notifications: [], unreadCount: 0 }), { status: 200 })))
      const client = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: 5 * 60_000 } } })
      view = await render(<QueryClientProvider client={client}><PortalToolbar /></QueryClientProvider>)
      await flush()
      const count = () => fetchMock.mock.calls.filter(([url]) => String(url).startsWith('/api/notifications')).length
      expect(count()).toBe(1)
      await act(async () => { await vi.advanceTimersByTimeAsync(61_000) })
      expect(count()).toBe(2)
    } finally { vi.useRealTimers() }
  })
})
