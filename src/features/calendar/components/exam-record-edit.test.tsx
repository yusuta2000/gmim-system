import { act } from 'react'
import { describe, expect, it } from 'vitest'
import { ExamRecordPage } from '@/features/calendar/components/exam-record'
import type { CalendarExam } from '@/features/calendar/types'
import { EXAM_GMI_211, EXAM_GMI_211_FOR_CAN, exam } from '@/test/fixtures'
import { buttons, byLabel, fill, findButton, getByRole, headings, json, mockApi, nameOf, pageText, press, queryAllByRole, renderScreen, sent, toast } from '@/test/screen'
import { click, flush, press as pointerPress, type as typeInto } from '@/test/render'

// Spec D (arayuz, §4): editing an exam and its supervisors in place. Server behaviour is covered by the route tests.
const VERSION = '2026-12-01T09:00:00.000Z'
const NEW_VERSION = '2026-12-01T10:00:00.000Z'
const editable = (overrides: Partial<CalendarExam> = {}) => exam({ updatedAt: VERSION, ...overrides })
const people = [
  { id: 'u-emre', name: 'Emre Aydın', role: 'user', isActive: true },
  { id: 'u-mehmet', name: 'Mehmet Kaplan', role: 'user', isActive: true },
]
const categories = [{ id: 'maslak-weekday', name: 'Maslak haftaiçi 1 sınav', points: 4, isActive: true }]
const routes = (record: CalendarExam, extra: Record<string, unknown> = {}) => ({
  [`GET /api/exams/${record.id}`]: record, 'GET /api/exams': [record], 'GET /api/weekly-schedule': [], 'GET /api/people': people, 'GET /api/categories': categories, 'GET /api/exam-supervisors': [], ...extra,
})
const open = (record: CalendarExam, role: 'user' | 'admin' | 'baskan' | 'dekan' = 'admin') =>
  renderScreen(<ExamRecordPage id={record.id} />, { role, path: `/calendar/exams/${record.id}` })
const saved = (overrides: Partial<{ notified: number; sameDay: string[]; barem: unknown }> = {}) =>
  ({ exam: { ...EXAM_GMI_211, updatedAt: NEW_VERSION }, notified: 3, sameDay: [], barem: null, ...overrides })
const BAREM = {
  impactToken: 'initial-offer',
  toId: 'maslak-weekday', toName: 'Maslak haftaiçi 1 sınav', toPoints: 4,
  tasks: [
    { taskId: 't-1', assistantId: 'u-emre', assistantName: 'Emre Aydın', status: 'approved', fromCategoryName: 'Tuzla haftaiçi 1 sınav', fromPoints: 1 },
    { taskId: 't-2', assistantId: 'u-can', assistantName: 'Can Öztürk', status: 'assigned', fromCategoryName: 'Tuzla haftaiçi 1 sınav', fromPoints: 1 },
    { taskId: 't-3', assistantId: 'u-burak', assistantName: 'Burak Demir', status: 'approved', fromCategoryName: 'Tuzla haftaiçi 1 sınav', fromPoints: 1 },
  ],
}

async function openMenu(name: string) {
  const trigger = findButton(`${name} için işlemler`)!
  trigger.focus()
  await act(async () => { trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })) })
  await flush()
}
async function choose(label: string) {
  await click(queryAllByRole('menuitem', { within: getByRole('menu') }).find((item) => item.textContent === label)!)
  await flush()
  await flush()
}
// The "Yeni gözetmen" picker (ui-sdk Select) inside the dialog. The role helper also returns hidden nodes: filter by visibility.
const visible = (el: Element) => !el.closest('[hidden], [inert], [aria-hidden="true"]')
const pickerNamed = (name: string) => queryAllByRole('combobox', { name }).filter(visible)[0]
const openLists = () => queryAllByRole('listbox').filter(visible)
// The one list on screen; none is a failure here, not a search of the whole page.
const openList = () => { const [list] = openLists(); if (!list) throw new Error('No open list'); return list }
const optionNamed = (name: string) => queryAllByRole('option', { name, within: openList() })[0]
const optionNames = () => queryAllByRole('option', { within: openList() }).filter(visible).map(nameOf)
const reasonOf = (option: Element) => document.getElementById(option.getAttribute('aria-describedby') ?? '')?.textContent
const dialogOpen = () => !!document.querySelector('[data-part="decision-dialog"]')
async function openPicker(name: string) { await pointerPress(pickerNamed(name)); await flush() }
async function choosePerson(picker: string, person: string) {
  await openPicker(picker)
  await pointerPress(optionNamed(person))
  await flush()
}
async function escape() {
  await act(async () => { document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })) })
  await flush()
  await flush()
}
const edit = async (record = editable(), extra: Record<string, unknown> = {}) => {
  mockApi(routes(record, extra))
  await open(record)
  await press('Sınavı düzenle')
}
const dialogButton = (label: string) => queryAllByRole('button', { name: label, within: document.querySelector('[data-part="decision-dialog"]') })[0]
const submit = async (label = 'Değişiklikleri kaydet') => { await click(dialogButton(label)); await flush(); await flush() }

describe('manager tools on the exam record', () => {
  // ADR-0017: hit areas never overlap. Each row is at least as tall as its button (44/44 with touch, 32 around 28 with a
  // mouse), and the button takes no negative margin that would reach into the next row.
  it('keeps each supervisor menu button inside its own row', async () => {
    const record = editable()
    mockApi(routes(record))
    await open(record)
    const menu = findButton('Emre Aydın için işlemler')!
    const classes = [...menu.classList]
    expect(classes).toEqual(expect.arrayContaining(['size-11', 'lg:not-any-pointer-coarse:size-7']))
    expect(classes.filter((name) => /(^|:)-m[ytb]?-/.test(name))).toEqual([])
    const row = menu.closest('[data-slot="supervisor-row"]')!
    expect([...row.classList]).toEqual(expect.arrayContaining(['min-h-11', 'lg:not-any-pointer-coarse:min-h-8']))
  })

  it('an Ar.Gör sees no edit button and no supervisor menu', async () => {
    mockApi(routes(EXAM_GMI_211_FOR_CAN))
    await open(EXAM_GMI_211_FOR_CAN, 'user')

    expect(findButton('Sınavı düzenle')).toBeUndefined()
    expect(findButton('Sınav işlemleri')).toBeUndefined()
    expect(buttons().filter((b) => /için işlemler/.test(b.getAttribute('aria-label') ?? ''))).toHaveLength(0)
  })

  it.each(['admin', 'baskan', 'dekan'] as const)('%s sees "Sınavı düzenle" and a menu on each supervisor row', async (role) => {
    mockApi(routes(editable()))
    await open(editable(), role)

    // The pencil sits in the record head, beside the close button or the way back (ADR-0017 3-B).
    expect(findButton('Sınavı düzenle')?.closest('[data-slot="record-head"]')).not.toBeNull()
    expect(findButton('Düzenle')).toBeUndefined()
    for (const name of ['Emre Aydın', 'Can Öztürk', 'Burak Demir']) expect(findButton(`${name} için işlemler`), name).toBeDefined()
  })
})

describe('editing an exam', () => {
  it('opens "Sınavı düzenle" filled with the exam and offers "Değişiklikleri kaydet"', async () => {
    await edit()

    expect(headings()).toContain('Sınavı düzenle')
    expect(byLabel('Ders kodu').value).toBe('GMI 211')
    expect(byLabel('Tarih').value).toBe('2026-12-08')
    expect(byLabel('Başlangıç').value).toBe('09:30')
    expect(byLabel('Bitiş').value).toBe('11:30')
    expect(byLabel('Sınıf (isteğe bağlı)').value).toBe('Tuzla Kampüsü, B-204')
    expect(byLabel('Gerekli gözetmen').value).toBe('4')
    expect(dialogButton('Değişiklikleri kaydet')).toBeDefined()
  })

  it('sends only the changed fields and the version it loaded', async () => {
    await edit(editable(), { 'PATCH /api/exams/exam-211': saved() })
    await fill(byLabel('Sınıf (isteğe bağlı)'), 'Maslak A-1')
    await fill(byLabel('Tarih'), '2026-12-09')
    await fill(byLabel('Bitiş'), '12:00')
    await submit()

    expect(sent('PATCH', '/api/exams/exam-211')[0].body).toEqual({ date: '2026-12-09', timeSlot: '09:30-12:00', classroom: 'Maslak A-1', expectedUpdatedAt: VERSION })
  })

  it('clearing the classroom sends null', async () => {
    await edit(editable(), { 'PATCH /api/exams/exam-211': saved() })
    await fill(byLabel('Sınıf (isteğe bağlı)'), '')
    await submit()

    expect(sent('PATCH', '/api/exams/exam-211')[0].body).toEqual({ classroom: null, expectedUpdatedAt: VERSION })
  })

  it('says how many supervisors will hear of a changed date, time or room, and of nothing else', async () => {
    await edit()
    expect(pageText()).not.toContain('gözetmene haber verilecek')

    await fill(byLabel('Ders adı'), 'Termodinamik II')
    expect(pageText()).not.toContain('gözetmene haber verilecek')

    await fill(byLabel('Tarih'), '2026-12-09')
    expect(pageText()).toContain('3 gözetmene haber verilecek.')

    await fill(byLabel('Tarih'), '2026-12-08')
    expect(pageText()).not.toContain('gözetmene haber verilecek')
  })

  it('does not let the required count go below the supervisors already there', async () => {
    await edit(editable({ requiredSupervisors: 3 }))

    expect(byLabel('Gerekli gözetmen').getAttribute('min')).toBe('3')
    expect(pageText()).toContain('Şu an 3 gözetmen var')
    await fill(byLabel('Gerekli gözetmen'), '2')
    await submit()
    expect(sent('PATCH', '/api/exams/exam-211')).toHaveLength(0)
    expect(pageText()).toContain('En az 3 olmalı')
  })

  it('reports the update and how many people were told', async () => {
    await edit(editable(), { 'PATCH /api/exams/exam-211': saved({ notified: 3 }) })
    await fill(byLabel('Tarih'), '2026-12-09')
    await submit()

    expect(toast.success).toHaveBeenCalledWith('Sınav güncellendi, 3 gözetmene haber verildi.')
    expect(headings()).not.toContain('Sınavı düzenle')
  })

  it('says only "Sınav güncellendi." when nobody was told', async () => {
    await edit(editable(), { 'PATCH /api/exams/exam-211': saved({ notified: 0 }) })
    await fill(byLabel('Ders adı'), 'Termodinamik II')
    await submit()

    expect(toast.success).toHaveBeenCalledWith('Sınav güncellendi.')
  })

  it('lists the people who have another exam on the new day', async () => {
    await edit(editable(), { 'PATCH /api/exams/exam-211': saved({ sameDay: ['Emre Aydın', 'Burak Demir'] }) })
    await fill(byLabel('Tarih'), '2026-12-09')
    await submit()

    expect(toast.success).toHaveBeenCalledWith('Sınav güncellendi, 3 gözetmene haber verildi.', { description: 'Aynı gün başka sınavı olan: Emre Aydın, Burak Demir' })
  })

  it('a stale version refreshes the record instead of overwriting it', async () => {
    await edit(editable(), { 'PATCH /api/exams/exam-211': json({ error: 'CONFLICT', message: 'Sınav bu arada değişmiş; sayfayı yenileyin' }, 409) })
    await fill(byLabel('Tarih'), '2026-12-09')
    const before = sent('GET', '/api/exams/exam-211').length
    await submit()

    expect(toast.error).toHaveBeenCalledWith('Sınav bu arada değişmiş; sayfayı yenileyin')
    expect(sent('GET', '/api/exams/exam-211').length).toBeGreaterThan(before)
  })
})

describe('the barem offer after an edit', () => {
  const moved = async () => {
    await edit(editable(), {
      'PATCH /api/exams/exam-211': saved({ barem: BAREM }),
      'POST /api/exams/exam-211/barem': { applied: ['t-1', 't-2'], skipped: [{ taskId: 't-3', assistantName: 'Burak Demir', reason: 'Dönem kapalı' }], message: '2 göreve uygulandı' },
    })
    await fill(byLabel('Tarih'), '2026-12-12')
    await submit()
  }

  it('asks whether the new suggestion should apply, naming old and new barem and who it reaches', async () => {
    await moved()

    expect(headings()).toContain('Barem önerisi değişti')
    expect(pageText()).toContain('Tuzla haftaiçi 1 sınav (1 puan) → Maslak haftaiçi 1 sınav (4 puan)')
    expect(pageText()).toContain('Bekleyen 1 ve kabul eden 2 gözetmene uygulansın mı?')
    expect(sent('POST', '/api/exams/exam-211/barem')).toHaveLength(0)
  })

  it('"Uygula" sends the suggested barem with the version the edit returned, and reports skipped people', async () => {
    await moved()
    await press('Uygula')

    expect(sent('POST', '/api/exams/exam-211/barem')[0].body).toEqual({ categoryId: 'maslak-weekday', expectedUpdatedAt: NEW_VERSION, impactToken: 'initial-offer' })
    expect(toast.success).toHaveBeenCalledWith('2 göreve uygulandı', { description: 'Uygulanmayan: Burak Demir' })
    expect(headings()).not.toContain('Barem önerisi değişti')
  })

  it('"Şimdilik değiştirme" changes nothing', async () => {
    await moved()
    await press('Şimdilik değiştirme')

    expect(sent('POST', '/api/exams/exam-211/barem')).toHaveLength(0)
    expect(headings()).not.toContain('Barem önerisi değişti')
  })

  it('shows the current people and points and needs a second approval when barem impact changes', async () => {
    const path = '/api/exams/exam-211/barem'
    const replacement = { ...BAREM, impactToken: 'new-offer', toPoints: 5, tasks: [
      { taskId: 't-4', assistantId: 'u-mehmet', assistantName: 'Mehmet Kaplan', status: 'approved', fromCategoryName: 'Tuzla haftaiçi 1 sınav', fromPoints: 2 },
    ] }
    await edit(editable(), {
      'PATCH /api/exams/exam-211': saved({ barem: BAREM }),
      'POST /api/exams/exam-211/barem': () => sent('POST', path).length === 1
        ? json({ error: 'BAREM_OFFER_CHANGED', barem: replacement }, 409)
        : { applied: ['t-4'], skipped: [], message: '1 göreve uygulandı' },
    })
    await fill(byLabel('Tarih'), '2026-12-12')
    await submit()

    await press('Uygula')

    expect(headings()).toContain('Barem uygulamasının etkisi değişti')
    const dialog = document.querySelector('[data-part="decision-dialog"]')
    expect(dialog?.textContent).toContain('Mehmet Kaplan')
    expect(dialog?.textContent).toContain('Toplam puan +3')
    expect(dialog?.textContent).not.toContain('Emre Aydın')
    expect(sent('POST', path)).toHaveLength(1)

    await press('Uygula')

    expect(sent('POST', path)[1].body).toEqual({ categoryId: 'maslak-weekday', expectedUpdatedAt: NEW_VERSION, impactToken: 'new-offer' })
    expect(headings()).not.toContain('Barem uygulamasının etkisi değişti')
  })
})

describe('removing a supervisor', () => {
  const removeRoutes = { 'DELETE /api/exam-supervisors': { message: 'Can Öztürk gözetmenlikten çıkarıldı', pointsRemoved: 0 } }

  it('tells the pending one that no point had been given', async () => {
    mockApi(routes(editable(), removeRoutes))
    await open(editable())
    await openMenu('Can Öztürk')
    await choose('Çıkar')

    expect(pageText()).toContain('Görevi kaldırılır, puan verilmemişti.')
    expect(sent('DELETE', '/api/exam-supervisors')).toHaveLength(0)
  })

  it('tells the accepted one that the points drop', async () => {
    mockApi(routes(editable(), removeRoutes))
    await open(editable())
    await openMenu('Emre Aydın')
    await choose('Çıkar')

    expect(pageText()).toContain('Kabul ettiği gözetmenliğin puanı düşer.')
  })

  it('removes after confirmation and reports the server message', async () => {
    mockApi(routes(editable(), removeRoutes))
    await open(editable())
    await openMenu('Can Öztürk')
    await choose('Çıkar')
    await click(dialogButton('Çıkar'))
    await flush()
    await flush()

    const call = sent('DELETE', '/api/exam-supervisors')[0]
    expect(call.query.get('examId')).toBe('exam-211')
    expect(call.query.get('assistantId')).toBe('user-1')
    expect(toast.success).toHaveBeenCalledWith('Can Öztürk gözetmenlikten çıkarıldı')
  })

  it('declining sends nothing', async () => {
    mockApi(routes(editable(), removeRoutes))
    await open(editable())
    await openMenu('Can Öztürk')
    await choose('Çıkar')
    await press('Vazgeç')

    expect(sent('DELETE', '/api/exam-supervisors')).toHaveLength(0)
  })
})

describe('replacing a supervisor', () => {
  it('offers the same candidates as "Gözetmen ekle" and sends the swap', async () => {
    mockApi(routes(editable(), { 'PUT /api/exam-supervisors': { message: 'Gözetmen değiştirildi' } }))
    await open(editable())
    await openMenu('Emre Aydın')
    await choose('Değiştir')

    expect(pickerNamed('Yeni gözetmen').textContent).toBe('Kişi seçin')
    expect((dialogButton('Değiştir') as HTMLButtonElement).disabled).toBe(true)
    await openPicker('Yeni gözetmen')
    expect(optionNames()).toEqual(['Mehmet Kaplan'])
    expect(reasonOf(optionNamed('Mehmet Kaplan'))).toBe('bu ay gözetmenlik yok')
    const search = pickerNamed('Kişi ara') as HTMLInputElement
    await typeInto(search, 'eşleşmeyen')
    expect(optionNames()).toEqual([])
    expect(pageText()).toContain('Kimse bulunamadı')
    await typeInto(search, 'kaplan')
    await act(async () => {
      search.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }))
      search.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }))
    })
    await flush()
    expect(pickerNamed('Yeni gözetmen').textContent).toBe('Mehmet Kaplan')
    await openPicker('Yeni gözetmen')
    const selected = optionNamed('Mehmet Kaplan')
    expect(selected.getAttribute('aria-selected')).toBe('true')
    const check = selected.querySelector('[data-slot="select-item-indicator"]')
    expect(check?.querySelector('svg')).toBeTruthy()
    await escape()
    await submit('Değiştir')

    expect(sent('PUT', '/api/exam-supervisors')[0].body).toEqual({ examId: 'exam-211', fromAssistantId: 'u-emre', toAssistantId: 'u-mehmet' })
    expect(toast.success).toHaveBeenCalledWith('Gözetmen değiştirildi')
  })

  it.each(['Kişi ara', 'Yeni gözetmen'])('Escape from %s closes only the list; the next Escape closes the dialog', async (from) => {
    mockApi(routes(editable()))
    await open(editable())
    await openMenu('Emre Aydın')
    await choose('Değiştir')
    await openPicker('Yeni gözetmen')
    expect(openLists()).toHaveLength(1)
    pickerNamed(from).focus()

    await escape()
    expect(openLists()).toHaveLength(0)
    expect(dialogOpen()).toBe(true)
    expect(document.activeElement).toBe(pickerNamed('Yeni gözetmen'))

    await escape()
    expect(dialogOpen()).toBe(false)
    expect(document.activeElement).toBe(findButton('Emre Aydın için işlemler'))
  })

  it('closing the dialog clears the choice: it reopens with nobody picked', async () => {
    mockApi(routes(editable()))
    await open(editable())
    await openMenu('Emre Aydın')
    await choose('Değiştir')
    await choosePerson('Yeni gözetmen', 'Mehmet Kaplan')
    await press('Vazgeç')
    await openMenu('Emre Aydın')
    await choose('Değiştir')

    expect(pickerNamed('Yeni gözetmen').textContent).toBe('Kişi seçin')
    expect((dialogButton('Değiştir') as HTMLButtonElement).disabled).toBe(true)
  })

  it('asks "Yine de ata" on a same-day duty and resends with confirm', async () => {
    let attempts = 0
    mockApi(routes(editable(), {
      'PUT /api/exam-supervisors': () => (++attempts === 1 ? json({ error: 'CONFIRM_REQUIRED', message: 'Mehmet Kaplan aynı gün MAT 103 sınavında da görevli.', sameCourse: false }, 409) : { message: 'Gözetmen değiştirildi' }),
    }))
    await open(editable())
    await openMenu('Emre Aydın')
    await choose('Değiştir')
    await choosePerson('Yeni gözetmen', 'Mehmet Kaplan')
    await submit('Değiştir')

    expect(headings()).toContain('Aynı gün başka sınav')
    expect(toast.error).not.toHaveBeenCalled()
    await press('Yine de ata')
    expect(sent('PUT', '/api/exam-supervisors').map((call) => call.body)).toEqual([
      { examId: 'exam-211', fromAssistantId: 'u-emre', toAssistantId: 'u-mehmet' },
      { examId: 'exam-211', fromAssistantId: 'u-emre', toAssistantId: 'u-mehmet', confirm: true },
    ])
  })

  it('a stale supervision (409 CONFLICT) shows the notice and reloads the record', async () => {
    mockApi(routes(editable(), { 'PUT /api/exam-supervisors': json({ error: 'CONFLICT', message: 'Görev bu arada değişmiş' }, 409) }))
    await open(editable())
    await openMenu('Emre Aydın')
    await choose('Değiştir')
    await choosePerson('Yeni gözetmen', 'Mehmet Kaplan')
    const before = sent('GET', '/api/exams/exam-211').length
    await submit('Değiştir')

    expect(toast.error).toHaveBeenCalledWith('Görev bu arada değişmiş')
    expect(headings()).not.toContain('Aynı gün başka sınav')
    expect(sent('GET', '/api/exams/exam-211').length).toBeGreaterThan(before)
  })
})

describe('the tool dialogs hand focus back (spec E)', () => {
  it('"Vazgeç" in a menu dialog returns focus to that supervisor\'s menu button', async () => {
    mockApi(routes(editable()))
    await open(editable())
    await openMenu('Can Öztürk')
    await choose('Çıkar')
    await press('Vazgeç')
    await flush()

    expect(document.activeElement).toBe(findButton('Can Öztürk için işlemler'))
  })

  it('closing the barem question returns focus to "Sınavı düzenle", not the page top', async () => {
    await edit(editable(), { 'PATCH /api/exams/exam-211': saved({ barem: BAREM }) })
    await fill(byLabel('Tarih'), '2026-12-12')
    await submit()
    await press('Şimdilik değiştirme')
    await flush()

    expect(document.activeElement).toBe(findButton('Sınavı düzenle'))
  })
})

describe('replacing with nobody to pick', () => {
  it('shows availability loading while the same-day duties are pending', async () => {
    mockApi(routes(editable(), { 'GET /api/exam-supervisors': () => new Promise(() => {}) }))
    await open(editable())
    await openMenu('Emre Aydın')
    await choose('Değiştir')

    expect(queryAllByRole('status').find((status) => status.textContent === 'Gözetmen uygunluğu yükleniyor.')).toBeDefined()
    expect(pickerNamed('Yeni gözetmen')).toHaveProperty('disabled', true)
    expect(pageText()).not.toContain('Atanabilecek başka kişi yok.')
  })

  it('says so instead of showing an empty list', async () => {
    mockApi(routes(editable(), { 'GET /api/people': [] }))
    await open(editable())
    await openMenu('Emre Aydın')
    await choose('Değiştir')

    expect(pageText()).toContain('Atanabilecek başka kişi yok.')
  })
})
