import { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { QueryClient, QueryClientProvider, QueryObserver } from '@tanstack/react-query'
import type { PortalSessionUser } from '@/lib/auth/session-repository'

const ctx = vi.hoisted(() => ({ user: { id: 'user-1', name: 'Ada Yılmaz', role: 'user', department: 'GMIM' } as PortalSessionUser, department: 'GMIM' as 'GMIM' | 'DUIM' }))
vi.mock('@/components/app-shell/portal-context', async (original) => ({
  ...(await original<typeof import('@/components/app-shell/portal-context')>()),
  usePortalContext: () => ({ user: ctx.user, department: ctx.department, setDepartment: vi.fn() }),
  useOptionalPortalContext: () => ({ user: ctx.user, department: ctx.department, setDepartment: vi.fn() }),
}))
// The pencil's window belongs to the task feature; the head only needs its contract (an icon button named "Yeni görev").
vi.mock('@/features/tasks/components/task-compose', () => ({ NewTaskButton: () => <button type="button" aria-label="Yeni görev" /> }))
const toastError = vi.fn()
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: (...args: unknown[]) => toastError(...args) } }))

import { PortalToolbar } from '@/components/app-shell/portal-toolbar'
import { approvalKeys } from '@/features/approvals/queries/approval-keys'
import { calendarKeys } from '@/features/calendar/queries/calendar-keys'
import { dashboardKeys } from '@/features/dashboard/queries/dashboard-keys'
import type { NotificationItem } from '@/features/notifications/types'
import { pointsKeys } from '@/features/points/queries/point-keys'
import { reportKeys } from '@/features/reports/queries/report-keys'
import { taskKeys } from '@/features/tasks/queries/task-keys'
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
  document.documentElement.classList.remove('dark')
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
const openSheet = async () => { await click(document.querySelector('button[aria-label^="Hesabım"]')!); await flush() }
const sheetRows = () => [...document.querySelectorAll('[data-sheet] [data-part="account-row"]')].map((row) => row.textContent)
const sheetRow = (label: string) => [...document.querySelectorAll('[data-sheet] [data-part="account-row"]')].find((row) => row.textContent === label)!
const menuItems = () => [...document.querySelectorAll('[role="menuitem"]')].map((item) => item.textContent)
async function renderToolbar() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  view = await render(<QueryClientProvider client={client}><PortalToolbar /></QueryClientProvider>)
  await flush()
}

// Phone bar (ADR-0013 madde 4): the account on the left like the desktop head, the page title between (PageHeader),
// the bell and the pencil on the right; no department name, the dean switches from the account sheet.
describe('phone bar', () => {
  it.each(['user', 'admin', 'baskan', 'dekan'] as const)('names no department and puts the account first (%s)', async (role) => {
    ctx.user = { id: `${role}-1`, name: 'Zeynep Arslan', role, department: 'DUIM' }
    ctx.department = 'DUIM'
    noNotifications()
    await renderToolbar()
    expect(document.querySelector('[data-part="department"]')).toBeNull()
    expect(document.querySelector('[aria-label="Görüntülenen bölüm"]')).toBeNull()
    const account = document.querySelector('button[aria-label^="Hesabım"]')!
    const bell = document.querySelector('button[aria-label^="Bildirimler"]')!
    expect(account.compareDocumentPosition(bell) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })
})

describe('sidebar head on desktop (ADR-0016 madde 4)', () => {
  const head = () => document.querySelector<HTMLButtonElement>('button[aria-label^="Hesap menüsü"]')!

  it('the account trigger shows the person\'s name, and the bell sits beside the new-task pencil', async () => {
    noNotifications()
    await renderToolbar()
    const name = head().querySelector('[data-part="account-name"]')!
    expect(name.textContent).toBe('Ada Yılmaz')
    expect(name.className).not.toContain('sr-only')
    const bell = document.querySelector('button[aria-label^="Bildirimler"]')!
    const pencil = document.querySelector('button[aria-label="Yeni görev"]')!
    expect(bell.compareDocumentPosition(pencil) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('a non-dean head does not name the department on desktop', async () => {
    noNotifications()
    await renderToolbar()
    expect(head().textContent).not.toContain('GMİM')
  })

  it('the dean switches department from the account menu and keeps the current path', async () => {
    ctx.user = { id: 'dekan-1', name: 'Özcan Dekan', role: 'dekan', department: 'GMIM' }
    nav.pathname = '/calendar'
    nav.search = 'view=week&department=GMIM'
    noNotifications()
    await renderToolbar()
    expect(head().textContent).toContain('GMİM')
    await openAccountMenu()
    const item = [...document.querySelectorAll<HTMLAnchorElement>('a[role="menuitem"]')].find((el) => el.textContent === 'DUİM bölümüne geç')!
    expect(item.getAttribute('href')).toBe('/calendar?view=week&department=DUIM')
  })

  // ADR-0029 madde 7: the open record belongs to the department left behind; the screen stays.
  it('the dean switching department closes the open record and keeps the screen', async () => {
    ctx.user = { id: 'dekan-1', name: 'Özcan Dekan', role: 'dekan', department: 'GMIM' }
    nav.pathname = '/calendar'
    nav.search = 'view=week&department=GMIM&acik=exam:e1'
    noNotifications()
    await renderToolbar()
    await openAccountMenu()
    const item = [...document.querySelectorAll<HTMLAnchorElement>('a[role="menuitem"]')].find((el) => el.textContent === 'DUİM bölümüne geç')!
    expect(item.getAttribute('href')).toBe('/calendar?view=week&department=DUIM')
  })
})

describe('account in the top bar', () => {
  it('the avatar opens a bottom sheet on a phone, named with the person and the role', async () => {
    noNotifications()
    await renderToolbar()
    const avatar = document.querySelector<HTMLButtonElement>('button[aria-label="Hesabım: Ada Yılmaz"]')!
    expect(avatar.textContent).toBe('AY')
    await click(avatar)
    await flush()
    const sheet = document.querySelector('[role="dialog"][data-sheet]')!
    expect(sheet.querySelector('h2')?.textContent).toBe('Ada Yılmaz')
    expect(sheet.textContent).toContain('Araştırma Görevlisi')
    expect(sheet.querySelector('[data-part="dialog-footer"]')).toBeNull()
    expect([...sheet.querySelectorAll('button')].some((b) => b.textContent === 'Kapat')).toBe(true)
  })

  it('the sheet offers the same rows, in the same order, as the desktop menu', async () => {
    nav.pathname = '/tasks'
    noNotifications()
    await renderToolbar()
    await openAccountMenu()
    const menu = menuItems()
    await act(async () => { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })) })
    await click(document.querySelector('button[aria-label="Hesabım: Ada Yılmaz"]')!)
    await flush()
    expect(sheetRows()).toEqual(menu)
    expect(menu).toEqual(['Hesap', 'Şifre değiştir', 'Bu sayfada yardım', 'Çıkış yap'])
  })

  it('the sheet has no help row on a page without help, and Hesap leads to the account page', async () => {
    nav.pathname = '/account/unknown-page'
    noNotifications()
    await renderToolbar()
    await openSheet()
    expect(sheetRows()).toEqual(['Hesap', 'Şifre değiştir', 'Çıkış yap'])
    expect(document.querySelector('[data-sheet] a[href="/account"]')?.textContent).toBe('Hesap')
  })

  it('Çıkış yap in the sheet logs out: two touches from the avatar', async () => {
    noNotifications()
    await renderToolbar()
    await openSheet()                                   // touch 1
    fetchMock.mockClear()
    await click(sheetRow('Çıkış yap'))                  // touch 2
    await flush()
    expect(fetchMock.mock.calls.filter(([url]) => url === '/api/logout')).toHaveLength(1)
  })

  it('the sheet rows are at least 48 px tall', async () => {
    noNotifications()
    await renderToolbar()
    await openSheet()
    for (const row of document.querySelectorAll('[data-sheet] [data-part="account-row"]')) expect(row.className).toContain('min-h-12')
  })

  it('password change opens from the sheet as a dialog without a foot, and closes the sheet', async () => {
    noNotifications()
    await renderToolbar()
    await openSheet()
    await click(sheetRow('Şifre değiştir'))
    await flush()
    const dialogs = document.querySelectorAll('[role="dialog"]')
    expect(dialogs).toHaveLength(1)
    expect(dialogs[0].querySelector('h2')?.textContent).toBe('Şifre değiştir')
    expect(dialogs[0].querySelector('[data-part="dialog-footer"]')).toBeNull()
    expect(dialogs[0].hasAttribute('data-sheet')).toBe(true)
    expect(document.getElementById('portal-current-password')).not.toBeNull()
  })

  it('help opens from the sheet without a foot and returns focus to the avatar when closed', async () => {
    nav.pathname = '/tasks'
    noNotifications()
    await renderToolbar()
    const avatar = document.querySelector<HTMLButtonElement>('button[aria-label="Hesabım: Ada Yılmaz"]')!
    await openSheet()
    await click(sheetRow('Bu sayfada yardım'))
    await flush()
    const dialog = document.querySelector('[role="dialog"]')!
    expect(dialog.querySelector('h2')?.textContent).toBe('Görevler ekranı nasıl kullanılır?')
    expect(dialog.querySelector('[data-part="dialog-footer"]')).toBeNull()
    await click([...dialog.querySelectorAll('button')].find((b) => b.textContent === 'Kapat')!)
    await flush()
    expect(document.querySelector('[role="dialog"]')).toBeNull()
    expect(document.activeElement).toBe(avatar)
  })

  it('the desktop account menu offers password change, theme, help and logout', async () => {
    nav.pathname = '/tasks'
    noNotifications()
    await renderToolbar()
    expect(document.querySelector('button[aria-label="Hesap menüsü: Ada Yılmaz"]')?.getAttribute('aria-haspopup')).toBe('menu')
    await openAccountMenu()
    expect(menuItems()).toEqual(['Hesap', 'Şifre değiştir', 'Bu sayfada yardım', 'Çıkış yap'])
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

describe('notification list', () => {
  const note = (id: string, title: string, type: string, relatedId: string | null, isRead = false) =>
    ({ id, title, message: `${title} mesajı`, type, isRead, relatedId, createdAt: '2026-12-01T10:00:00.000Z' })
  const serve = (notifications: ReturnType<typeof note>[]) => fetchMock.mockImplementation((_url: string, init?: RequestInit) =>
    Promise.resolve(new Response(JSON.stringify(init?.method === 'PUT' ? { ok: true } : { notifications, unreadCount: notifications.filter((n) => !n.isRead).length }), { status: 200 })))
  const bell = () => document.querySelector<HTMLButtonElement>('button[aria-label^="Bildirimler"]')!
  // The bell is pressed on the Gelen kutusu: a record opens there (ADR-0029 madde 1).
  beforeEach(() => { nav.pathname = '/dashboard'; nav.search = '' })
  const openBell = async () => { await click(bell()); await flush() }
  const puts = () => fetchMock.mock.calls.filter(([, init]) => init?.method === 'PUT').map(([, init]) => JSON.parse(init.body))

  it('the unread count has an accessible label', async () => {
    serve([note('n1', 'Yeni Görev Atandı', 'task_assigned', 'task-9'), note('n2', 'Yeni Duyuru', 'info', 'ann-1'), note('n3', 'Görev Onaylandı', 'success', 'task-3', true)])
    await renderToolbar()
    expect(bell().getAttribute('aria-label')).toBe('Bildirimler, 2 okunmamış')
  })

  it('a notification row opens its record and marks it read', async () => {
    serve([note('n1', 'Yeni Görev Atandı', 'task_assigned', 'task-9')])
    await renderToolbar()
    await openBell()
    const link = document.querySelector<HTMLAnchorElement>('[role="dialog"] a[href="/dashboard?acik=task:task-9"]')!
    expect(link.textContent).toContain('Yeni Görev Atandı')
    await click(link)
    await flush()
    expect(puts()).toEqual([{ notificationId: 'n1' }])
    expect(document.querySelector('[role="dialog"]')).toBeNull()
  })

  it('an announcement notification opens the announcement record', async () => {
    serve([note('n1', 'Yeni Duyuru', 'info', 'ann-1')])
    await renderToolbar()
    await openBell()
    expect(document.querySelector('[role="dialog"] a[href="/announcements/ann-1"]')).not.toBeNull()
  })

  it('a dekan keeps the department when a row opens a record', async () => {
    ctx.user = { id: 'dekan-1', name: 'Özcan Dekan', role: 'dekan', department: 'GMIM' }
    ctx.department = 'DUIM'
    serve([note('n1', 'Yeni Görev Atandı', 'task_assigned', 'task-9')])
    await renderToolbar()
    await openBell()
    // Read as a list: the test DOM's selector engine misreads "&" inside an attribute value.
    expect([...document.querySelectorAll('[role="dialog"] a')].map((a) => a.getAttribute('href'))).toEqual(['/dashboard?department=DUIM&acik=task:task-9'])
  })

  it('a dekan opens the pending task in its department and marks only that notification read', async () => {
    ctx.user = { id: 'dekan-1', name: 'Özcan Dekan', role: 'dekan', department: 'GMIM' }
    ctx.department = 'GMIM'
    const pending = {
      ...note('n1', 'Onay Bekleyen Görev', 'task_pending', 'task-9'),
      taskDepartment: 'DUIM',
      taskTitle: 'DUİM sınav hazırlığı',
    }
    serve([pending, note('n2', 'Yeni Duyuru', 'info', 'ann-1')])
    await renderToolbar()
    await openBell()

    const link = [...document.querySelectorAll('[role="dialog"] a')].find((element) => element.textContent?.includes('DUİM sınav hazırlığı'))
    expect(link?.getAttribute('href')).toBe('/management/approvals?kayit=task:task-9&department=DUIM')
    await click(link!)
    await flush()
    expect(puts()).toEqual([{ notificationId: 'n1' }])
  })

  it('a notice without a destination is marked read by pressing its row', async () => {
    serve([note('n1', 'Şifreniz Sıfırlandı', 'warning', null)])
    await renderToolbar()
    await openBell()
    const row = [...document.querySelectorAll<HTMLButtonElement>('[role="dialog"] button')].find((b) => b.textContent?.includes('Şifreniz Sıfırlandı'))!
    await click(row)
    await flush()
    expect(puts()).toEqual([{ notificationId: 'n1' }])
  })

  it('a read notification is not marked again', async () => {
    serve([note('n1', 'Görev Onaylandı', 'success', 'task-3', true)])
    await renderToolbar()
    await openBell()
    await click(document.querySelector('[role="dialog"] a[href="/dashboard?acik=task:task-3"]')!)
    await flush()
    expect(puts()).toEqual([])
  })

  it('marks everything read in one request, only while something is unread', async () => {
    serve([note('n1', 'Yeni Görev Atandı', 'task_assigned', 'task-9'), note('n2', 'Yeni Duyuru', 'info', 'ann-1')])
    await renderToolbar()
    await openBell()
    const all = [...document.querySelectorAll<HTMLButtonElement>('[role="dialog"] button')].find((b) => b.textContent === 'Tümünü okundu olarak işaretle')!
    await click(all)
    await flush()
    expect(puts()).toEqual([{ markAllRead: true, assistantId: 'user-1' }])
  })

  it('says so when there is nothing, and offers no mark-all', async () => {
    serve([])
    await renderToolbar()
    await openBell()
    expect(document.querySelector('[role="dialog"]')?.textContent).toContain('Yeni bildiriminiz yok.')
    expect([...document.querySelectorAll('[role="dialog"] button')].some((b) => b.textContent === 'Tümünü okundu olarak işaretle')).toBe(false)
  })

  it('shows an error with a retry when the list cannot be read', async () => {
    fetchMock.mockImplementation(() => Promise.resolve(new Response('{}', { status: 500 })))
    await renderToolbar()
    await openBell()
    expect(document.querySelector('[role="dialog"] [role="alert"]')?.textContent).toContain('Bildirimler alınamadı.')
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
  const note = (id: string, type: string): NotificationItem => ({ id, title: 't', message: 'm', type, isRead: false, relatedId: null, createdAt: '2026-12-01T10:00:00.000Z' })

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

  it.each([
    { role: 'admin', department: 'GMIM', type: 'task_accepted', startsEmpty: true },
    { role: 'dekan', department: 'DUIM', type: 'task_rejected', startsEmpty: false },
  ] as const)('refreshes $department for a new $type response while $role is viewing GMIM', async ({ role, department, type, startsEmpty }) => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    let stopObserving: (() => void) | undefined
    try {
      ctx.user = { ...ctx.user, role }
      const oldResponse = { ...note('n1', 'task_accepted'), relatedId: 'old-task', taskDepartment: department }
      let list: NotificationItem[] = startsEmpty ? [] : [oldResponse]
      fetchMock.mockImplementation(() => Promise.resolve(new Response(JSON.stringify({ notifications: list, unreadCount: list.length }))))
      const client = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: 5 * 60_000 } } })
      const departmentKeys = (d: string) => [
        taskKeys.department(d), pointsKeys.department(d), calendarKeys.exams(d), reportKeys.examSupervision(d),
      ]
      const dashboard = dashboardKeys.department(department)
      const otherDepartment = department === 'GMIM' ? 'DUIM' : 'GMIM'
      const affected = [...departmentKeys(department), dashboard, taskKeys.record('new-task')]
      const unaffected = [
        ...departmentKeys(otherDepartment), dashboardKeys.department(otherDepartment),
        taskKeys.record('old-task'), taskKeys.record('unknown-task'),
      ]
      for (const key of [...affected, ...unaffected]) client.setQueryData(key, 'cached')
      const fetchDashboard = vi.fn(async () => 'updated')
      const dashboardObserver = new QueryObserver(client, { queryKey: dashboard, queryFn: fetchDashboard })
      const viewingAffectedDepartment = department === ctx.department
      if (viewingAffectedDepartment) stopObserving = dashboardObserver.subscribe(() => {})

      view = await render(<QueryClientProvider client={client}><PortalToolbar /></QueryClientProvider>)
      await flush()
      for (const key of [...affected, ...unaffected]) expect(client.getQueryState(key)?.isInvalidated).toBe(false)

      list = [
        { ...note('n3', type), relatedId: 'new-task', taskDepartment: department },
        { ...note('n2', type), relatedId: 'unknown-task' },
        ...list,
      ]
      await act(async () => { await vi.advanceTimersByTimeAsync(61_000) })
      for (const key of affected) {
        expect(client.getQueryState(key)?.isInvalidated).toBe(!viewingAffectedDepartment || key !== dashboard)
      }
      for (const key of unaffected) expect(client.getQueryState(key)?.isInvalidated).toBe(false)
      expect(fetchDashboard).toHaveBeenCalledTimes(viewingAffectedDepartment ? 1 : 0)

      if (!viewingAffectedDepartment) {
        ctx.department = department
        stopObserving = dashboardObserver.subscribe(() => {})
        await flush()
      }
      expect(fetchDashboard).toHaveBeenCalledTimes(1)
      expect(client.getQueryData(dashboard)).toBe('updated')

      for (const key of affected) client.setQueryData(key, 'cached again')
      await act(async () => { await vi.advanceTimersByTimeAsync(61_000) })
      for (const key of affected) expect(client.getQueryState(key)?.isInvalidated).toBe(false)
      expect(fetchDashboard).toHaveBeenCalledTimes(1)
    } finally { stopObserving?.(); vi.useRealTimers() }
  })
})

describe('theme choice', () => {
  const stubStorage = () => {
    const saved = new Map<string, string>()
    vi.stubGlobal('localStorage', { getItem: (k: string) => saved.get(k) ?? null, setItem: (k: string, v: string) => void saved.set(k, v), removeItem: (k: string) => void saved.delete(k) })
    return saved
  }
  // The account menu has two choice groups (Tema, Eğlence modu); these tests read the Tema one.
  const themeGroup = () => [...document.querySelectorAll<HTMLElement>('[role="menu"] [role="group"]')].find((g) => g.textContent?.startsWith('Tema'))
  const radios = () => [...(themeGroup()?.querySelectorAll<HTMLElement>('[role="menuitemradio"]') ?? [])]
  const checked = () => radios().filter((r) => r.getAttribute('aria-checked') === 'true').map((r) => r.textContent)
  const mountToolbar = async () => {
    noNotifications()
    await renderToolbar()
  }

  it('the menu offers Sistem, Açık and Koyu under "Tema", with Sistem selected by default', async () => {
    await mountToolbar()
    await openAccountMenu()
    expect(themeGroup()).toBeDefined()
    expect(radios().map((r) => r.textContent)).toEqual(['Sistem', 'Açık', 'Koyu'])
    expect(checked()).toEqual(['Sistem'])
  })

  it('choosing Koyu and Açık sets the class and saves the choice under gmim_theme', async () => {
    const saved = stubStorage()
    await mountToolbar()

    await openAccountMenu()
    await click(radios().find((r) => r.textContent === 'Koyu')!)
    await flush()
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    expect(saved.get('gmim_theme')).toBe('dark')

    await openAccountMenu()
    expect(checked()).toEqual(['Koyu'])
    await click(radios().find((r) => r.textContent === 'Açık')!)
    await flush()
    expect(document.documentElement.classList.contains('dark')).toBe(false)
    expect(saved.get('gmim_theme')).toBe('light')

    await openAccountMenu()
    await click(radios().find((r) => r.textContent === 'Sistem')!)
    await flush()
    expect(saved.get('gmim_theme')).toBe('system')
  })

  it('starts from the choice already stored, so the first render matches the server', async () => {
    const saved = stubStorage()
    saved.set('gmim_theme', 'dark')
    await mountToolbar()
    await openAccountMenu()
    expect(checked()).toEqual(['Koyu'])
  })

  it('the phone sheet has the same three choices and selecting one applies it', async () => {
    const saved = stubStorage()
    await mountToolbar()
    await openSheet()
    const group = [...document.querySelectorAll<HTMLElement>('[data-sheet] [role="group"]')].find((g) => document.getElementById(g.getAttribute('aria-labelledby')!)?.textContent === 'Tema')!
    const rows = () => [...group.querySelectorAll<HTMLElement>('button[aria-pressed]')]
    expect(rows().map((r) => r.textContent)).toEqual(['Sistem', 'Açık', 'Koyu'])
    expect(rows().filter((r) => r.getAttribute('aria-pressed') === 'true').map((r) => r.textContent)).toEqual(['Sistem'])
    await click(rows()[2])
    await flush()
    expect(saved.get('gmim_theme')).toBe('dark')
    expect(document.documentElement.classList.contains('dark')).toBe(true)
  })
})
