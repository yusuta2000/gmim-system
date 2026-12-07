import { act, useEffect, useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { PortalContextProvider } from '@/components/app-shell/portal-context'
import { TaskRecord } from '@/features/tasks/components/task-record-page'
import { TasksScreen } from '@/features/tasks/components/tasks-screen'
import { taskKeys } from '@/features/tasks/queries/task-keys'
import { prefetchRoute } from '@/lib/route-prefetch'
import { GEM_TASK, MINUTES_TASK, OTHER_TASK, REJECTED_TASK, taskPage } from '@/test/fixtures'
import { PAGE } from '@/test/copy'
import { alerts, byLabel, calls, fill, findButton, getByRole, headings, json, mockApi, nameOf, nav, pageText, press, queryAllByRole, renderScreen, sent, status, toast, userOf, type ApiCall } from '@/test/screen'
import { click, flush, press as pointerPress, render, submit } from '@/test/render'
import type { TaskDto } from '@/features/tasks/types'

const categories = [
  { id: 'cat-gozetmen', name: 'Gözetmenlik, mesai dışı', points: 5, isActive: true },
  { id: 'cat-tutanak', name: 'Tutanak', points: 2, isActive: true },
  { id: 'cat-eski', name: 'Eski barem', points: 1, isActive: false },
]
const assistants = [
  { id: 'u-ayse', name: 'Ayşe Yıldırım', isActive: true, role: 'user' },
  { id: 'u-eski', name: 'Hakan Eski', isActive: false, role: 'user' },
  { id: 'dekan-1', name: 'Özcan Dekan', isActive: true, role: 'dekan' },
]
// A fake /api/tasks that answers each section with the statuses it asks for, as the server does.
const server = (items: TaskDto[], page: Partial<ReturnType<typeof taskPage>> = {}) => (call: ApiCall) => {
  const statuses = call.query.get('status')?.split(',')
  return { ...taskPage(statuses ? items.filter((task) => statuses.includes(task.status)) : items), ...page }
}
const own = server([GEM_TASK, MINUTES_TASK])
const everyone = server([GEM_TASK, OTHER_TASK, REJECTED_TASK])
const ranking = { department: 'GMIM', canViewDetails: true, rankedCount: 1, people: [{ id: 'u-ayse', name: 'Ayşe Yıldırım', rank: 1, totalPoints: 3, isActive: true, role: 'user', isCurrentUser: false }] }
const routes = (list: unknown) => ({ 'GET /api/tasks': list, 'GET /api/categories': categories, 'GET /api/people': assistants, 'GET /api/points': ranking })
const results = () => getByRole('region', { name: 'Görev kayıtları' })
const rows = () => queryAllByRole('listitem', { within: results() })
const sectionNames = () => queryAllByRole('heading', { within: results() }).map((h) => h.textContent)
// The new-task window's pickers (ui-sdk Select), chosen from through role and name; hidden nodes are skipped.
const visible = (el: Element) => !el.closest('[hidden], [inert], [aria-hidden="true"]')
const picker = (name: string) => queryAllByRole('combobox', { name }).filter(visible)[0]
const optionNames = () => queryAllByRole('option', { within: queryAllByRole('listbox').filter(visible)[0] }).filter(visible).map(nameOf)
async function choose(pickerName: string, option: string) {
  await pointerPress(picker(pickerName))
  await flush()
  await pointerPress(queryAllByRole('option', { name: option }).filter(visible)[0])
  await flush()
}
const desktop = () => vi.stubGlobal('matchMedia', (query: string) => ({ matches: query.includes('min-width: 1024px'), media: query, addEventListener: () => {}, removeEventListener: () => {} }))

describe('opening a prefetched task list', () => {
  it.each([
    { role: 'user', list: own, lists: 2, sections: ['Yanıt bekleyen', 'Diğer görevler'] },
    { role: 'admin', list: everyone, lists: 3, sections: ['Onay bekleyen', 'Yanıt bekleyen', 'Son sonuçlananlar'] },
  ] as const)('opens every $role section without another request while the data is fresh', async ({ role, list, lists, sections }) => {
    mockApi(routes(list))
    const user = userOf(role)
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    nav.pathname = '/tasks'
    await prefetchRoute(client, nav.pathname, user, user.department)
    const ready = client.getQueryCache().findAll({ queryKey: taskKeys.lists() }).filter((query) => query.state.status === 'success')
    const requestsBeforeOpening = calls.length

    const view = await render(
      <QueryClientProvider client={client}><PortalContextProvider user={user}><TasksScreen /></PortalContextProvider></QueryClientProvider>,
    )
    try {
      await flush()
      expect(sectionNames()).toEqual(sections)
      expect(calls.slice(requestsBeforeOpening).map((call) => `${call.path}?${call.query}`)).toEqual([])
      expect(ready).toHaveLength(lists)
    } finally {
      await view.unmount()
      client.clear()
    }
  })
})

describe('tasks list for an Ar.Gör', () => {
  it('user sees only own sections: waiting first, then the rest', async () => {
    mockApi(routes(own))
    await renderScreen(<TasksScreen />, { role: 'user', path: '/tasks' })

    expect(headings()).toContain(PAGE.tasks)
    expect(sectionNames()).toEqual(['Yanıt bekleyen', 'Diğer görevler'])
    expect(rows().map((row) => row.querySelector('[data-slot="title"]')?.textContent)).toEqual([GEM_TASK.description, MINUTES_TASK.description])
    // The server is asked for the person's waiting tasks and for the rest, never by person.
    expect(sent('GET', '/api/tasks').map((call) => call.query.get('status'))).toEqual(['assigned', 'pending,approved,rejected'])
    expect(sent('GET', '/api/tasks').some((call) => call.query.has('assistantId'))).toBe(false)
  })

  // DESIGN.md "Layout" (Peek): the record open beside the list is marked in the list.
  it('marks the row of the task open beside the list', async () => {
    mockApi(routes(own))
    await renderScreen(<TasksScreen />, { role: 'user', path: `/tasks/${MINUTES_TASK.id}` })

    const marked = rows().filter((row) => row.querySelector('[aria-current]'))
    expect(marked.map((row) => row.querySelector('[data-slot="title"]')?.textContent)).toEqual([MINUTES_TASK.description])
  })

  it('rows show the date and points; a waiting row has no tag (the section says it), a finished one says how it ended', async () => {
    mockApi(routes(own))
    await renderScreen(<TasksScreen />, { role: 'user', path: '/tasks' })

    const [waiting, done] = rows()
    expect(waiting.querySelector('[data-slot="meta"]')?.textContent).toBe('11 Aralık Cuma')
    expect(waiting.querySelector('[data-tag]')).toBeNull()
    expect(waiting.querySelector('[data-slot="value"]')?.textContent).toBe('5 puan')
    // An assignment the person answered reads as their own answer.
    expect(done.querySelector('[data-slot="meta"]')?.textContent).toBe('Kabul ettiniz, 27 Kas')
  })

  it('a row opens the task record; answering happens there, not in the list', async () => {
    mockApi(routes(own))
    await renderScreen(<TasksScreen />, { role: 'user', path: '/tasks' })

    expect(rows()[0].querySelector('a')?.getAttribute('href')).toBe('/tasks/task-gem')
    expect(findButton('Kabul')).toBeUndefined()
    expect(findButton('Reddet')).toBeUndefined()
  })

  it.each([
    { target: 'the task row by ID', search: '', found: true },
    { target: 'the list heading when the task is filtered out', search: 'status=approved', found: false },
  ])('restores desktop focus to $target on closing the task route', async ({ search, found }) => {
    desktop()
    const recordPath = `/tasks/${GEM_TASK.id}`
    const sameTitle = { ...GEM_TASK, id: 'another-task' }
    mockApi({ ...routes(server([sameTitle, GEM_TASK, MINUTES_TASK])), [`GET /api${recordPath}`]: GEM_TASK })

    function TaskRoutes() {
      const [recordOpen, setRecordOpen] = useState(true)
      useEffect(() => {
        nav.push.mockImplementation((href: string) => {
          nav.pathname = href
          setRecordOpen(false)
        })
      }, [])
      return <main>{recordOpen ? <TaskRecord id={GEM_TASK.id} /> : <TasksScreen />}</main>
    }

    await renderScreen(<TaskRoutes />, { path: recordPath, search })
    const panel = getByRole('complementary', { name: `Kayıt: ${GEM_TASK.description}` })
    const recordHeading = getByRole('heading', { name: GEM_TASK.description, within: panel })
    expect(document.activeElement).toBe(recordHeading)
    const listRow = () => results().querySelector(`a[href="${recordPath}"]`)
    expect(Boolean(listRow())).toBe(found)

    await act(async () => {
      recordHeading.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    })

    expect(nav.push).toHaveBeenCalledWith('/tasks', { scroll: false })
    expect(panel.isConnected).toBe(false)
    expect(document.activeElement).toBe(found ? listRow() : getByRole('heading', { name: PAGE.tasks }))
  })

  it('clamps long descriptions in the list and keeps the full text in the title', async () => {
    const long = { ...GEM_TASK, description: 'GEM 312E Gemi Makineleri II final sınavı gözetmenliği, kağıt toplama, tutanak hazırlığı ve sınav sonrası teslim işlemleri için ayrıntılı açıklama' }
    mockApi(routes(server([long])))
    await renderScreen(<TasksScreen />, { role: 'user', path: '/tasks' })

    const title = rows()[0].querySelector('[data-slot="title"]')!
    expect(title.getAttribute('title')).toBe(long.description)
    // Notes and reasons stay in the record: a list row has a title, one meta line and one value (brief §9.2).
    expect(rows()[0].querySelectorAll('p')).toHaveLength(0)
  })

  it('user can report a task but cannot create for others or filter by person', async () => {
    desktop()
    mockApi(routes(own))
    await renderScreen(<TasksScreen />, { role: 'user', path: '/tasks' })
    await press('Filtrele')

    expect(findButton('Görev bildir')).toBeDefined()
    expect(findButton('Görev oluştur')).toBeUndefined()
    expect(() => byLabel('Kişiye göre filtrele')).toThrow()
    expect(sent('GET', '/api/people')).toHaveLength(0)
  })

  it('ignores a person filter typed into the address', async () => {
    mockApi(routes(own))
    await renderScreen(<TasksScreen />, { role: 'user', path: '/tasks', search: 'assistantId=u-ayse' })

    expect(sent('GET', '/api/tasks').some((call) => call.query.has('assistantId'))).toBe(false)
  })
})

describe('tasks list for a manager', () => {
  it.each(['admin', 'baskan', 'dekan'] as const)('%s sees the approval, waiting and finished sections, can create and filter by person', async (role) => {
    desktop()
    mockApi(routes(everyone))
    await renderScreen(<TasksScreen />, { role, path: '/tasks' })

    expect(sectionNames()).toEqual(['Onay bekleyen', 'Yanıt bekleyen', 'Son sonuçlananlar'])
    expect(sent('GET', '/api/tasks').map((call) => call.query.get('status'))).toEqual(['pending', 'assigned', 'approved,rejected'])
    expect(findButton('Görev oluştur')).toBeDefined()
    expect(findButton('Görev bildir')).toBeUndefined()
    // Someone else's row names the person.
    expect(rows()[0].querySelector('[data-slot="meta"]')?.textContent).toBe('Ayşe Yıldırım, 11 Aralık Cuma')
    await press('Filtrele')
    const person = byLabel<HTMLSelectElement>('Kişiye göre filtrele')
    // Only active Ar.Gör and Temsilci accounts are offered.
    expect([...person.options].map((o) => o.textContent)).toEqual(['Tüm kişiler', 'Ayşe Yıldırım'])
    // The picker needs names only: it asks for the short list, not every person's tasks and duties (K18).
    expect(sent('GET', '/api/people').map((call) => call.query.get('mode'))).toEqual(['options'])
    expect(sent('GET', '/api/assistants')).toHaveLength(0)
  })

  it('manager can create a task for another person', async () => {
    mockApi({ ...routes(everyone), 'POST /api/tasks': { ok: true } })
    await renderScreen(<TasksScreen />, { role: 'admin', path: '/tasks' })
    await press('Görev oluştur')

    expect(queryAllByRole('dialog', { name: 'Yeni görev' })).toHaveLength(1)
    await choose('Araştırma görevlisi', 'Ayşe Yıldırım')
    await fill(byLabel<HTMLTextAreaElement>('Görev başlığı'), 'Bölüm kurulu toplantı tutanağı')
    await choose('Barem', 'Tutanak')
    await click(getByRole('button', { name: 'Görev oluştur', within: getByRole('dialog', { name: 'Yeni görev' }) }))
    await flush()
    await flush()

    const [call] = sent('POST', '/api/tasks')
    expect(call.body).toMatchObject({ description: 'Bölüm kurulu toplantı tutanağı', assistantId: 'u-ayse', kind: 'accepted' })
    await flush()
    await flush()
    expect(queryAllByRole('dialog', { name: 'Yeni görev' })).toHaveLength(0)
    expect(toast.custom).toHaveBeenCalledTimes(1)
  })

  it('offers waiting assignment, direct accept, and self-report modes', async () => {
    const withSelf = [...assistants, { id: 'admin-1', name: 'Zeynep Arslan', isActive: true, role: 'admin' }]
    mockApi({ ...routes(everyone), 'GET /api/people': withSelf, 'POST /api/tasks': { ok: true } })
    await renderScreen(<TasksScreen />, { role: 'admin', path: '/tasks' })
    await press('Görev oluştur')

    // 1. Another person: no "reviewer sets the points" choice; can choose waiting or direct accept.
    await pointerPress(picker('Barem'))
    await flush()
    expect(optionNames()).not.toContain('Puanı temsilci belirlesin')
    await pointerPress(queryAllByRole('option', { name: 'Barem dışı, puanı yaz' }).filter(visible)[0])
    await flush()
    await choose('Araştırma görevlisi', 'Ayşe Yıldırım')
    await fill(byLabel<HTMLTextAreaElement>('Görev başlığı'), 'Laboratuvar dersi saat çizelgesi')
    await fill(byLabel<HTMLInputElement>('Puan'), '3')
    await click(getByRole('radio', { name: 'Kişinin yanıtını bekle' }))
    // 2. Picking self switches to report and exposes "Puanı temsilci belirlesin".
    await choose('Araştırma görevlisi', 'Zeynep Arslan')
    await choose('Barem', 'Puanı temsilci belirlesin')
    await press('Onaya gönder')

    expect(sent('POST', '/api/tasks')[0].body).toMatchObject({ kind: 'report', points: 0, categoryId: null, assistantId: 'admin-1' })
  })
})

describe('task filters', () => {
  it('displays the selected archived person and barem when their history is empty', async () => {
    desktop()
    mockApi(routes(server([])))
    await renderScreen(<TasksScreen />, {
      role: 'admin', path: '/tasks', search: 'assistantId=u-eski&categoryId=cat-eski&search=tutanak',
    })

    await press('Filtrele (2)')
    expect(byLabel<HTMLSelectElement>('Kişiye göre filtrele').selectedOptions[0]?.text).toBe('Hakan Eski')
    expect(byLabel<HTMLSelectElement>('Kategoriye göre filtrele').selectedOptions[0]?.text).toBe('Eski barem')
    expect(byLabel<HTMLInputElement>('Görevlerde ara').value).toBe('tutanak')
    expect(pageText()).toContain('Filtrelere uyan görev yok')
  })

  it('on the desktop the status is a row of tabs that shows the URL status and writes the picked one', async () => {
    desktop()
    mockApi(routes(own))
    await renderScreen(<TasksScreen />, { role: 'user', path: '/tasks', search: 'status=approved' })

    const tabs = getByRole('group', { name: 'Durum' })
    const options = [...tabs.querySelectorAll('button')]
    expect(options.map((button) => button.textContent)).toEqual(['Tümü', 'Onay bekliyor', 'Yanıt bekliyor', 'Onaylandı', 'Reddedildi'])
    // Coming back to the address restores the tab and the request.
    expect(options.filter((button) => button.getAttribute('aria-pressed') === 'true').map((button) => button.textContent)).toEqual(['Onaylandı'])
    expect(sent('GET', '/api/tasks').map((call) => call.query.get('status'))).toEqual(['approved'])
    expect(() => byLabel('Duruma göre filtrele')).toThrow()

    await click(options[1])
    expect(nav.replace).toHaveBeenCalledWith('/tasks?status=pending')
    await click(options[0])
    expect(nav.replace).toHaveBeenLastCalledWith('/tasks')
  })

  it('on the desktop Filtrele opens person, category and dates beside the button and writes each to the URL', async () => {
    desktop()
    mockApi(routes(everyone))
    await renderScreen(<TasksScreen />, { role: 'admin', path: '/tasks', search: 'status=pending' })
    expect(() => byLabel('Kategoriye göre filtrele')).toThrow()

    await press('Filtrele')
    const surface = getByRole('dialog', { name: 'Filtrele' })
    for (const label of ['Kişiye göre filtrele', 'Kategoriye göre filtrele', 'Başlangıç tarihine göre filtrele', 'Bitiş tarihine göre filtrele']) {
      expect(surface.contains(byLabel(label))).toBe(true)
    }
    await fill(byLabel<HTMLSelectElement>('Kategoriye göre filtrele'), 'cat-tutanak')
    expect(nav.replace).toHaveBeenCalledWith('/tasks?status=pending&categoryId=cat-tutanak')
  })

  it('the desktop Filtrele button counts the filters it holds; the tabs and the search show their own', async () => {
    desktop()
    mockApi(routes(everyone))
    await renderScreen(<TasksScreen />, { role: 'admin', path: '/tasks', search: 'status=approved&search=tutanak&categoryId=cat-tutanak&dateFrom=2026-12-01' })

    expect(findButton('Filtrele (2)')).toBeDefined()
    expect(byLabel<HTMLInputElement>('Görevlerde ara').value).toBe('tutanak')
  })

  it('asks the server for the filters that are in the URL', async () => {
    mockApi(routes(own))
    await renderScreen(<TasksScreen />, { role: 'admin', path: '/tasks', search: 'status=pending&search=tutanak&assistantId=u-ayse&page=2' })

    const query = sent('GET', '/api/tasks')[0].query
    expect(Object.fromEntries(query)).toEqual({ department: 'GMIM', page: '2', pageSize: '20', status: 'pending', search: 'tutanak', assistantId: 'u-ayse' })
  })

  it('searching writes the text to the URL', async () => {
    desktop()
    mockApi(routes(own))
    await renderScreen(<TasksScreen />, { role: 'user', path: '/tasks' })
    await fill(byLabel('Görevlerde ara'), 'tutanak')
    await submit(byLabel('Görevlerde ara').closest('form')!)

    expect(nav.replace).toHaveBeenCalledWith('/tasks?search=tutanak')
  })

  it('on the phone the filters are a sheet, applied together with Göster', async () => {
    mockApi(routes(own))
    await renderScreen(<TasksScreen />, { role: 'user', path: '/tasks' })
    expect(() => byLabel('Duruma göre filtrele')).toThrow()

    await press('Filtrele')
    await fill(byLabel<HTMLSelectElement>('Duruma göre filtrele'), 'rejected')
    expect(nav.replace).not.toHaveBeenCalled()
    await press('Göster')
    expect(nav.replace).toHaveBeenCalledWith('/tasks?status=rejected')
  })

  it.each(['phone', 'desktop'] as const)('shows labelled date filters on %s', async (layout) => {
    if (layout === 'desktop') desktop()
    mockApi(routes(own))
    await renderScreen(<TasksScreen />, { role: 'user', path: '/tasks' })
    await press('Filtrele')

    const form = layout === 'phone' ? getByRole('search', { name: 'Görev filtreleri' }) : getByRole('dialog', { name: 'Filtrele' })
    const dates = [...form.querySelectorAll<HTMLInputElement>('input[type="date"]')]
    const labels = dates.map((date) => date.labels?.[0])
    expect(labels.map((label) => label?.textContent)).toEqual(['Başlangıç', 'Bitiş'])
    // An empty date field shows no hint of what it is for, so both the sheet and the desktop surface draw the labels.
    const drawn = labels.map((label) => !label?.classList.contains('sr-only'))
    expect(drawn).toEqual([true, true])
    expect([...form.querySelector('select')!.classList]).toContain('any-pointer-coarse:text-base')
  })

  it('the phone filter button names the chosen status', async () => {
    mockApi(routes(own))
    await renderScreen(<TasksScreen />, { role: 'user', path: '/tasks', search: 'status=rejected' })
    expect(findButton('Reddedildi')).toBeDefined()
  })

  it('clearing keeps the dekan department and drops the filters', async () => {
    desktop()
    mockApi(routes(everyone))
    await renderScreen(<TasksScreen />, { role: 'dekan', department: 'DUIM', path: '/tasks', search: 'department=DUIM&status=pending&categoryId=cat-tutanak' })
    await press('Filtrele (1)')
    await press('Filtreleri temizle')

    // It clears what the surface holds; the status tab stays as picked.
    expect(nav.replace).toHaveBeenCalledWith('/tasks?department=DUIM&status=pending')
  })

  it('moves between pages of the history through the URL', async () => {
    mockApi(routes(server([MINUTES_TASK], { totalPages: 3, total: 41 })))
    await renderScreen(<TasksScreen />, { role: 'user', path: '/tasks', search: 'status=approved' })

    expect(pageText()).toContain('Sayfa 1 / 3')
    expect(findButton('Önceki')?.disabled).toBe(true)
    await press('Sonraki')
    expect(nav.replace).toHaveBeenCalledWith('/tasks?status=approved&page=2')
  })
})

describe('tasks states', () => {
  it('shows a status region while loading', async () => {
    mockApi({ ...routes(own), 'GET /api/tasks': () => new Promise(() => {}) })
    await renderScreen(<TasksScreen />, { path: '/tasks' })

    expect(status().map((el) => el.getAttribute('aria-label'))).toContain('Yükleniyor')
  })

  it('shows the empty state text', async () => {
    mockApi(routes(server([])))
    await renderScreen(<TasksScreen />, { path: '/tasks' })
    expect(pageText()).toContain('Henüz görev kaydı yok')
  })

  it('says filters hide everything when a filter is set, with a way back to all', async () => {
    mockApi(routes(server([])))
    await renderScreen(<TasksScreen />, { path: '/tasks', search: 'status=rejected' })
    expect(pageText()).toContain('Filtrelere uyan görev yok')
    await press('Tümünü göster')
    expect(nav.replace).toHaveBeenCalledWith('/tasks')
  })

  it('shows an error with a retry button', async () => {
    let failing = true
    mockApi({ ...routes(own), 'GET /api/tasks': (call: ApiCall) => (failing ? json({ error: 'SERVER' }, 500) : own(call)) })
    await renderScreen(<TasksScreen />, { path: '/tasks' })

    expect(pageText()).toContain('Görevler alınamadı')
    failing = false
    await press('Yeniden dene')
    expect(pageText()).toContain('Bölüm kurulu toplantı tutanağı')
  })
})

describe('task form', () => {
  it('turns off autocomplete for working hours', async () => {
    mockApi(routes(own))
    await renderScreen(<TasksScreen />, { role: 'user', path: '/tasks' })
    await press('Görev bildir')
    expect(byLabel('Çalışma süresi (isteğe bağlı)').getAttribute('autocomplete')).toBe('off')
    expect([...picker('Barem').classList]).toContain('any-pointer-coarse:text-base')
  })

  it('user reports a task for themselves with the category points', async () => {
    mockApi({ ...routes(own), 'POST /api/tasks': { ok: true } })
    await renderScreen(<TasksScreen />, { role: 'user', path: '/tasks' })
    await press('Görev bildir')

    expect(queryAllByRole('dialog', { name: 'Görev bildir' })).toHaveLength(1)
    expect(picker('Araştırma görevlisi')).toBeUndefined()
    await fill(byLabel<HTMLTextAreaElement>('Görev başlığı'), 'Bölüm kurulu toplantı tutanağı')
    await choose('Barem', 'Tutanak')
    await press('Onaya gönder')

    expect(sent('POST', '/api/tasks')[0].body).toMatchObject({ description: 'Bölüm kurulu toplantı tutanağı', assistantId: 'user-1', categoryId: 'cat-tutanak', points: 2, kind: 'report' })
  })

  it('form errors appear under the field', async () => {
    mockApi({ ...routes(own), 'POST /api/tasks': { ok: true } })
    await renderScreen(<TasksScreen />, { role: 'user', path: '/tasks' })
    await press('Görev bildir')
    await fill(byLabel<HTMLTextAreaElement>('Görev başlığı'), 'ab')
    await choose('Barem', 'Tutanak')
    await press('Onaya gönder')

    const field = byLabel<HTMLTextAreaElement>('Görev başlığı')
    expect(alerts()).toEqual(['Görev başlığı en az 3 harf olmalı.'])
    expect(field.getAttribute('aria-invalid')).toBe('true')
    expect(document.getElementById(field.getAttribute('aria-describedby')!)?.textContent).toBe('Görev başlığı en az 3 harf olmalı.')
    expect(field.nextElementSibling?.textContent).toBe('Görev başlığı en az 3 harf olmalı.')
    expect(document.activeElement).toBe(field)
    expect(sent('POST', '/api/tasks')).toHaveLength(0)
  })

  it('a manager who picks no person is told under the person field', async () => {
    mockApi({ ...routes(everyone), 'POST /api/tasks': { ok: true } })
    await renderScreen(<TasksScreen />, { role: 'admin', path: '/tasks' })
    await press('Görev oluştur')
    await fill(byLabel<HTMLTextAreaElement>('Görev başlığı'), 'Bölüm kurulu toplantı tutanağı')
    await choose('Barem', 'Tutanak')
    await click(getByRole('button', { name: 'Görev oluştur', within: getByRole('dialog', { name: 'Yeni görev' }) }))
    await flush()
    await flush()

    expect(alerts()).toEqual(['Bir kişi seçin.'])
    expect(sent('POST', '/api/tasks')).toHaveLength(0)
  })

  it('a server error keeps the form open and says what went wrong', async () => {
    mockApi({ ...routes(own), 'POST /api/tasks': json({ error: 'VALIDATION_ERROR', message: 'Bu dönem kapalı' }, 400) })
    await renderScreen(<TasksScreen />, { role: 'user', path: '/tasks' })
    await press('Görev bildir')
    await fill(byLabel<HTMLTextAreaElement>('Görev başlığı'), 'Bölüm kurulu toplantı tutanağı')
    await choose('Barem', 'Tutanak')
    await press('Onaya gönder')

    expect(alerts()).toEqual(['Bu dönem kapalı'])
    expect(queryAllByRole('dialog', { name: 'Görev bildir' })).toHaveLength(1)
  })

  it('only active categories are offered', async () => {
    mockApi(routes(own))
    await renderScreen(<TasksScreen />, { role: 'user', path: '/tasks' })
    await press('Görev bildir')

    await pointerPress(picker('Barem'))
    await flush()
    expect(optionNames()).toEqual(['Barem dışı, puanı yaz', 'Puanı temsilci belirlesin', 'Gözetmenlik, mesai dışı', 'Tutanak'])
  })
})
