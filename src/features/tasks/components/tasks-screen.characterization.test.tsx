import { act } from 'react'
import { describe, expect, it } from 'vitest'
import { TasksScreen } from '@/features/tasks/components/tasks-screen'
import { GEM_TASK, MINUTES_TASK, OTHER_TASK, REJECTED_TASK, taskPage } from '@/test/fixtures'
import { PAGE } from '@/test/copy'
import { alerts, buttons, byLabel, fill, findButton, getByRole, headings, json, labelOf, mockApi, nav, pageText, press, queryAllByRole, renderScreen, sent, status } from '@/test/screen'
import { click, flush, submit } from '@/test/render'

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
const own = taskPage([GEM_TASK, MINUTES_TASK])
const everyone = taskPage([GEM_TASK, OTHER_TASK, REJECTED_TASK])
const routes = (list: unknown) => ({ 'GET /api/tasks': list, 'GET /api/categories': categories, 'GET /api/people': assistants })
const rows = () => queryAllByRole('listitem', { within: getByRole('region', { name: 'Görev kayıtları' }) })

describe('tasks list for an Ar.Gör', () => {
  it('user sees their own tasks with status, points and number', async () => {
    mockApi(routes(own))
    await renderScreen(<TasksScreen />, { role: 'user', path: '/tasks' })

    expect(headings()).toContain(PAGE.tasks)
    expect(rows()).toHaveLength(2)
    expect(pageText()).toContain('GEM 312E Gemi Makineleri II final sınavı gözetmenliği')
    expect(pageText()).toContain('Yanıt bekliyor')
    expect(pageText()).toContain('Onaylandı')
    expect(pageText()).toContain('#41')
    expect(pageText()).toContain('2 kayıt')
  })

  it('user can report a task but cannot create for others, delete, or filter by person', async () => {
    mockApi(routes(own))
    await renderScreen(<TasksScreen />, { role: 'user', path: '/tasks' })

    expect(findButton('Görev bildir')).toBeDefined()
    expect(findButton('Görev oluştur')).toBeUndefined()
    expect(buttons().filter((b) => /görevini sil$/.test(labelOf(b)))).toHaveLength(0)
    expect(() => byLabel('Kişiye göre filtrele')).toThrow()
    expect(sent('GET', '/api/people')).toHaveLength(0)
  })

  it('user can answer only the task that waits for them', async () => {
    mockApi(routes(own))
    await renderScreen(<TasksScreen />, { role: 'user', path: '/tasks' })

    expect(buttons().filter((b) => labelOf(b) === 'Kabul')).toHaveLength(1)
    expect(buttons().filter((b) => labelOf(b) === 'Reddet')).toHaveLength(1)
  })

  it('ignores a person filter typed into the address', async () => {
    mockApi(routes(own))
    await renderScreen(<TasksScreen />, { role: 'user', path: '/tasks', search: 'assistantId=u-ayse' })

    expect(sent('GET', '/api/tasks')[0].query.has('assistantId')).toBe(false)
  })
})

describe('tasks list for a manager', () => {
  it.each(['admin', 'baskan', 'dekan'] as const)('%s sees every person, can create, filter by person and delete', async (role) => {
    mockApi(routes(everyone))
    await renderScreen(<TasksScreen />, { role, path: '/tasks' })

    expect(findButton('Görev oluştur')).toBeDefined()
    expect(findButton('Görev bildir')).toBeUndefined()
    expect(pageText()).toContain('Ayşe Yıldırım')
    expect(buttons().filter((b) => /görevini sil$/.test(labelOf(b)))).toHaveLength(3)
    const person = byLabel<HTMLSelectElement>('Kişiye göre filtrele')
    // Only active Ar.Gör and Temsilci accounts are offered.
    expect([...person.options].map((o) => o.textContent)).toEqual(['Tüm kişiler', 'Ayşe Yıldırım'])
    // The picker needs names only: it asks for the short list, not every person's tasks and duties (K18).
    expect(sent('GET', '/api/people').map((call) => call.query.get('mode'))).toEqual(['options'])
    expect(sent('GET', '/api/assistants')).toHaveLength(0)
  })

  it('manager sees the reason a task was rejected', async () => {
    mockApi(routes(everyone))
    await renderScreen(<TasksScreen />, { role: 'admin', path: '/tasks' })

    expect(pageText()).toContain('Ret sebebi')
    expect(pageText()).toContain('Ders programımla çakışıyor')
  })

  it('manager can create a task for another person', async () => {
    mockApi({ ...routes(everyone), 'POST /api/tasks': { ok: true } })
    await renderScreen(<TasksScreen />, { role: 'admin', path: '/tasks' })
    await press('Görev oluştur')

    expect(headings()).toContain('Yeni görev oluştur')
    expect(byLabel('Araştırma görevlisi')).toBeDefined()
    await fill(byLabel('Araştırma görevlisi'), 'u-ayse')
    await fill(byLabel<HTMLTextAreaElement>('Görev açıklaması'), 'Bölüm kurulu toplantı tutanağı')
    await submit(byLabel('Görev açıklaması').closest('form')!)

    const [call] = sent('POST', '/api/tasks')
    expect(call.body).toMatchObject({ description: 'Bölüm kurulu toplantı tutanağı', assistantId: 'u-ayse', kind: 'assign' })
  })

  it('deleting asks first in a dialog, and sends nothing when declined', async () => {
    mockApi({ ...routes(everyone), 'DELETE /api/delete-task': { ok: true } })
    await renderScreen(<TasksScreen />, { role: 'admin', path: '/tasks' })
    await press(`${GEM_TASK.description} görevini sil`)

    const dialog = getByRole('alertdialog', { name: 'Bu görev kaydı silinsin mi?' })
    expect(dialog.textContent).toContain('Onaylanmış puan varsa geri alınır.')
    await press('Vazgeç')
    expect(queryAllByRole('alertdialog')).toHaveLength(0)
    expect(sent('DELETE', '/api/delete-task')).toHaveLength(0)
  })

  it('deleting sends the task id once confirmed, once even when pressed twice', async () => {
    let answer!: (body: unknown) => void
    const afterDelete = taskPage([GEM_TASK, REJECTED_TASK])
    mockApi({ ...routes(everyone), 'GET /api/tasks': () => (sent('DELETE', '/api/delete-task').length ? afterDelete : everyone), 'DELETE /api/delete-task': () => new Promise((resolve) => { answer = resolve }) })
    await renderScreen(<TasksScreen />, { role: 'admin', path: '/tasks' })
    await press(`${OTHER_TASK.description} görevini sil`)
    const confirm = findButton('Görevi sil')!
    // Two presses in the same tick, before React draws the busy state: still one request.
    await act(async () => { confirm.click(); confirm.click() })
    expect(sent('DELETE', '/api/delete-task')).toHaveLength(1)
    // And a later press while busy is refused too.
    await flush()
    await click(confirm)

    // While the server has not answered, the dialog says so and takes no second press.
    expect(findButton('Gönderiliyor')?.disabled).toBe(true)
    expect(sent('DELETE', '/api/delete-task')).toHaveLength(1)
    expect(sent('DELETE', '/api/delete-task')[0].query.get('id')).toBe('task-mudek')
    answer({ ok: true })
    await flush()
    await flush()
    expect(queryAllByRole('alertdialog')).toHaveLength(0)
    // The row (and its delete button) is gone after the refresh: focus moves to the list, not to the page body.
    expect(rows()).toHaveLength(2)
    expect(document.activeElement).toBe(getByRole('list', { within: getByRole('region', { name: 'Görev kayıtları' }) }))
  })
})

describe('task answers from the list', () => {
  it('accept sends the task and the action', async () => {
    mockApi({ ...routes(own), 'PUT /api/respond-task': { message: 'ok' } })
    await renderScreen(<TasksScreen />, { role: 'user', path: '/tasks' })
    await press('Kabul')

    expect(sent('PUT', '/api/respond-task')[0].body).toEqual({ taskId: 'task-gem', action: 'accept' })
  })

  it('reject needs a reason and sends it', async () => {
    mockApi({ ...routes(own), 'PUT /api/respond-task': { message: 'ok' } })
    await renderScreen(<TasksScreen />, { role: 'user', path: '/tasks' })
    await press('Reddet')

    expect(findButton('Hayır, görevi reddet')?.disabled).toBe(true)
    await fill(byLabel<HTMLTextAreaElement>('Ret sebebi'), 'Ders programımla çakışıyor')
    await press('Hayır, görevi reddet')
    expect(sent('PUT', '/api/respond-task')[0].body).toEqual({ taskId: 'task-gem', action: 'reject', rejectionReason: 'Ders programımla çakışıyor' })
  })

  it('cancelling the reject dialog sends nothing', async () => {
    mockApi({ ...routes(own), 'PUT /api/respond-task': { message: 'ok' } })
    await renderScreen(<TasksScreen />, { role: 'user', path: '/tasks' })
    await press('Reddet')
    await press('Vazgeç')

    expect(sent('PUT', '/api/respond-task')).toHaveLength(0)
    expect(headings()).not.toContain('Görevi reddet')
  })

  it('shows the server error next to the task when answering fails', async () => {
    mockApi({ ...routes(own), 'PUT /api/respond-task': json({ error: 'CONFLICT', message: 'Bu görev zaten yanıtlanmış' }, 409) })
    await renderScreen(<TasksScreen />, { role: 'user', path: '/tasks' })
    await press('Kabul')

    expect(alerts()).toEqual(['Bu görev zaten yanıtlanmış'])
  })
})

describe('task filters', () => {
  it('keeps filters in the URL', async () => {
    mockApi(routes(own))
    await renderScreen(<TasksScreen />, { role: 'user', path: '/tasks', search: 'status=approved' })
    await fill(byLabel<HTMLSelectElement>('Duruma göre filtrele'), 'pending')

    expect(nav.replace).toHaveBeenCalledWith('/tasks?status=pending')
  })

  it('asks the server for the filters that are in the URL', async () => {
    mockApi(routes(own))
    await renderScreen(<TasksScreen />, { role: 'admin', path: '/tasks', search: 'status=pending&search=tutanak&assistantId=u-ayse&page=2' })

    const query = sent('GET', '/api/tasks')[0].query
    expect(Object.fromEntries(query)).toEqual({ department: 'GMIM', page: '2', pageSize: '20', status: 'pending', search: 'tutanak', assistantId: 'u-ayse' })
  })

  it('searching writes the text to the URL', async () => {
    mockApi(routes(own))
    await renderScreen(<TasksScreen />, { role: 'user', path: '/tasks' })
    await fill(byLabel('Görevlerde ara'), 'tutanak')
    await submit(byLabel('Görevlerde ara').closest('form')!)

    expect(nav.replace).toHaveBeenCalledWith('/tasks?search=tutanak')
  })

  it('clearing keeps the dekan department and drops the filters', async () => {
    mockApi(routes(everyone))
    await renderScreen(<TasksScreen />, { role: 'dekan', department: 'DUIM', path: '/tasks', search: 'department=DUIM&status=pending' })
    await press('Filtreleri temizle')

    expect(nav.replace).toHaveBeenCalledWith('/tasks?department=DUIM')
  })

  it('moves between pages through the URL', async () => {
    mockApi(routes({ ...own, totalPages: 3, total: 41 }))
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

    expect(status().map((el) => el.getAttribute('aria-label'))).toContain('Görevler yükleniyor')
  })

  it('shows the empty state text, and another one when filters hide everything', async () => {
    mockApi(routes(taskPage([])))
    await renderScreen(<TasksScreen />, { path: '/tasks' })
    expect(pageText()).toContain('Henüz görev kaydı yok')
  })

  it('says filters hide everything when a filter is set', async () => {
    mockApi(routes(taskPage([])))
    await renderScreen(<TasksScreen />, { path: '/tasks', search: 'status=rejected' })
    expect(pageText()).toContain('Filtrelere uyan görev yok')
  })

  it('shows an error with a retry button', async () => {
    let attempt = 0
    mockApi({ ...routes(own), 'GET /api/tasks': () => (++attempt === 1 ? json({ error: 'SERVER' }, 500) : own) })
    await renderScreen(<TasksScreen />, { path: '/tasks' })

    expect(pageText()).toContain('Görevler yüklenemedi')
    await press('Yeniden dene')
    expect(pageText()).toContain('Bölüm kurulu toplantı tutanağı')
  })
})

describe('task form', () => {
  it('user reports a task for themselves with the category points', async () => {
    mockApi({ ...routes(own), 'POST /api/tasks': { ok: true } })
    await renderScreen(<TasksScreen />, { role: 'user', path: '/tasks' })
    await press('Görev bildir')

    expect(headings()).toContain('Yeni görev bildir')
    expect(() => byLabel('Araştırma görevlisi')).toThrow()
    await fill(byLabel<HTMLTextAreaElement>('Görev açıklaması'), 'Bölüm kurulu toplantı tutanağı')
    await fill(byLabel<HTMLSelectElement>('Puan kategorisi'), 'cat-tutanak')
    await submit(byLabel('Görev açıklaması').closest('form')!)

    expect(sent('POST', '/api/tasks')[0].body).toMatchObject({ description: 'Bölüm kurulu toplantı tutanağı', assistantId: 'user-1', categoryId: 'cat-tutanak', points: 2, kind: 'report' })
  })

  it('a too short description is refused without a request', async () => {
    mockApi({ ...routes(own), 'POST /api/tasks': { ok: true } })
    await renderScreen(<TasksScreen />, { role: 'user', path: '/tasks' })
    await press('Görev bildir')
    await fill(byLabel<HTMLTextAreaElement>('Görev açıklaması'), 'ab')
    await submit(byLabel('Görev açıklaması').closest('form')!)

    expect(alerts()).toEqual(['Görev açıklaması en az 3 karakter olmalı.'])
    expect(sent('POST', '/api/tasks')).toHaveLength(0)
  })

  it('only active categories are offered', async () => {
    mockApi(routes(own))
    await renderScreen(<TasksScreen />, { role: 'user', path: '/tasks' })
    await press('Görev bildir')

    const offered = [...byLabel<HTMLSelectElement>('Puan kategorisi').options].map((o) => o.textContent)
    expect(offered).toEqual(['Kategori yok', 'Gözetmenlik, mesai dışı (5 puan)', 'Tutanak (2 puan)'])
  })
})
