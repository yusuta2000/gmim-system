import { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { PortalSessionUser } from '@/lib/auth/session-repository'

const ctx = vi.hoisted(() => ({ user: { id: 'user-1', name: 'Ada Yılmaz', role: 'user', department: 'GMIM' } as PortalSessionUser, department: 'GMIM' as 'GMIM' | 'DUIM' }))
vi.mock('@/components/app-shell/portal-context', async (original) => ({
  ...(await original<typeof import('@/components/app-shell/portal-context')>()),
  usePortalContext: () => ({ user: ctx.user, department: ctx.department, setDepartment: vi.fn() }),
}))
const toastError = vi.fn()
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: (...args: unknown[]) => toastError(...args) } }))

import { PortalToolbar } from '@/components/app-shell/portal-toolbar'
import { approvalKeys } from '@/features/approvals/queries/approval-keys'
import { nav } from '@/test/nav-state'
import { click, flush, render, submit, type, type Rendered } from '@/test/render'

let view: Rendered
const fetchMock = vi.fn()

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock)
  vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => {}, removeItem: () => {} })
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }))
})
afterEach(async () => {
  await view?.unmount(); fetchMock.mockReset(); toastError.mockReset(); vi.unstubAllGlobals(); document.body.innerHTML = ''
  ctx.user = { id: 'user-1', name: 'Ada Yılmaz', role: 'user', department: 'GMIM' }; ctx.department = 'GMIM'
})

const noNotifications = () => fetchMock.mockImplementation(() => Promise.resolve(new Response(JSON.stringify({ notifications: [], unreadCount: 0 }), { status: 200 })))
async function openAccountMenu() {
  const trigger = document.querySelector<HTMLButtonElement>('button[aria-haspopup="menu"][aria-label^="Hesap menüsü"]')!
  await act(async () => { trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })) })
  await flush()
}
async function choose(label: string) {
  await openAccountMenu()
  const item = [...document.querySelectorAll('[role="menuitem"]')].find((el) => el.textContent === label)
  if (!item) throw new Error(`No menu item "${label}"`)
  await click(item)
  await flush()
}
const menuItems = () => [...document.querySelectorAll('[role="menuitem"]')].map((item) => item.textContent)
async function renderToolbar() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  view = await render(<QueryClientProvider client={client}><PortalToolbar /></QueryClientProvider>)
  await flush()
}

describe('department in the top bar', () => {
  it('dekan sees a department switch that keeps the current path', async () => {
    ctx.user = { id: 'dekan-1', name: 'Özcan Dekan', role: 'dekan', department: 'GMIM' }
    nav.pathname = '/calendar'
    nav.search = 'view=week&department=GMIM&page=2'
    noNotifications()
    await renderToolbar()
    const choices = [...document.querySelectorAll('[aria-label="Görüntülenen bölüm"] a')]
    expect(choices.map((a) => [a.textContent, a.getAttribute('href'), a.getAttribute('aria-current')])).toEqual([
      ['GMİM', '/calendar?view=week&department=GMIM', 'true'],
      ['DUİM', '/calendar?view=week&department=DUIM', null],
    ])
  })

  it.each(['user', 'admin', 'baskan'] as const)('other roles see the department name only (%s)', async (role) => {
    ctx.user = { id: `${role}-1`, name: 'Zeynep Arslan', role, department: 'DUIM' }
    ctx.department = 'DUIM'
    noNotifications()
    await renderToolbar()
    expect(document.querySelector('[aria-label="Görüntülenen bölüm"]')).toBeNull()
    expect(document.querySelector('[data-part="department"]')?.textContent).toBe('DUİM')
  })
})

describe('account in the top bar', () => {
  it('the avatar opens the account page on a phone and names the person', async () => {
    noNotifications()
    await renderToolbar()
    const account = document.querySelector('a[href="/account"]')
    expect(account?.getAttribute('aria-label')).toBe('Hesabım: Ada Yılmaz')
    expect(account?.textContent).toBe('AY')
  })

  it('the desktop account menu offers password change, theme, help and logout', async () => {
    nav.pathname = '/tasks'
    noNotifications()
    await renderToolbar()
    expect(document.querySelector('button[aria-label="Hesap menüsü: Ada Yılmaz"]')?.getAttribute('aria-haspopup')).toBe('menu')
    await openAccountMenu()
    expect(menuItems()).toEqual(['Hesap', 'Şifre değiştir', 'Koyu temaya geç', 'Bu sayfada yardım', 'Çıkış yap'])
  })

  it('help opens for the user role with what they can do on the page', async () => {
    nav.pathname = '/tasks'
    noNotifications()
    await renderToolbar()
    await choose('Bu sayfada yardım')
    const dialog = document.querySelector('[role="dialog"]')!
    expect(dialog.querySelector('h2')?.textContent).toBe('Görevler ekranı nasıl kullanılır?')
    expect(dialog.textContent).toContain('Görev bildir')
    expect(dialog.textContent).not.toContain('Çöp kutusu')
  })
})

describe('password dialog', () => {
  it('sends PUT to /api/change-password and shows the server message when the current password is wrong', async () => {
    fetchMock.mockImplementation((url: string) =>
      Promise.resolve(url === '/api/change-password'
        ? new Response(JSON.stringify({ error: 'Mevcut şifre hatalı' }), { status: 401 })
        : new Response(JSON.stringify({ notifications: [], unreadCount: 0 }), { status: 200 })))
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    view = await render(<QueryClientProvider client={client}><PortalToolbar /></QueryClientProvider>)
    await flush()
    await choose('Şifre değiştir')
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

describe('bell-driven refresh', () => {
  const note = (id: string, type: string) => ({ id, title: 't', message: 'm', type, isRead: false, relatedId: null, createdAt: '2026-12-01T10:00:00.000Z' })

  it('refreshes the lists a new notification concerns, and nothing when nothing is new', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    try {
      let list = [note('n1', 'info')]
      fetchMock.mockImplementation(() => Promise.resolve(new Response(JSON.stringify({ notifications: list, unreadCount: list.length }), { status: 200 })))
      const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
      const approvals = approvalKeys.tasks('GMIM')
      view = await render(<QueryClientProvider client={client}><PortalToolbar /></QueryClientProvider>)
      await flush()
      client.setQueryData(approvals, ['x'])

      // First poll result was the starting point: nothing is invalidated by it.
      await act(async () => { await vi.advanceTimersByTimeAsync(61_000) })
      expect(client.getQueryState(approvals)?.isInvalidated).toBe(false)

      list = [note('n2', 'task_pending'), note('n1', 'info')]
      await act(async () => { await vi.advanceTimersByTimeAsync(61_000) })
      expect(client.getQueryState(approvals)?.isInvalidated).toBe(true)

      client.setQueryData(approvals, ['x'])
      await act(async () => { await vi.advanceTimersByTimeAsync(61_000) })
      expect(client.getQueryState(approvals)?.isInvalidated).toBe(false)
    } finally { vi.useRealTimers() }
  })
})

describe('theme toggle', () => {
  it('switches the page to dark and saves the choice under gmim_theme', async () => {
    const saved = new Map<string, string>()
    vi.stubGlobal('localStorage', { getItem: (k: string) => saved.get(k) ?? null, setItem: (k: string, v: string) => void saved.set(k, v), removeItem: (k: string) => void saved.delete(k) })
    fetchMock.mockImplementation(() => Promise.resolve(new Response(JSON.stringify({ notifications: [], unreadCount: 0 }), { status: 200 })))
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    view = await render(<QueryClientProvider client={client}><PortalToolbar /></QueryClientProvider>)
    await flush()

    await choose('Koyu temaya geç')
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    expect(saved.get('gmim_theme')).toBe('dark')

    await choose('Açık temaya geç')
    expect(document.documentElement.classList.contains('dark')).toBe(false)
    expect(saved.get('gmim_theme')).toBe('light')
  })

  it('starts from the theme the page already shows, so the first render matches the server', async () => {
    document.documentElement.classList.add('dark')
    fetchMock.mockImplementation(() => Promise.resolve(new Response(JSON.stringify({ notifications: [], unreadCount: 0 }), { status: 200 })))
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    view = await render(<QueryClientProvider client={client}><PortalToolbar /></QueryClientProvider>)
    await flush()
    await openAccountMenu()
    expect(menuItems()).toContain('Açık temaya geç')
    document.documentElement.classList.remove('dark')
  })
})
