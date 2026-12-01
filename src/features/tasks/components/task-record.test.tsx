import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

const replace = vi.fn()
vi.mock('next/navigation', () => ({ useRouter: () => ({ replace, push: vi.fn(), refresh: vi.fn() }), usePathname: () => '/tasks/task-1', useSearchParams: () => new URLSearchParams() }))
const portal = { user: { id: 'user-1', name: 'Ada Yılmaz', role: 'user', department: 'GMIM' }, department: 'GMIM' }
vi.mock('@/components/app-shell/portal-context', () => ({
  usePortalContext: () => portal,
  useOptionalPortalContext: () => portal,
  portalHref: (href: string) => href,
}))
const toastSuccess = vi.fn()
vi.mock('sonner', () => ({ toast: { success: (...args: unknown[]) => toastSuccess(...args), error: vi.fn() } }))

import { TaskRecord } from '@/features/tasks/components/task-record'
import { click, flush, render, type Rendered } from '@/test/render'

// Brief §9.3 demo record.
const record = {
  id: 'task-1', description: 'GEM 312E Gemi Makineleri II final sınavı gözetmenliği', status: 'assigned', points: 5,
  date: '2026-12-11T00:00:00.000Z', hoursWorked: '17:30-19:30', createdAt: '2026-11-30T10:00:00.000Z',
  notes: null, rejectionReason: null, category: { name: 'Gözetmenlik, mesai dışı' },
  assignedBy: { id: 'admin-1', name: 'Zeynep Arslan' }, assistant: { id: 'user-1', name: 'Ada Yılmaz' },
  exam: { id: 'exam-1', courseCode: 'GEM 312E', courseName: 'Gemi Makineleri II', date: '2026-12-11T00:00:00.000Z', timeSlot: '17:30-19:30', classroom: 'Tuzla Kampüsü, B-204' },
}

let view: Rendered
const fetchMock = vi.fn()
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status })

async function show(id = 'task-1') {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  view = await render(<QueryClientProvider client={client}><TaskRecord id={id} /></QueryClientProvider>)
  await flush()
  await flush()
}
const text = () => view.container.textContent ?? ''
const button = (label: string) => [...view.container.querySelectorAll('button')].find((b) => b.textContent?.trim() === label)
const value = (label: string) => {
  const term = [...view.container.querySelectorAll('dt')].find((dt) => dt.textContent === label)
  return term?.nextElementSibling?.textContent ?? null
}

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock)
  portal.user = { id: 'user-1', name: 'Ada Yılmaz', role: 'user', department: 'GMIM' }
})
afterEach(async () => { await view?.unmount(); fetchMock.mockReset(); toastSuccess.mockReset(); replace.mockReset(); vi.unstubAllGlobals() })

describe('task record', () => {
  it('shows what, when, where, assigner, points and both answers for your waiting task', async () => {
    fetchMock.mockResolvedValue(json(record))
    await show()
    expect(view.container.querySelector('h1')?.textContent).toBe(record.description)
    expect(view.container.querySelector('[data-tag]')?.textContent).toBe('Yanıtınızı bekliyor')
    expect(value('Ne zaman')).toBe('11 Aralık 2026 Cuma17:30 ile 19:30 arası')
    expect(value('Nerede')).toBe('Tuzla Kampüsü, B-204')
    expect(value('Atayan')).toBe('Zeynep Arslan')
    // The assigner's name opens their record (spec C6); a person has no page yet, so the address is the points list.
    expect([...view.container.querySelectorAll('a')].find((a) => a.textContent === 'Zeynep Arslan')?.getAttribute('href')).toBe('/points')
    expect(value('Puan')).toBe('5 puan')
    expect(button('Kabul et')).toBeDefined()
    expect(button('Reddet')).toBeDefined()
    expect(fetchMock).toHaveBeenCalledWith('/api/tasks/task-1')
  })

  it('leaves out Nerede when the task has no exam', async () => {
    fetchMock.mockResolvedValue(json({ ...record, exam: null, date: '2026-11-27T00:00:00.000Z' }))
    await show()
    expect(value('Ne zaman')).toBe('27 Kasım 2026 Cuma')
    expect(value('Nerede')).toBeNull()
  })

  it('says it is accepted only after the server answers', async () => {
    let answer!: (response: Response) => void
    fetchMock.mockResolvedValueOnce(json(record))
    await show()
    fetchMock.mockImplementationOnce(() => new Promise<Response>((resolve) => { answer = resolve }))
    fetchMock.mockResolvedValueOnce(json({ ...record, status: 'approved' }))
    await click(button('Kabul et')!)
    await flush()
    expect(button('Gönderiliyor')).toBeDefined()
    expect(toastSuccess).not.toHaveBeenCalled()
    const [url, init] = fetchMock.mock.calls[1]
    expect(url).toBe('/api/respond-task')
    expect(JSON.parse(init.body)).toEqual({ taskId: 'task-1', action: 'accept' })
    answer(json({ message: 'Görev kabul edildi, puan eklendi' }))
    await flush()
    await flush()
    expect(toastSuccess).toHaveBeenCalledWith('Kabul edildi, 5 puan eklendi.')
    expect(text()).toContain('Onaylandı')
    expect(button('Kabul et')).toBeUndefined()
  })

  it('shows the server error and no notice when accepting fails', async () => {
    fetchMock.mockResolvedValueOnce(json(record))
    await show()
    fetchMock.mockResolvedValueOnce(json({ error: 'CONFLICT', message: 'Bu görev zaten yanıtlanmış' }, 409))
    await click(button('Kabul et')!)
    await flush()
    expect(view.container.querySelector('[role="alert"]')?.textContent).toBe('Bu görev zaten yanıtlanmış')
    expect(toastSuccess).not.toHaveBeenCalled()
  })

  it('asks for a reason before rejecting', async () => {
    fetchMock.mockResolvedValueOnce(json(record))
    await show()
    await click(button('Reddet')!)
    const reason = document.querySelector('textarea')
    expect(reason).not.toBeNull()
    const send = [...document.querySelectorAll('button')].find((b) => b.textContent?.trim() === 'Görevi reddet')
    expect(send?.disabled).toBe(true)
  })

  it('shows the person and no answers to a manager reading someone else\'s task', async () => {
    portal.user = { id: 'admin-1', name: 'Zeynep Arslan', role: 'admin', department: 'GMIM' }
    fetchMock.mockResolvedValue(json(record))
    await show()
    expect(value('Kişi')).toBe('Ada Yılmaz')
    expect(button('Kabul et')).toBeUndefined()
    expect(view.container.querySelector('[data-tag]')).toBeNull()
  })

  it('says the task cannot be found on 404', async () => {
    fetchMock.mockResolvedValue(json({ error: 'NOT_FOUND' }, 404))
    await show('baska')
    expect(view.container.querySelector('h1')?.textContent).toBe('Görev bulunamadı')
    expect(button('Kabul et')).toBeUndefined()
  })

  it('moves an exam address to the task address', async () => {
    fetchMock.mockResolvedValue(json(record))
    await show('exam-1')
    expect(replace).toHaveBeenCalledWith('/tasks/task-1')
  })
})
