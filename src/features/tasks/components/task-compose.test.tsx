import { describe, expect, it } from 'vitest'
import { NewTaskButton, TaskCompose } from '@/features/tasks/components/task-compose'
import { alerts, byLabel, fill, findButton, getByRole, json, mockApi, press, queryAllByRole, renderScreen, sent, toast } from '@/test/screen'
import { click, flush } from '@/test/render'

const categories = [
  { id: 'cat-tutanak', name: 'Tutanak', points: 2, isActive: true },
  { id: 'cat-eski', name: 'Eski barem', points: 1, isActive: false },
]
const assistants = [{ id: 'u-ayse', name: 'Ayşe Yıldırım', isActive: true, role: 'user' }]
const routes = { 'GET /api/categories': categories, 'GET /api/people': assistants, 'POST /api/tasks': { ok: true } }
const dialog = (name: string) => queryAllByRole('dialog', { name })
const label = (text: string) => { try { return byLabel(text) } catch { return null } }

describe('new task window', () => {
  it('the pencil opens it, named for the department and the action', async () => {
    mockApi(routes)
    await renderScreen(<NewTaskButton />, { role: 'admin' })
    expect(dialog('Yeni görev')).toHaveLength(0)

    await press('Yeni görev')

    expect(dialog('Yeni görev')).toHaveLength(1)
    expect(document.querySelector('[data-part="compose-department"]')?.textContent).toBe('GMİM')
    expect(findButton('Oluştur')).toBeDefined()
  })

  // The pencil sits on every screen (sidebar head): the window's lists load when it opens, not with every page.
  it('the pencil loads the categories and people only when the window opens', async () => {
    mockApi(routes)
    await renderScreen(<NewTaskButton />, { role: 'admin' })
    await flush()
    expect(sent('GET', '/api/categories')).toHaveLength(0)
    expect(sent('GET', '/api/people')).toHaveLength(0)

    await press('Yeni görev')

    expect(sent('GET', '/api/categories').length).toBeGreaterThan(0)
  })

  it('says what each kind of entry does', async () => {
    mockApi(routes)
    await renderScreen(<TaskCompose open onOpenChange={() => {}} />, { role: 'admin' })
    expect(document.body.textContent).toContain('Yapılacak iş; kişi kabul edince puan eklenir.')
  })

  it('a manager picks the person and the points; an Ar.Gör reports for themselves', async () => {
    mockApi(routes)
    const manager = await renderScreen(<TaskCompose open onOpenChange={() => {}} />, { role: 'baskan' })
    expect(label('Araştırma görevlisi')).not.toBeNull()
    expect(label('Puan')).not.toBeNull()
    expect(label('İşlem türü')).not.toBeNull()
    await manager.unmount()

    mockApi(routes)
    await renderScreen(<TaskCompose open onOpenChange={() => {}} />, { role: 'user' })
    expect(dialog('Görev bildir')).toHaveLength(1)
    expect(label('Araştırma görevlisi')).toBeNull()
    expect(label('İşlem türü')).toBeNull()
    expect(findButton('Onaya gönder')).toBeDefined()
    expect(findButton('Oluştur')).toBeUndefined()
  })

  it('sends the same request as the old form', async () => {
    mockApi(routes)
    await renderScreen(<TaskCompose open onOpenChange={() => {}} />, { role: 'admin' })
    await fill(byLabel<HTMLTextAreaElement>('Görev açıklaması'), 'Bölüm kurulu toplantı tutanağı')
    await fill(byLabel<HTMLSelectElement>('Araştırma görevlisi'), 'u-ayse')
    await fill(byLabel<HTMLSelectElement>('Puan kategorisi'), 'cat-tutanak')
    await fill(byLabel('Tarih'), '2026-12-01')
    await fill(byLabel('Çalışma süresi (isteğe bağlı)'), '3 saat')
    await fill(byLabel<HTMLTextAreaElement>('Not (isteğe bağlı)'), 'Ek not')
    await press('Oluştur')

    expect(sent('POST', '/api/tasks').map((call) => call.body)).toEqual([{
      description: 'Bölüm kurulu toplantı tutanağı', date: '2026-12-01', assistantId: 'u-ayse', categoryId: 'cat-tutanak', points: 2,
      hoursWorked: '3 saat', notes: 'Ek not', kind: 'assign',
    }])
  })

  it('closes after a create, or stays open and empty with "Bir tane daha"', async () => {
    let open = true
    mockApi(routes)
    await renderScreen(<TaskCompose open onOpenChange={(next) => { open = next }} />, { role: 'user' })
    await click(getByRole('switch', { name: 'Bir tane daha' }))
    await fill(byLabel<HTMLTextAreaElement>('Görev açıklaması'), 'Laboratuvar çizelgesi')
    await fill(byLabel<HTMLSelectElement>('Puan kategorisi'), 'cat-tutanak')
    await press('Onaya gönder')
    await flush()

    expect(sent('POST', '/api/tasks')).toHaveLength(1)
    expect(open).toBe(true)
    expect(byLabel<HTMLTextAreaElement>('Görev açıklaması').value).toBe('')
    expect(byLabel<HTMLSelectElement>('Puan kategorisi').value).toBe('')
    expect(document.activeElement).toBe(byLabel('Görev açıklaması'))
    expect(toast.custom).toHaveBeenCalledTimes(1)

    await click(getByRole('switch', { name: 'Bir tane daha' }))
    await fill(byLabel<HTMLTextAreaElement>('Görev açıklaması'), 'İkinci kayıt')
    await press('Onaya gönder')
    await flush()
    expect(open).toBe(false)
  })

  it('a field error is announced, linked to its field and focused', async () => {
    mockApi(routes)
    await renderScreen(<TaskCompose open onOpenChange={() => {}} />, { role: 'admin' })
    await fill(byLabel<HTMLTextAreaElement>('Görev açıklaması'), 'Bölüm kurulu toplantı tutanağı')
    await press('Oluştur')

    const person = byLabel<HTMLSelectElement>('Araştırma görevlisi')
    expect(alerts()).toEqual(['Bir kişi seçin.'])
    expect(person.getAttribute('aria-invalid')).toBe('true')
    expect(document.getElementById(person.getAttribute('aria-describedby')!)?.textContent).toBe('Bir kişi seçin.')
    expect(document.activeElement).toBe(person)
    expect(sent('POST', '/api/tasks')).toHaveLength(0)
  })

  it('a server error keeps the window open and says what went wrong', async () => {
    mockApi({ ...routes, 'POST /api/tasks': json({ error: 'VALIDATION_ERROR', message: 'Bu dönem kapalı' }, 400) })
    await renderScreen(<TaskCompose open onOpenChange={() => {}} />, { role: 'user' })
    await fill(byLabel<HTMLTextAreaElement>('Görev açıklaması'), 'Bölüm kurulu toplantı tutanağı')
    await press('Onaya gönder')

    expect(alerts()).toEqual(['Bu dönem kapalı'])
    expect(dialog('Görev bildir')).toHaveLength(1)
  })
})
