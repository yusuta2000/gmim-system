import { act, useState } from 'react'
import { describe, expect, it } from 'vitest'
import { NewTaskButton, TaskCompose, type TaskComposeInitial } from '@/features/tasks/components/task-compose'
import { today } from '@/features/tasks/components/task-form'
import { alerts, byLabel, fill, findButton, getByRole, json, mockApi, nameOf, press, queryAllByRole, renderScreen, sent, toast } from '@/test/screen'
import { click, flush, press as pointerPress, type as typeInto } from '@/test/render'

const categories = [
  { id: 'cat-tutanak', name: 'Tutanak', points: 2, isActive: true },
  { id: 'cat-eski', name: 'Eski barem', points: 1, isActive: false },
]
// The people list comes by name; the Puan Tablosu order is not the same.
const assistants = [
  { id: 'u-ayse', name: 'Ayşe Yıldırım', isActive: true, role: 'user' },
  { id: 'u-burak', name: 'Burak Demir', isActive: true, role: 'user' },
  { id: 'u-cem', name: 'Cem Kaya', isActive: true, role: 'admin' },
]
const person = (id: string, name: string, rank: number, totalPoints: number) => ({ id, name, rank, totalPoints, isActive: true, role: 'user', isCurrentUser: false })
const points = {
  department: 'GMIM', canViewDetails: true, rankedCount: 3,
  people: [person('u-cem', 'Cem Kaya', 1, 4), person('u-ayse', 'Ayşe Yıldırım', 2, 8), person('u-burak', 'Burak Demir', 3, 12)],
}
const routes = { 'GET /api/categories': categories, 'GET /api/people': assistants, 'GET /api/points': points, 'POST /api/tasks': { ok: true } }
const dialog = (name: string) => queryAllByRole('dialog', { name })
const label = (text: string) => { try { return byLabel(text) } catch { return null } }

// The pickers (ui-sdk Select) are opened and chosen from like a person would, through role and name. The role helper
// also returns hidden nodes, so every lookup is filtered by visibility.
const visible = (el: Element) => !el.closest('[hidden], [inert], [aria-hidden="true"]')
const picker = (name: string) => queryAllByRole('combobox', { name }).filter(visible)[0]
const openList = () => { const [list] = queryAllByRole('listbox').filter(visible); if (!list) throw new Error('No open list'); return list }
const options = () => queryAllByRole('option', { within: openList() }).filter(visible)
const optionNames = () => options().map(nameOf)
const optionNamed = (name: string) => options().find((option) => nameOf(option) === name)!
const describedBy = (el: Element) => (el.getAttribute('aria-describedby') ?? '').split(/\s+/).map((id) => document.getElementById(id)?.textContent ?? '').join(' ').trim()
async function choose(pickerName: string, option: string) {
  await pointerPress(picker(pickerName))
  await flush()
  await pointerPress(optionNamed(option))
  await flush()
}
// Focus moves to the points box a frame after the list closes.
const nextFrame = () => act(async () => { await new Promise((resolve) => requestAnimationFrame(resolve)) })
const title = () => byLabel<HTMLTextAreaElement>('Görev başlığı')

describe('new task window', () => {
  it('the pencil opens it, named for the department and the action', async () => {
    mockApi(routes)
    await renderScreen(<NewTaskButton />, { role: 'admin' })
    expect(dialog('Yeni görev')).toHaveLength(0)

    await press('Yeni görev')

    expect(dialog('Yeni görev')).toHaveLength(1)
    expect(document.querySelector('[data-part="compose-department"]')?.textContent).toBe('GMİM')
    expect(findButton('Görev oluştur')).toBeDefined()
  })

  // The pencil sits on every screen (sidebar head): the window's lists load when it opens, not with every page.
  it('the pencil loads the categories, people and ranking only when the window opens', async () => {
    mockApi(routes)
    await renderScreen(<NewTaskButton />, { role: 'admin' })
    await flush()
    expect(sent('GET', '/api/categories')).toHaveLength(0)
    expect(sent('GET', '/api/people')).toHaveLength(0)
    expect(sent('GET', '/api/points')).toHaveLength(0)

    await press('Yeni görev')

    expect(sent('GET', '/api/categories').length).toBeGreaterThan(0)
    expect(sent('GET', '/api/points').map((call) => call.query.get('department'))).toEqual(['GMIM'])
  })

  it('shows the two open assignment choices for a manager and hides the old kind picker (Q3)', async () => {
    mockApi(routes)
    await renderScreen(<TaskCompose open onOpenChange={() => {}} />, { role: 'admin' })
    expect(picker('İşlem türü')).toBeUndefined()
    expect(getByRole('radio', { name: 'Kişinin yanıtını bekle' })).toBeDefined()
    expect((getByRole('radio', { name: 'Kişi kabul etti, puanı ekle' }) as HTMLInputElement).checked).toBe(true)
    expect(findButton('Görev oluştur')).toBeDefined()
  })

  it('switches to Onaya gönder and hides the direct-accept choice when a manager picks themselves', async () => {
    const withSelf = [...assistants, { id: 'admin-1', name: 'Zeynep Arslan', isActive: true, role: 'admin' }]
    mockApi({ ...routes, 'GET /api/people': withSelf })
    await renderScreen(<TaskCompose open onOpenChange={() => {}} />, { role: 'admin' })
    await fill(title(), 'Kendi tutanak görevim')
    await choose('Araştırma görevlisi', 'Zeynep Arslan')

    expect(queryAllByRole('radio')).toHaveLength(0)
    expect(findButton('Onaya gönder')).toBeDefined()
    expect(findButton('Görev oluştur')).toBeUndefined()

    await choose('Barem', 'Puanı temsilci belirlesin')
    await press('Onaya gönder')
    expect(sent('POST', '/api/tasks')[0].body).toMatchObject({ assistantId: 'admin-1', kind: 'report', points: 0, categoryId: null })
  })

  it('a manager picks the person and the barem; an Ar.Gör reports for themselves', async () => {
    mockApi(routes)
    const manager = await renderScreen(<TaskCompose open onOpenChange={() => {}} />, { role: 'baskan' })
    expect(picker('Araştırma görevlisi')).toBeDefined()
    expect(picker('Barem')).toBeDefined()
    expect(picker('İşlem türü')).toBeUndefined()
    expect(queryAllByRole('radio')).toHaveLength(2)
    await manager.unmount()
    const rankingAsks = sent('GET', '/api/points').length

    mockApi(routes)
    await renderScreen(<TaskCompose open onOpenChange={() => {}} />, { role: 'user' })
    expect(dialog('Görev bildir')).toHaveLength(1)
    expect(picker('Araştırma görevlisi')).toBeUndefined()
    expect(picker('İşlem türü')).toBeUndefined()
    expect(queryAllByRole('radio')).toHaveLength(0)
    expect(picker('Barem')).toBeDefined()
    expect(findButton('Onaya gönder')).toBeDefined()
    expect(findButton('Görev oluştur')).toBeUndefined()
    // An Ar.Gör has no person to pick, so the ranking is not asked for.
    expect(sent('GET', '/api/points')).toHaveLength(rankingAsks)
  })

  it('the person list follows the Puan Tablosu order, shows rank and points, and can be searched', async () => {
    mockApi(routes)
    await renderScreen(<TaskCompose open onOpenChange={() => {}} />, { role: 'admin' })
    expect(picker('Araştırma görevlisi').textContent).toContain('Kişi')

    await pointerPress(picker('Araştırma görevlisi'))
    await flush()

    expect(optionNames()).toEqual(['Cem Kaya', 'Ayşe Yıldırım', 'Burak Demir'])
    expect(describedBy(optionNamed('Cem Kaya'))).toBe('1. sırada, 4 puan')
    // Nobody is picked for the manager.
    expect(options().filter((option) => option.getAttribute('aria-selected') === 'true')).toHaveLength(0)

    const search = picker('Kişi ara') as HTMLInputElement
    await typeInto(search, 'eşleşmeyen')
    expect(optionNames()).toEqual([])
    expect(document.body.textContent).toContain('Kimse bulunamadı')
    await typeInto(search, 'bur')
    expect(optionNames()).toEqual(['Burak Demir'])
    await act(async () => {
      search.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }))
      search.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }))
    })
    await flush()
    expect(picker('Araştırma görevlisi').textContent).toContain('Burak Demir')

    await pointerPress(picker('Araştırma görevlisi'))
    await flush()
    const selected = optionNamed('Burak Demir')
    expect(selected.getAttribute('aria-selected')).toBe('true')
    const check = selected.querySelector('[data-slot="select-item-indicator"]')
    expect(check?.querySelector('svg')).toBeTruthy()
  })

  it.each(['Kişi ara', 'Araştırma görevlisi'])('Escape from %s closes only the person list and restores focus', async (from) => {
    mockApi(routes)
    await renderScreen(<NewTaskButton />, { role: 'admin' })
    await press('Yeni görev')
    const trigger = picker('Araştırma görevlisi')
    await pointerPress(trigger)
    await flush()
    expect(options()).toHaveLength(3)

    const escapeFrom = async (target: HTMLElement) => {
      await act(async () => {
        target.focus()
        target.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
      })
      await flush()
    }
    await escapeFrom(picker(from))

    expect(queryAllByRole('listbox').filter(visible)).toHaveLength(0)
    expect(dialog('Yeni görev').filter(visible)).toHaveLength(1)
    expect(document.activeElement).toBe(trigger)

    await escapeFrom(trigger)
    expect(dialog('Yeni görev').filter(visible)).toHaveLength(0)
  })

  // Until the ranking arrives the list would show in the wrong order and then jump, so the button waits for it.
  it('the person button waits for the ranking; without a ranking the list still works', async () => {
    mockApi({ ...routes, 'GET /api/points': () => new Promise(() => {}) })
    const waiting = await renderScreen(<TaskCompose open onOpenChange={() => {}} />, { role: 'admin' })
    expect(picker('Araştırma görevlisi').hasAttribute('data-disabled')).toBe(true)
    await waiting.unmount()

    mockApi({ ...routes, 'GET /api/points': json({ error: 'SERVER_ERROR', message: 'Puanlar alınamadı' }, 500) })
    await renderScreen(<TaskCompose open onOpenChange={() => {}} />, { role: 'admin' })
    expect(picker('Araştırma görevlisi').hasAttribute('data-disabled')).toBe(false)
    await pointerPress(picker('Araştırma görevlisi'))
    await flush()
    expect(optionNames()).toEqual(['Ayşe Yıldırım', 'Burak Demir', 'Cem Kaya'])
    expect(describedBy(optionNamed('Cem Kaya'))).toBe('')
  })

  it('the barem list starts with "Barem dışı"; "Puanı temsilci belirlesin" only when reporting for self', async () => {
    const withSelf = [...assistants, { id: 'admin-1', name: 'Zeynep Arslan', isActive: true, role: 'admin' }]
    mockApi({ ...routes, 'GET /api/people': withSelf })
    await renderScreen(<TaskCompose open onOpenChange={() => {}} />, { role: 'admin' })
    await pointerPress(picker('Barem'))
    await flush()
    expect(optionNames()).toEqual(['Barem dışı, puanı yaz', 'Tutanak'])
    expect(describedBy(optionNamed('Tutanak'))).toBe('2 puan')
    await pointerPress(optionNamed('Tutanak'))
    await flush()

    await choose('Araştırma görevlisi', 'Zeynep Arslan')
    await pointerPress(picker('Barem'))
    await flush()
    expect(optionNames()).toEqual(['Barem dışı, puanı yaz', 'Puanı temsilci belirlesin', 'Tutanak'])
  })

  it('sends kind=accepted by default and kind=assign when waiting for the person', async () => {
    mockApi(routes)
    const first = await renderScreen(<TaskCompose open onOpenChange={() => {}} />, { role: 'admin' })
    await fill(title(), 'Bölüm kurulu toplantı tutanağı')
    await choose('Araştırma görevlisi', 'Ayşe Yıldırım')
    await choose('Barem', 'Tutanak')
    await fill(byLabel('Tarih'), '2026-12-01')
    await fill(byLabel('Çalışma süresi (isteğe bağlı)'), '3 saat')
    await fill(byLabel<HTMLTextAreaElement>('Not (isteğe bağlı)'), 'Ek not')
    await press('Görev oluştur')

    expect(sent('POST', '/api/tasks').map((call) => call.body)).toEqual([{
      description: 'Bölüm kurulu toplantı tutanağı', date: '2026-12-01', assistantId: 'u-ayse', categoryId: 'cat-tutanak', points: 2,
      hoursWorked: '3 saat', notes: 'Ek not', kind: 'accepted',
    }])
    await first.unmount()

    mockApi(routes)
    await renderScreen(<TaskCompose open onOpenChange={() => {}} />, { role: 'admin' })
    await fill(title(), 'Bekleyen görev')
    await choose('Araştırma görevlisi', 'Ayşe Yıldırım')
    await choose('Barem', 'Tutanak')
    await fill(byLabel('Tarih'), '2026-12-01')
    await click(getByRole('radio', { name: 'Kişinin yanıtını bekle' }))
    await press('Görev oluştur')

    expect(sent('POST', '/api/tasks')[1].body).toMatchObject({
      description: 'Bekleyen görev', assistantId: 'u-ayse', categoryId: 'cat-tutanak', points: 2, kind: 'assign',
    })
  })

  it('a chosen barem shows its points on the button and sends them', async () => {
    mockApi(routes)
    await renderScreen(<TaskCompose open onOpenChange={() => {}} />, { role: 'user' })
    expect(picker('Barem').textContent).toBe('Barem')
    await fill(title(), 'Laboratuvar çizelgesi')
    await choose('Barem', 'Tutanak')

    expect(picker('Barem').textContent).toBe('Tutanak, 2 puan')
    expect(label('Puan')).toBeNull()
    await press('Onaya gönder')
    expect(sent('POST', '/api/tasks')[0].body).toMatchObject({ categoryId: 'cat-tutanak', points: 2, kind: 'report' })
  })

  it('with no barem nothing is sent, and the barem says why', async () => {
    mockApi(routes)
    await renderScreen(<TaskCompose open onOpenChange={() => {}} />, { role: 'user' })
    await fill(title(), 'Laboratuvar çizelgesi')
    await press('Onaya gönder')

    const barem = picker('Barem')
    expect(sent('POST', '/api/tasks')).toHaveLength(0)
    expect(alerts()).toEqual(['Barem seçin ya da barem dışı puanı yazın.'])
    expect(barem.getAttribute('aria-invalid')).toBe('true')
    expect(describedBy(barem)).toBe('Barem seçin ya da barem dışı puanı yazın.')
    expect(document.activeElement).toBe(barem)
  })

  it('the first field with an error takes focus: title, then person, then barem', async () => {
    mockApi(routes)
    await renderScreen(<TaskCompose open onOpenChange={() => {}} />, { role: 'admin' })
    await press('Görev oluştur')
    expect(alerts()).toEqual(['Görev başlığı en az 3 harf olmalı.', 'Bir kişi seçin.', 'Barem seçin ya da barem dışı puanı yazın.'])
    expect(document.activeElement).toBe(title())

    await fill(title(), 'Bölüm kurulu toplantı tutanağı')
    await press('Görev oluştur')
    expect(document.activeElement).toBe(picker('Araştırma görevlisi'))

    await choose('Araştırma görevlisi', 'Ayşe Yıldırım')
    await press('Görev oluştur')
    expect(document.activeElement).toBe(picker('Barem'))
    expect(sent('POST', '/api/tasks')).toHaveLength(0)
  })

  it('"Barem dışı" asks for the points: focused, required, and 0 is a real answer', async () => {
    mockApi(routes)
    await renderScreen(<TaskCompose open onOpenChange={() => {}} />, { role: 'user' })
    expect(label('Puan')).toBeNull()
    await fill(title(), 'Laboratuvar çizelgesi')
    await choose('Barem', 'Barem dışı, puanı yaz')
    await nextFrame()

    const own = byLabel('Puan')
    expect(document.activeElement).toBe(own)
    // The button names the choice short.
    expect(picker('Barem').textContent).toBe('Barem dışı')
    // Choosing it again also takes you to the box.
    title().focus()
    await choose('Barem', 'Barem dışı, puanı yaz')
    await nextFrame()
    expect(document.activeElement).toBe(own)
    await press('Onaya gönder')
    expect(alerts()).toEqual(['Puanı yazın.'])
    expect(own.getAttribute('aria-invalid')).toBe('true')
    expect(describedBy(own)).toBe('Puanı yazın.')
    expect(document.activeElement).toBe(own)
    expect(sent('POST', '/api/tasks')).toHaveLength(0)

    await fill(own, '0')
    await press('Onaya gönder')
    expect(sent('POST', '/api/tasks')[0].body).toMatchObject({ categoryId: null, points: 0, kind: 'report' })
  })

  it('"Puanı temsilci belirlesin" sends the request the reviewer choice always sent', async () => {
    mockApi(routes)
    await renderScreen(<TaskCompose open onOpenChange={() => {}} />, { role: 'user' })
    await fill(title(), 'Laboratuvar çizelgesi')
    await choose('Barem', 'Puanı temsilci belirlesin')
    await press('Onaya gönder')

    expect(sent('POST', '/api/tasks')[0].body).toMatchObject({ categoryId: null, points: 0, kind: 'report' })
  })

  it('closes after a create, or stays open and empty with "Bir tane daha"', async () => {
    let open = true
    mockApi(routes)
    await renderScreen(<TaskCompose open onOpenChange={(next) => { open = next }} />, { role: 'user' })
    await click(getByRole('switch', { name: 'Bir tane daha' }))
    await fill(title(), 'Laboratuvar çizelgesi')
    await choose('Barem', 'Tutanak')
    await press('Onaya gönder')
    await flush()

    expect(sent('POST', '/api/tasks')).toHaveLength(1)
    expect(open).toBe(true)
    expect(title().value).toBe('')
    expect(picker('Barem').textContent).toBe('Barem')
    expect(document.activeElement).toBe(title())
    expect(toast.custom).toHaveBeenCalledTimes(1)

    await click(getByRole('switch', { name: 'Bir tane daha' }))
    await fill(title(), 'İkinci kayıt')
    await choose('Barem', 'Tutanak')
    await press('Onaya gönder')
    await flush()
    expect(open).toBe(false)
  })

  it('"Bir tane daha" switch: rail and thumb are fully round (ADR-0035)', async () => {
    mockApi(routes)
    await renderScreen(<TaskCompose open onOpenChange={() => {}} />, { role: 'user' })
    const rail = getByRole('switch', { name: 'Bir tane daha' })
    const thumb = rail.firstElementChild as HTMLElement

    expect(rail.className.split(/\s+/)).toContain('rounded-full')
    expect(thumb.className.split(/\s+/)).toContain('rounded-full')
  })

  it('a field error is announced, linked to its field and focused', async () => {
    mockApi(routes)
    await renderScreen(<TaskCompose open onOpenChange={() => {}} />, { role: 'admin' })
    await fill(title(), 'Bölüm kurulu toplantı tutanağı')
    await choose('Barem', 'Tutanak')
    await press('Görev oluştur')

    const assignee = picker('Araştırma görevlisi')
    expect(alerts()).toEqual(['Bir kişi seçin.'])
    expect(assignee.getAttribute('aria-invalid')).toBe('true')
    expect(describedBy(assignee)).toBe('Bir kişi seçin.')
    expect(document.activeElement).toBe(assignee)
    expect(sent('POST', '/api/tasks')).toHaveLength(0)
  })

  it('a server error keeps the window open and says what went wrong', async () => {
    mockApi({ ...routes, 'POST /api/tasks': json({ error: 'VALIDATION_ERROR', message: 'Bu dönem kapalı' }, 400) })
    await renderScreen(<TaskCompose open onOpenChange={() => {}} />, { role: 'user' })
    await fill(title(), 'Bölüm kurulu toplantı tutanağı')
    await choose('Barem', 'Tutanak')
    await press('Onaya gönder')

    expect(alerts()).toEqual(['Bu dönem kapalı'])
    expect(dialog('Görev bildir')).toHaveLength(1)
  })

  it('prefills person and date for a manager when initial values are given', async () => {
    mockApi(routes)
    await renderScreen(
      <TaskCompose open onOpenChange={() => {}} initial={{ assigneeId: 'u-ayse', date: '2026-12-19' }} />,
      { role: 'admin' },
    )

    expect(picker('Araştırma görevlisi').textContent).toContain('Ayşe Yıldırım')
    expect((byLabel('Tarih') as HTMLInputElement).value).toBe('2026-12-19')

    await fill(title(), 'Hücreden görev')
    await choose('Barem', 'Tutanak')
    await press('Görev oluştur')

    expect(sent('POST', '/api/tasks')[0].body).toMatchObject({
      description: 'Hücreden görev',
      assistantId: 'u-ayse',
      date: '2026-12-19',
      categoryId: 'cat-tutanak',
      kind: 'accepted',
    })
  })

  it('prefills only date for an Ar.Gör reporting a task', async () => {
    mockApi(routes)
    await renderScreen(
      <TaskCompose open onOpenChange={() => {}} initial={{ assigneeId: 'u-ayse', date: '2026-12-19' }} />,
      { role: 'user' },
    )

    expect(picker('Araştırma görevlisi')).toBeUndefined()
    expect((byLabel('Tarih') as HTMLInputElement).value).toBe('2026-12-19')

    await fill(title(), 'Ar.Gör gün bildirimi')
    await choose('Barem', 'Tutanak')
    await press('Onaya gönder')

    expect(sent('POST', '/api/tasks')[0].body).toMatchObject({
      description: 'Ar.Gör gün bildirimi',
      date: '2026-12-19',
      kind: 'report',
    })
  })

  it('updates prefilled person and date on reopen and clears them when reopened without initial values', async () => {
    mockApi(routes)
    function Harness() {
      const [open, setOpen] = useState(false)
      const [initial, setInitial] = useState<TaskComposeInitial | undefined>(undefined)
      return (
        <>
          <button type="button" onClick={() => { setInitial({ assigneeId: 'u-ayse', date: '2026-12-19' }); setOpen(true) }}>Ayşe aç</button>
          <button type="button" onClick={() => { setInitial({ assigneeId: 'u-burak', date: '2026-12-20' }); setOpen(true) }}>Burak aç</button>
          <button type="button" onClick={() => { setInitial(undefined); setOpen(true) }}>Boş aç</button>
          <button type="button" onClick={() => setOpen(false)}>Dışarıdan kapat</button>
          <TaskCompose open={open} onOpenChange={setOpen} initial={initial} />
        </>
      )
    }

    await renderScreen(<Harness />, { role: 'admin' })

    await press('Ayşe aç')
    expect(picker('Araştırma görevlisi').textContent).toContain('Ayşe Yıldırım')
    expect((byLabel('Tarih') as HTMLInputElement).value).toBe('2026-12-19')

    await press('Dışarıdan kapat')
    await press('Burak aç')
    expect(picker('Araştırma görevlisi').textContent).toContain('Burak Demir')
    expect((byLabel('Tarih') as HTMLInputElement).value).toBe('2026-12-20')

    await press('Kapat')
    await press('Boş aç')
    expect(picker('Araştırma görevlisi').textContent).toContain('Kişi')
    expect((byLabel('Tarih') as HTMLInputElement).value).toBe(today())
  })
})
