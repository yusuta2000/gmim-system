import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, useEffect, useState } from 'react'

const replace = vi.fn()
const push = vi.fn()
const back = vi.fn()
const at = { pathname: '/tasks/task-1' }
vi.mock('next/navigation', () => ({ useRouter: () => ({ replace, push, refresh: vi.fn(), back }), usePathname: () => at.pathname, useSearchParams: () => new URLSearchParams() }))
const portal = { user: { id: 'user-1', name: 'Ada Yılmaz', role: 'user', department: 'GMIM' }, department: 'GMIM' }
vi.mock('@/components/app-shell/portal-context', () => ({
  usePortalContext: () => portal,
  useOptionalPortalContext: () => portal,
  portalHref: (href: string) => href,
}))
const toastSuccess = vi.fn()
vi.mock('@/components/design-system/notice', () => ({ notify: (text: string) => toastSuccess(text), NoticeHost: () => null }))

import { TaskRecord } from '@/features/tasks/components/task-record-page'
import { TaskRejectPage } from '@/features/tasks/components/task-reject-page'
import { RecordNavigationSession } from '@/components/entity/record-navigation-context'
import { click, flush, render, type Rendered } from '@/test/render'

// Brief §9.3 demo record.
const record = {
  id: 'task-1', description: 'GEM 312E Gemi Makineleri II final sınavı gözetmenliği', status: 'assigned', points: 5,
  date: '2026-12-11T00:00:00.000Z', hoursWorked: '17:30-19:30', createdAt: '2026-11-30T10:00:00.000Z',
  source: 'auto_assigned', notes: null, rejectionReason: null, category: { name: 'Gözetmenlik, mesai dışı' },
  assignedBy: { id: 'admin-1', name: 'Zeynep Arslan' }, assistant: { id: 'user-1', name: 'Ada Yılmaz' },
  exam: { id: 'exam-1', courseCode: 'GEM 312E', courseName: 'Gemi Makineleri II', date: '2026-12-11T00:00:00.000Z', timeSlot: '17:30-19:30', classroom: 'Tuzla Kampüsü, B-204' },
}

let view: Rendered
const fetchMock = vi.fn()
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status })

async function show(id = 'task-1', Screen: (props: { id: string }) => React.ReactNode = TaskRecord) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  view = await render(<QueryClientProvider client={client}><Screen id={id} /></QueryClientProvider>)
  await flush()
  await flush()
}
// The navigation session saw the inbox, then the person arrived at the task's address.
function CameFromInbox({ children }: { children: React.ReactNode }) {
  const [arrived, setArrived] = useState(false)
  useEffect(() => queueMicrotask(() => { at.pathname = '/tasks/task-1'; setArrived(true) }), [])
  return arrived ? children : null
}
// As in the portal, the reject page sits in the navigation session, which finds the way back (ADR-0029 madde 4).
const RejectPage = ({ id }: { id: string }) => <RecordNavigationSession><TaskRejectPage id={id} /></RecordNavigationSession>
// The desktop panel renders under <body>, beside the page: read the whole document.
const button = (label: string) => [...document.querySelectorAll('button')].find((b) => b.textContent?.trim() === label)
async function typeReason(text: string) {
  const area = document.querySelector('textarea')!
  const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')!.set!
  await act(async () => {
    setter.call(area, text)
    area.dispatchEvent(new Event('input', { bubbles: true }))
  })
}
const desktop = () => vi.stubGlobal('matchMedia', (query: string) => ({ matches: query.includes('min-width: 1024px'), media: query, addEventListener: () => {}, removeEventListener: () => {} }))
const value = (label: string) => {
  const term = [...document.querySelectorAll('dt')].find((dt) => dt.textContent === label)
  return term?.nextElementSibling?.textContent ?? null
}

beforeEach(() => {
  at.pathname = '/tasks/task-1'
  vi.stubGlobal('fetch', fetchMock)
  portal.user = { id: 'user-1', name: 'Ada Yılmaz', role: 'user', department: 'GMIM' }
})
afterEach(async () => { await view?.unmount(); fetchMock.mockReset(); toastSuccess.mockReset(); replace.mockReset(); push.mockReset(); back.mockReset(); vi.unstubAllGlobals() })

describe('task record', () => {
  it('a direct task address does not treat the previous inbox visit as an opening source', async () => {
    fetchMock.mockResolvedValue(json(record))
    at.pathname = '/dashboard'
    await show('task-1', ({ id }) => <RecordNavigationSession><CameFromInbox><TaskRecord id={id} /></CameFromInbox></RecordNavigationSession>)

    const link = view.container.querySelector('a[href="/tasks"]')!
    expect(link.textContent).toBe('Görevler')
    await click(link)
    expect(back).not.toHaveBeenCalled()
  })

  it('on a phone goes to the task list from a direct address', async () => {
    fetchMock.mockResolvedValue(json(record))
    await show()

    const link = view.container.querySelector('a[href="/tasks"]')!
    expect(link.textContent).toBe('Görevler')
    await click(link)
    expect(push).toHaveBeenCalledWith('/tasks')
  })

  it('shows title, when, where, assigner, points in this order', async () => {
    fetchMock.mockResolvedValue(json(record))
    await show()
    // The phone record is the whole page: its title is the page's one h1 (gelen-akis.mjs looks for it).
    expect(view.container.querySelector('h1')?.textContent).toBe(record.description)
    expect(view.container.querySelector('[data-tag]')?.textContent).toBe('Yanıtınızı bekliyor')
    // One property grid, key rows first (brief §9.3).
    expect(view.container.querySelectorAll('dl')).toHaveLength(1)
    expect([...view.container.querySelectorAll('dt')].map((dt) => dt.textContent)).toEqual(['Ne zaman', 'Nerede', 'Atayan', 'Puan'])
    expect(value('Ne zaman')).toBe('11 Aralık Cuma, 17:30–19:30')
    expect(value('Nerede')).toBe('Tuzla Kampüsü, B-204')
    expect(value('Atayan')).toBe('Zeynep Arslan')
    // The assigner's name opens their record in the task's screen (spec C6, ADR-0029).
    expect([...view.container.querySelectorAll('a')].find((a) => a.textContent === 'Zeynep Arslan')?.getAttribute('href')).toBe('/tasks/task-1?acik=person:admin-1')
    expect(value('Puan')).toBe('5 puan')
    // The Triage bar: one decision, Reddet and the one primary Kabul et.
    const bar = view.container.querySelector('[data-part="action-bar"]')
    expect([...bar!.querySelectorAll('button')].map((b) => [b.textContent, b.getAttribute('data-emphasis')])).toEqual([['Reddet', 'secondary'], ['Kabul et', 'primary']])
    expect(fetchMock).toHaveBeenCalledWith('/api/tasks/task-1')
  })

  it("hides 'Nerede' when the task has no place", async () => {
    fetchMock.mockResolvedValue(json({ ...record, exam: null, date: '2026-11-27T00:00:00.000Z' }))
    await show()
    expect(value('Ne zaman')).toBe('27 Kasım 2026 Cuma')
    expect(value('Nerede')).toBeNull()
  })

  it("shows the reported working time as 'Süre' so the approver sees it", async () => {
    fetchMock.mockResolvedValue(json({ ...record, exam: null, hoursWorked: '3' }))
    await show()
    expect([...view.container.querySelectorAll('dt')].map((dt) => dt.textContent)).toEqual(['Ne zaman', 'Süre', 'Atayan', 'Puan'])
    expect(value('Süre')).toBe('3 saat')
  })

  it("keeps a written-out time as typed and shows no 'Süre' without one", async () => {
    fetchMock.mockResolvedValue(json({ ...record, exam: null, hoursWorked: '1,5 saat' }))
    await show()
    expect(value('Süre')).toBe('1,5 saat')
    await view.unmount()
    fetchMock.mockResolvedValue(json({ ...record, exam: null, hoursWorked: null }))
    await show()
    expect(value('Süre')).toBeNull()
  })

  it("accept shows the notice after the server confirms and the status becomes 'Kabul ettiniz'", async () => {
    let answer!: (response: Response) => void
    fetchMock.mockResolvedValueOnce(json({ ...record, points: 4 }))
    await show()
    fetchMock.mockImplementationOnce(() => new Promise<Response>((resolve) => { answer = resolve }))
    fetchMock.mockResolvedValueOnce(json({ ...record, status: 'approved', points: 6 }))
    await click(button('Kabul et')!)
    await flush()
    expect(button('Gönderiliyor')).toBeDefined()
    expect(button('Reddet')?.disabled).toBe(true)
    expect(toastSuccess).not.toHaveBeenCalled()
    const [url, init] = fetchMock.mock.calls[1]
    expect(url).toBe('/api/respond-task')
    expect(JSON.parse(init.body)).toEqual({ taskId: 'task-1', action: 'accept' })
    answer(json({ message: 'Görev kabul edildi, puan eklendi', task: { id: 'task-1', points: 6 } }))
    await flush()
    await flush()
    expect(toastSuccess).toHaveBeenCalledWith('Kabul edildi, 6 puan eklendi.')
    // Finished: coloured text in the badge row, no tag and no bar (canvas T 16).
    expect(view.container.querySelector('[data-status="approved"]')?.textContent).toBe('Kabul ettiniz')
    expect(view.container.querySelector('[data-tag]')).toBeNull()
    expect(view.container.querySelector('[data-part="action-bar"]')).toBeNull()
  })

  it('a failed accept keeps the buttons and shows the error', async () => {
    fetchMock.mockResolvedValueOnce(json(record))
    await show()
    fetchMock.mockResolvedValueOnce(json({ error: 'CONFLICT', message: 'Bu görev zaten yanıtlanmış' }, 409))
    await click(button('Kabul et')!)
    await flush()
    expect(view.container.querySelector('[role="alert"]')?.textContent).toBe('Bu görev zaten yanıtlanmış')
    expect(toastSuccess).not.toHaveBeenCalled()
    expect(button('Kabul et')?.disabled).toBe(false)
    expect(button('Reddet')?.disabled).toBe(false)
  })

  it("shows 'Kabul ederseniz 5 puan eklenir, sıranız 3'ten 9'a çıkar.' from the API values", async () => {
    fetchMock.mockResolvedValue(json({ ...record, consequence: { kind: 'accept', points: 5, rankNow: 3, rankAfter: 9, total: 10 } }))
    await show()
    expect(view.container.querySelector('[data-part="action-bar"] p')?.textContent).toBe("Kabul ederseniz 5 puan eklenir, sıranız 3'ten 9'a çıkar.")
  })

  it('says the rank stays when accepting does not move it, and draws no note without a consequence', async () => {
    fetchMock.mockResolvedValueOnce(json({ ...record, consequence: { kind: 'accept', points: 1, rankNow: 4, rankAfter: 4, total: 10 } }))
    await show()
    expect(view.container.querySelector('[data-part="action-bar"] p')?.textContent).toBe('Kabul ederseniz 1 puan eklenir, sıranız 4 olarak kalır.')
    await view.unmount()
    fetchMock.mockResolvedValueOnce(json(record))
    await show()
    expect(view.container.querySelector('[data-part="action-bar"] p')).toBeNull()
  })

  it('on the phone, Reddet opens the reject page', async () => {
    fetchMock.mockResolvedValueOnce(json(record))
    await show()
    await click(button('Reddet')!)
    expect(push).toHaveBeenCalledWith('/tasks/task-1/reddet')
    expect(document.querySelector('[role="dialog"]')).toBeNull()
  })

  it('reject requires a reason of at most 500 characters', async () => {
    fetchMock.mockResolvedValueOnce(json(record))
    await show('task-1', RejectPage)
    expect(view.container.querySelector('h1')?.textContent).toBe('Neden reddediyorsunuz?')
    const area = document.querySelector('textarea')!
    expect(area.maxLength).toBe(500)
    expect(area.required).toBe(true)
    expect(document.querySelector(`label[for="${area.id}"]`)?.textContent).toBe('Gerekçe')
    expect(button('Reddet')?.disabled).toBe(true)
    await typeReason('   ')
    expect(button('Reddet')?.disabled).toBe(true)
    await typeReason('Aynı saatte dersim var.')
    expect(button('Reddet')?.disabled).toBe(false)
  })

  it('phone reject page returns to the record after sending', async () => {
    fetchMock.mockResolvedValueOnce(json(record))
    await show('task-1', RejectPage)
    await typeReason('Aynı saatte dersim var.')
    fetchMock.mockResolvedValueOnce(json({ message: 'Görev reddedildi' }))
    fetchMock.mockResolvedValue(json({ ...record, status: 'rejected' }))
    await click(button('Reddet')!)
    await flush()
    await flush()
    const [url, init] = fetchMock.mock.calls[1]
    expect(url).toBe('/api/respond-task')
    expect(JSON.parse(init.body)).toEqual({ taskId: 'task-1', action: 'reject', rejectionReason: 'Aynı saatte dersim var.' })
    expect(toastSuccess).toHaveBeenCalledWith('Görev reddedildi.')
    expect(replace).toHaveBeenCalledWith('/tasks/task-1', { scroll: false })
  })

  it('a failed reject on the phone page keeps the reason and shows the error', async () => {
    fetchMock.mockResolvedValueOnce(json(record))
    await show('task-1', RejectPage)
    await typeReason('Aynı saatte dersim var.')
    fetchMock.mockResolvedValueOnce(json({ error: 'CONFLICT', message: 'Bu görev zaten yanıtlanmış' }, 409))
    await click(button('Reddet')!)
    await flush()
    expect(document.querySelector('[role="alert"]')?.textContent).toBe('Bu görev zaten yanıtlanmış')
    expect(document.querySelector('textarea')?.value).toBe('Aynı saatte dersim var.')
    expect(replace).not.toHaveBeenCalled()
    expect(toastSuccess).not.toHaveBeenCalled()
  })

  it('the reject page sends an answered task back to its record', async () => {
    fetchMock.mockResolvedValueOnce(json({ ...record, status: 'approved' }))
    await show('task-1', RejectPage)
    expect(replace).toHaveBeenCalledWith('/tasks/task-1')
  })

  it('asks for a reason before rejecting', async () => {
    desktop()
    fetchMock.mockImplementation(async (url: string) => {
      if (url === '/api/tasks/task-1') return json(record)
      if (url.startsWith('/api/tasks?')) return json({ items: [], page: 1, pageSize: 20, total: 0, totalPages: 0 })
      return json([])
    })
    await show()
    await click(button('Reddet')!)
    const reason = document.querySelector('textarea')
    expect(reason).not.toBeNull()
    const send = [...document.querySelectorAll('[role="dialog"] button')].find((b) => b.textContent?.trim() === 'Reddet') as HTMLButtonElement
    expect(send.disabled).toBe(true)
  })

  it('shows the person and no answers to a manager reading someone else\'s task', async () => {
    portal.user = { id: 'admin-1', name: 'Zeynep Arslan', role: 'admin', department: 'GMIM' }
    fetchMock.mockResolvedValue(json(record))
    await show()
    expect(value('Kişi')).toBe('Ada Yılmaz')
    expect(button('Kabul et')).toBeUndefined()
    // A waiting status is a tag in every perspective; the manager reads it as the person's.
    expect(view.container.querySelector('[data-tag]')?.textContent).toBe('Yanıt bekliyor')
  })

  it('lets a manager accept or reject another person’s waiting task with the existing Triage bar (Q3)', async () => {
    desktop()
    portal.user = { id: 'admin-1', name: 'Zeynep Arslan', role: 'admin', department: 'GMIM' }
    const waiting = { ...record, consequence: { kind: 'accept_on_behalf', points: 5, totalAfter: 15 } }
    let current: unknown = waiting
    fetchMock.mockImplementation(async (url: string, init?: RequestInit) => {
      if (url === '/api/tasks/task-1') return json(current)
      if (url === '/api/respond-task' && init?.method === 'PUT') {
        current = { ...waiting, status: 'approved', consequence: null }
        return json({ message: 'Görev kabul edildi, puan eklendi', task: { id: 'task-1', points: 5 } })
      }
      if (url.startsWith('/api/tasks?')) return json({ items: [], page: 1, pageSize: 20, total: 0, totalPages: 0 })
      return json([])
    })
    await show()

    const bar = document.querySelector('[data-part="action-bar"]')!
    expect(bar.querySelector('p')?.textContent).toBe('Ada Yılmaz adına: kabul edilirse 5 puan eklenir, 15 puana çıkar.')
    expect([...bar.querySelectorAll('button')].map((b) => b.textContent)).toEqual(['Reddet', 'Kabul et'])

    await click(button('Kabul et')!)
    await flush()
    await flush()

    const respondCall = fetchMock.mock.calls.find(([url]) => url === '/api/respond-task')!
    expect(JSON.parse(respondCall[1].body)).toEqual({ taskId: 'task-1', action: 'accept' })
    expect(toastSuccess).toHaveBeenCalledWith('Kabul edildi, 5 puan eklendi.')
  })

  it('lets a manager reject another person’s waiting task on desktop with a reason', async () => {
    desktop()
    portal.user = { id: 'admin-1', name: 'Zeynep Arslan', role: 'admin', department: 'GMIM' }
    const waiting = { ...record, consequence: { kind: 'accept_on_behalf', points: 5, totalAfter: 15 } }
    let current: unknown = waiting
    fetchMock.mockImplementation(async (url: string, init?: RequestInit) => {
      if (url === '/api/tasks/task-1') return json(current)
      if (url === '/api/respond-task' && init?.method === 'PUT') {
        current = { ...waiting, status: 'rejected', consequence: null }
        return json({ message: 'Görev reddedildi', task: { id: 'task-1', points: 5 } })
      }
      if (url.startsWith('/api/tasks?')) return json({ items: [], page: 1, pageSize: 20, total: 0, totalPages: 0 })
      return json([])
    })
    await show()

    await click(button('Reddet')!)
    await flush()
    const dlg = document.querySelector('[role="dialog"]')!
    expect(dlg.textContent).toContain('Neden reddediliyor?')
    expect(dlg.textContent).toContain('Ada Yılmaz')
    const send = [...dlg.querySelectorAll('button')].find((b) => b.textContent === 'Reddet') as HTMLButtonElement
    expect(send.disabled).toBe(true)

    await typeReason('Telefonda ders çakışması bildirdi')
    await click(send)
    await flush()
    await flush()

    const respondCall = fetchMock.mock.calls.find(([url]) => url === '/api/respond-task')!
    expect(JSON.parse(respondCall[1].body)).toEqual({
      taskId: 'task-1',
      action: 'reject',
      rejectionReason: 'Telefonda ders çakışması bildirdi',
    })
    expect(toastSuccess).toHaveBeenCalledWith('Görev reddedildi.')
  })

  it('lets a manager use the phone reject page for another person’s waiting task', async () => {
    portal.user = { id: 'admin-1', name: 'Zeynep Arslan', role: 'admin', department: 'GMIM' }
    const waiting = { ...record, consequence: { kind: 'accept_on_behalf', points: 5, totalAfter: 15 } }
    fetchMock.mockResolvedValue(json(waiting))
    await show('task-1', RejectPage)

    expect(replace).not.toHaveBeenCalled()
    expect(view.container.querySelector('h1')?.textContent).toBe('Neden reddediliyor?')
  })

  it('a manager deletes the task from its record after confirming, then goes back to the list', async () => {
    portal.user = { id: 'admin-1', name: 'Zeynep Arslan', role: 'admin', department: 'GMIM' }
    fetchMock.mockResolvedValueOnce(json(record))
    await show()
    // Delete is in the record head's "•••" menu, in the danger colour (ADR-0017 3-B).
    expect(button('Görevi sil')).toBeUndefined()
    const more = document.querySelector<HTMLButtonElement>('button[aria-label="Görev işlemleri"]')!
    expect(more.closest('[data-slot="record-head"]')).not.toBeNull()
    await click(more)
    await flush()
    const item = [...document.querySelectorAll('[role="menuitem"]')].find((el) => el.textContent === 'Görevi sil')!
    expect(item.hasAttribute('data-destructive')).toBe(true)
    await click(item as HTMLElement)
    await flush()
    const dialog = document.querySelector('[role="alertdialog"]')!
    expect(dialog.textContent).toContain('Onaylanmış puan varsa geri alınır.')
    fetchMock.mockResolvedValueOnce(json({ message: 'Görev silindi' }))
    fetchMock.mockResolvedValue(json({ error: 'NOT_FOUND' }, 404))
    const confirm = [...dialog.querySelectorAll('button')].find((b) => b.textContent === 'Görevi sil')!
    await act(async () => { confirm.click(); confirm.click() })
    await flush()
    await flush()
    expect(fetchMock.mock.calls.filter(([url]) => String(url).startsWith('/api/delete-task'))).toEqual([['/api/delete-task?id=task-1', expect.objectContaining({ method: 'DELETE' })]])
    expect(toastSuccess).toHaveBeenCalledWith('Görev silindi.')
    expect(push).toHaveBeenCalledWith('/tasks', { scroll: false })
  })

  // ADR-0029 madde 7: the Dekan opens the other department's task in the screen they are on; what the decision changes
  // is the task's own department's lists, so those are refreshed, not the screen's.
  it.each([
    ['approves', 'Onayla', { message: 'Görev onaylandı', count: 1 }],
    ['deletes', 'Görevi sil', { message: 'Görev silindi' }],
  ])("the Dekan on GMIM who %s a DUIM task refreshes DUIM's lists", async (_, action, answer) => {
    portal.user = { id: 'dekan-1', name: 'Dekan', role: 'dekan', department: 'GMIM' }
    const invalidated = vi.spyOn(QueryClient.prototype, 'invalidateQueries')
    const pending = { ...record, department: 'DUIM', status: 'pending', source: 'external', points: 4, consequence: { kind: 'approve', points: 4, totalAfter: 14 } }
    fetchMock.mockResolvedValueOnce(json(pending))
    await show()
    if (action === 'Görevi sil') {
      await click(document.querySelector<HTMLButtonElement>('button[aria-label="Görev işlemleri"]')!)
      await flush()
      await click([...document.querySelectorAll<HTMLElement>('[role="menuitem"]')].find((el) => el.textContent === 'Görevi sil')!)
      await flush()
    }
    fetchMock.mockResolvedValueOnce(json(answer))
    fetchMock.mockResolvedValue(json({ ...pending, status: 'approved', consequence: null }))
    const confirm = [...document.querySelectorAll<HTMLButtonElement>(action === 'Görevi sil' ? '[role="alertdialog"] button' : '[data-part="action-bar"] button')].find((b) => b.textContent === action)!
    await act(async () => { confirm.click() })
    await flush()
    await flush()
    const keys = invalidated.mock.calls.map(([filters]) => JSON.stringify(filters?.queryKey))
    expect(keys).toContain(JSON.stringify(['tasks', 'list', 'DUIM']))
    expect(keys).not.toContain(JSON.stringify(['tasks', 'list', 'GMIM']))
    invalidated.mockRestore()
  })

  it('offers no delete to an Ar.Gör', async () => {
    fetchMock.mockResolvedValue(json(record))
    await show()
    expect(button('Görevi sil')).toBeUndefined()
    expect(document.querySelector('button[aria-label="Görev işlemleri"]')).toBeNull()
  })

  it("a manager on a pending record sees what approving does, and rejects only with a reason", async () => {
    portal.user = { id: 'admin-1', name: 'Zeynep Arslan', role: 'admin', department: 'GMIM' }
    const pending = { ...record, status: 'pending', source: 'external', points: 4, consequence: { kind: 'approve', points: 4, totalAfter: 14 } }
    fetchMock.mockResolvedValueOnce(json(pending))
    await show()
    const bar = view.container.querySelector('[data-part="action-bar"]')!
    expect(bar.querySelector('p')?.textContent).toBe('Onaylanırsa 4 puan eklenir, Ada Yılmaz 14 puana çıkar.')
    expect([...bar.querySelectorAll('button')].map((b) => b.textContent)).toEqual(['Reddet', 'Onayla'])

    await click(button('Reddet')!)
    const send = [...document.querySelectorAll('[role="dialog"] button')].find((b) => b.textContent === 'Reddet') as HTMLButtonElement
    expect(send.disabled).toBe(true)
    await typeReason('Tutanak imzasız')
    fetchMock.mockResolvedValueOnce(json({ message: 'Görev reddedildi', count: 1 }))
    fetchMock.mockResolvedValue(json({ ...pending, status: 'rejected', consequence: null }))
    await click(send)
    await flush()
    await flush()
    const [url, init] = fetchMock.mock.calls[1]
    expect(url).toBe('/api/approve-task')
    expect(JSON.parse(init.body)).toEqual({ taskId: 'task-1', action: 'reject', rejectionReason: 'Tutanak imzasız' })
    expect(toastSuccess).toHaveBeenCalledWith('Kayıt reddedildi.')
  })

  it.each([6, 0])('announces the written approval points (%i) even when the record is stale', async (points) => {
    portal.user = { id: 'admin-1', name: 'Zeynep Arslan', role: 'admin', department: 'GMIM' }
    const pending = { ...record, status: 'pending', source: 'external', points: 4, consequence: { kind: 'approve', points: 4, totalAfter: 14 } }
    fetchMock.mockResolvedValueOnce(json(pending))
    await show()

    const bar = view.container.querySelector('[data-part="action-bar"]')!
    expect(bar.querySelector('p')?.textContent).toBe('Onaylanırsa 4 puan eklenir, Ada Yılmaz 14 puana çıkar.')
    expect([...bar.querySelectorAll('button')].map((b) => b.textContent)).toEqual(['Reddet', 'Onayla'])

    let confirm!: (response: Response) => void
    fetchMock.mockImplementationOnce(() => new Promise<Response>((resolve) => { confirm = resolve }))
    const approved = { ...pending, points, status: 'approved', consequence: null }
    fetchMock.mockResolvedValueOnce(json(approved))
    await click(button('Onayla')!)
    await flush()
    const [url, init] = fetchMock.mock.calls[1]
    expect(url).toBe('/api/approve-task')
    expect(JSON.parse(init.body)).toEqual({ taskId: 'task-1', action: 'approve' })
    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(toastSuccess).not.toHaveBeenCalled()

    confirm(json({ message: 'Görev onaylandı', count: 1, task: approved }))
    await flush()
    await flush()
    expect(toastSuccess).toHaveBeenCalledWith(`Onaylandı, ${points} puan eklendi.`)
    expect(fetchMock.mock.calls[2][0]).toBe('/api/tasks/task-1')
    expect(view.container.querySelector('[data-status="approved"]')?.textContent).toBe('Onaylandı')
    expect(view.container.querySelector('[data-part="action-bar"]')).toBeNull()
  })

  it('draws no manager bar on a pending record whose points the reviewer sets', async () => {
    portal.user = { id: 'admin-1', name: 'Zeynep Arslan', role: 'admin', department: 'GMIM' }
    fetchMock.mockResolvedValueOnce(json({ ...record, status: 'pending', points: 0, category: null, consequence: null }))
    await show()
    expect(view.container.querySelector('[data-part="action-bar"]')).toBeNull()
  })

  it('says the task cannot be found on 404', async () => {
    fetchMock.mockResolvedValue(json({ error: 'NOT_FOUND' }, 404))
    await show('baska')
    expect(view.container.querySelector('h1')?.textContent).toBe('Görev bulunamadı')
    expect(view.container.textContent).toContain('Silinmiş olabilir ya da görme yetkiniz yok.')
    expect([...view.container.querySelectorAll('a')].find((a) => a.textContent === 'Görevlere dön')?.getAttribute('href')).toBe('/tasks')
    expect(button('Kabul et')).toBeUndefined()
  })

  it('says the task could not be fetched when the request fails', async () => {
    fetchMock.mockResolvedValue(json({ error: 'X' }, 500))
    await show()
    expect(view.container.querySelector('h1')?.textContent).toBe('Görev alınamadı')
  })

  it('moves an exam address to the task address', async () => {
    fetchMock.mockResolvedValue(json(record))
    await show('exam-1')
    expect(replace).toHaveBeenCalledWith('/tasks/task-1')
  })

  it('desktop record page shows the tasks list and the panel', async () => {
    vi.stubGlobal('matchMedia', (query: string) => ({ matches: query.includes('min-width: 1024px'), media: query, addEventListener: () => {}, removeEventListener: () => {} }))
    fetchMock.mockImplementation(async (url: string) => {
      if (url === '/api/tasks/task-1') return json(record)
      if (url.startsWith('/api/tasks?')) return json({ items: [], page: 1, pageSize: 20, total: 0, totalPages: 0 })
      return json([])
    })
    await show()
    // The list is the page (its own h1), the record is the panel beside it with an h2 and the bar at its foot.
    expect(view.container.querySelector('h1')?.textContent).toBe('Görevler')
    const panel = document.querySelector('[data-part="record-panel"]')
    expect(panel?.getAttribute('aria-label')).toBe(`Kayıt: ${record.description}`)
    expect(panel?.querySelector('h2')?.textContent).toBe(record.description)
    expect(panel?.querySelector('[data-part="action-bar"]')).not.toBeNull()
    await click(panel!.querySelector('button[aria-label="Paneli kapat (Esc)"]')!)
    expect(push).toHaveBeenCalledWith('/tasks', { scroll: false })
  })
})
