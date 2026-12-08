import { act, useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { RecordContainer } from '@/components/design-system'
import { ExamRecordPage } from '@/features/calendar/components/exam-record'
import type { CalendarExam } from '@/features/calendar/types'
import { EXAM_GMI_211, EXAM_GMI_211_FOR_CAN, exam } from '@/test/fixtures'
import { SupervisorAssignDialog, SupervisorForm } from '@/features/calendar/components/supervisor-form'
import { byLabel, fill, findButton, findLink, getByRole, headings, json, mockApi, nameOf, nav, pageText, press, queryAllByRole, renderScreen, sent, toast } from '@/test/screen'
import { click, flush, press as pointerPress, type as typeInto } from '@/test/render'

// Moved from the old ExamCard and the calendar's agenda (spec D5b): the same assertions, now on the exam's own record.
const people = [
  { id: 'u-emre', name: 'Emre Aydın', role: 'user', isActive: true },
  { id: 'u-mehmet', name: 'Mehmet Kaplan', role: 'user', isActive: true },
  { id: 'u-eski', name: 'Hakan Eski', role: 'user', isActive: false },
  { id: 'dekan-1', name: 'Özcan Dekan', role: 'dekan', isActive: true },
]
const categories = [
  { id: 'tuzla-weekday', name: 'Tuzla haftaiçi 1 sınav', points: 1, isActive: true },
  { id: 'tuzla-weekday-pool', name: 'Tuzla haftaiçi 1 sınav (havuz dersleri)', points: 2, isActive: true },
  { id: 'maslak-weekday', name: 'Maslak haftaiçi 1 sınav', points: 4, isActive: true },
  { id: 'old', name: 'Eski sınav baremi', points: 9, isActive: false },
  { id: 'meeting', name: 'Toplantı', points: 1, isActive: true },
]
const schedule = [
  { id: 'w-1', assistantId: 'u-emre', dayOfWeek: 2, timeSlot: '10:00-12:00', description: 'GMI 105 laboratuvar', assistant: { id: 'u-emre', name: 'Emre Aydın' } },
]
const routes = (record: CalendarExam, extra: Record<string, unknown> = {}) => ({
  [`GET /api/exams/${record.id}`]: record, 'GET /api/exams': [record], 'GET /api/weekly-schedule': [], 'GET /api/people': people, 'GET /api/categories': categories, 'GET /api/exam-supervisors': [], ...extra,
})
// The supervisor picker (ui-sdk Select): opened and chosen from like a person would, through role and name. The role helper
// also returns hidden nodes, so every lookup is filtered by visibility.
const visible = (el: Element) => !el.closest('[hidden], [inert], [aria-hidden="true"]')
const pickerNamed = (name: string) => queryAllByRole('combobox', { name }).filter(visible)[0]
const openLists = () => queryAllByRole('listbox').filter(visible)
// The one list on screen; none is a failure here, not a search of the whole page.
const openList = () => { const [list] = openLists(); if (!list) throw new Error('No open list'); return list }
const optionNamed = (name: string) => queryAllByRole('option', { name, within: openList() })[0]
const optionNames = () => queryAllByRole('option', { within: openList() }).filter(visible).map(nameOf)
const reasonOf = (option: Element) => document.getElementById(option.getAttribute('aria-describedby') ?? '')?.textContent
const groupNames = () => queryAllByRole('group', { within: openList() }).filter(visible).map(nameOf)
async function openPicker(name: string) { await pointerPress(pickerNamed(name)); await flush() }
async function choosePerson(picker: string, person: string) {
  await openPicker(picker)
  await pointerPress(optionNamed(person))
  await flush()
}
async function escape() {
  await act(async () => { document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })) })
  await flush()
}
// Delete lives in the record head's "•••" menu (ADR-0017 3-B).
async function chooseDelete() {
  await press('Sınav işlemleri')
  const item = getByRole('menuitem', { name: 'Sınavı sil' })
  expect(item.hasAttribute('data-destructive')).toBe(true)
  await click(item)
  await flush()
  await flush()
}
const open = (record: CalendarExam, role: 'user' | 'admin' | 'baskan' | 'dekan') =>
  renderScreen(<ExamRecordPage id={record.id} />, { role, path: `/calendar/exams/${record.id}` })

describe('exam record for an Ar.Gör', () => {
  it("exam record shows only the user's own supervision status to a user", async () => {
    mockApi(routes(EXAM_GMI_211_FOR_CAN))
    await open(EXAM_GMI_211_FOR_CAN, 'user')

    expect(headings()).toContain('GMI 211 Termodinamik I')
    // Değişen metin: "Yanıtınız bekleniyor" → "Yanıtınızı bekliyor" (the status tag every record uses).
    expect(pageText()).toContain('Yanıtınızı bekliyor')
    for (const hidden of ['Reddedenler', 'eksik', 'gözetmen eksik', 'Emre Aydın', 'Burak Demir']) expect(pageText(), hidden).not.toContain(hidden)
    expect(document.querySelector('[data-status-icon]')).toBeNull()
  })

  // ADR-0002 madde 1a (2026-12-03): on their own exam an Ar.Gör sees how many supervisors there are and who, no status.
  it('shows the other supervisors of their own exam by name, without their status', async () => {
    const shared = { ...EXAM_GMI_211_FOR_CAN, coSupervisors: [{ id: 'u-emre', name: 'Emre Aydın' }, { id: 'u-mehmet', name: 'Mehmet Kaplan' }] }
    mockApi(routes(shared))
    await open(shared, 'user')

    const text = pageText()
    // ADR-0017: one label "Gözetmen", one wording "3 atandı · 4 gerekli".
    expect(text).not.toContain('Gözetmen sayısı')
    expect(text).toContain('Gözetmen')
    expect(text).toContain('3 atandı · 4 gerekli')
    expect(text).toContain('Diğer gözetmenler')
    for (const name of ['Emre Aydın', 'Mehmet Kaplan']) expect(text).toContain(name)
    for (const hidden of ['kabul etti', 'yanıt bekliyor', 'Reddedenler']) expect(text, hidden).not.toContain(hidden)
  })

  it('tells a research assistant when they have accepted', async () => {
    const accepted = exam({ supervisors: [{ ...EXAM_GMI_211.supervisors[1], status: 'accepted' }] })
    mockApi(routes(accepted))
    await open(accepted, 'user')

    expect(pageText()).toContain('Kabul ettiniz')
  })

  it('offers auto assign only to managers', async () => {
    mockApi(routes(EXAM_GMI_211_FOR_CAN))
    await open(EXAM_GMI_211_FOR_CAN, 'user')
    expect(findButton('Uygun gözetmenleri ata')).toBeUndefined()
  })

  it('user cannot add supervisors or delete, and does not ask for people or baremler', async () => {
    mockApi(routes(EXAM_GMI_211_FOR_CAN))
    await open(EXAM_GMI_211_FOR_CAN, 'user')

    for (const label of ['Gözetmen ekle', 'Sınav işlemleri', 'Sınavı düzenle', 'Uygun gözetmenleri ata']) expect(findButton(label), label).toBeUndefined()
    expect(sent('GET', '/api/people')).toHaveLength(0)
    expect(sent('GET', '/api/categories')).toHaveLength(0)
    expect(sent('GET', '/api/exam-supervisors')).toHaveLength(0)
  })

  it('warns about a clash with their weekly programme', async () => {
    const clash = exam({ supervisors: [EXAM_GMI_211.supervisors[0]] })
    mockApi({ ...routes(clash), 'GET /api/weekly-schedule': schedule })
    await open(clash, 'user')

    expect(pageText()).toContain('Program çakışması var')
  })

  it('says the exam is not there when the API answers 404', async () => {
    mockApi({ 'GET /api/exams/exam-x': json({ error: 'NOT_FOUND' }, 404), 'GET /api/weekly-schedule': [] })
    await renderScreen(<ExamRecordPage id="exam-x" />, { role: 'user', path: '/calendar/exams/exam-x' })

    expect(headings()).toContain('Sınav bulunamadı')
    expect(pageText()).toContain('Silinmiş olabilir ya da görme yetkiniz yok.')
    expect(findLink('Takvime dön')?.getAttribute('href')).toBe('/calendar')
  })

  it('says the exam could not be fetched when the request fails', async () => {
    mockApi({ 'GET /api/exams/exam-x': json({ error: 'X' }, 500), 'GET /api/weekly-schedule': [] })
    await renderScreen(<ExamRecordPage id="exam-x" />, { role: 'user', path: '/calendar/exams/exam-x' })

    expect(headings()).toContain('Sınav alınamadı')
    expect(pageText()).not.toContain('yüklenemedi')
  })
})

describe('exam record for a manager', () => {
  it.each(['admin', 'baskan', 'dekan'] as const)('%s sees counts, assigned people with answers and what is missing', async (role) => {
    const declined = exam({ declined: [{ id: 'u-deniz', name: 'Deniz Çelik' }] })
    mockApi(routes(declined))
    await open(declined, role)

    expect(pageText()).toContain('3 atandı · 4 gerekli')
    expect(pageText()).toContain('1 eksik')
    expect(pageText()).not.toContain('gözetmen eksik')
    // ADR-0017 3-B: day and time on one line, "10 Aralık Perşembe, 18:00–20:00".
    const when = [...document.querySelectorAll('dt')].find((dt) => dt.textContent === 'Ne zaman')?.nextElementSibling?.textContent
    expect(when).toMatch(/^\d{1,2} \p{L}+ \p{L}+, \d\d:\d\d–\d\d:\d\d$/u)
    expect(pageText()).toContain('Gözetmenler')
    expect(pageText()).toContain('Emre Aydın, kabul etti')
    expect(pageText()).toContain('Can Öztürk, yanıt bekliyor')
    expect(document.querySelector('[data-slot="supervisor-row"] [data-status-icon="accepted"]')).not.toBeNull()
    expect(document.querySelector('[data-slot="supervisor-row"] [data-status-icon="pending"]')).not.toBeNull()
    expect(document.querySelector('[data-slot="supervisor-row"] .text-list-title')).not.toBeNull()
    expect(pageText()).toContain('Reddedenler')
    expect(pageText()).toContain('Deniz Çelik, reddetti')
    expect(document.querySelector('[data-slot="declined-row"] [data-status-icon="rejected"]')).not.toBeNull()
    expect(document.querySelector('[data-slot="declined-row"] .text-list-title')).not.toBeNull()
    // Delete is in the "•••" menu of the record head, not a button in the body.
    expect(findButton('Sınavı sil')).toBeUndefined()
    expect(findButton('Sınav işlemleri')?.closest('[data-slot="record-head"]')).not.toBeNull()
  })

  it('offers only active Ar.Gör and Temsilci who are not already supervising', async () => {
    mockApi(routes(EXAM_GMI_211))
    await open(EXAM_GMI_211, 'admin')

    expect(pickerNamed('GMI 211 için gözetmen seç').textContent).toBe('Kişi seçin')
    await openPicker('GMI 211 için gözetmen seç')
    expect(optionNames()).toEqual(['Mehmet Kaplan'])
    // The inactive and the dekan are not offered; the reason is its own line, not part of the name.
    expect(reasonOf(optionNamed('Mehmet Kaplan'))).toBe('bu ay gözetmenlik yok')
    expect(groupNames()).toEqual(['O saatte boş'])
  })

  // Spec 2026-12-03 §4: whether each person is free at the exam's time, from the weekly programme and the other exams.
  it('puts someone with a lesson at that time in the busy group and says why', async () => {
    const lessonAtTen = [{ id: 'w-m', assistantId: 'u-mehmet', dayOfWeek: 2, timeSlot: '10:00-12:00', description: 'Ders', assistant: { id: 'u-mehmet', name: 'Mehmet Kaplan' } }]
    mockApi({ ...routes(EXAM_GMI_211), 'GET /api/weekly-schedule': lessonAtTen })
    await open(EXAM_GMI_211, 'admin')

    await openPicker('GMI 211 için gözetmen seç')
    expect(groupNames()).toEqual(['Meşgul ya da aynı gün sınavı var'])
    expect(optionNames()).toEqual(['Mehmet Kaplan'])
    expect(reasonOf(optionNamed('Mehmet Kaplan'))).toBe('o saatte dersi var, bu ay gözetmenlik yok')
  })

  it('preselects the barem suggestion and lets it change', async () => {
    const maths = exam({ id: 'exam-103', courseCode: 'MAT 103', courseName: 'Matematik I', day: 'Cuma', supervisors: [] })
    mockApi(routes(maths, { 'POST /api/exam-supervisors': { message: 'Gözetmen eklendi' } }))
    await open(maths, 'admin')

    const barem = byLabel<HTMLSelectElement>('Puan baremi')
    expect(barem.value).toBe('tuzla-weekday-pool')
    const labels = [...barem.options].map((o) => o.textContent)
    expect(labels).toContain('Tuzla haftaiçi 1 sınav (havuz dersleri), 2 puan (önerilen)')
    expect(labels.join()).not.toContain('Eski sınav baremi')
    expect(labels.join()).not.toContain('Toplantı')
    // A different barem is what the supervisor gets.
    await fill(barem, 'maslak-weekday')
    await choosePerson('MAT 103 için gözetmen seç', 'Mehmet Kaplan')
    await press('Gözetmen ekle')
    expect(sent('POST', '/api/exam-supervisors')[0].body).toEqual({ examId: 'exam-103', assistantId: 'u-mehmet', categoryId: 'maslak-weekday' })
  })

  it('adds a chosen supervisor with the chosen barem', async () => {
    mockApi(routes(EXAM_GMI_211, { 'POST /api/exam-supervisors': { message: 'Gözetmen eklendi' } }))
    await open(EXAM_GMI_211, 'admin')
    expect(findButton('Gözetmen ekle')?.disabled).toBe(true)
    await choosePerson('GMI 211 için gözetmen seç', 'Mehmet Kaplan')
    await press('Gözetmen ekle')

    expect(sent('POST', '/api/exam-supervisors')[0].body).toEqual({ examId: 'exam-211', assistantId: 'u-mehmet', categoryId: 'tuzla-weekday' })
    expect(toast.success).toHaveBeenCalledWith('Gözetmen eklendi')
  })

  it('shows only the name in the picker once chosen, keeps the summary line, and clears after adding', async () => {
    mockApi(routes(EXAM_GMI_211, { 'POST /api/exam-supervisors': { message: 'Gözetmen eklendi' } }))
    await open(EXAM_GMI_211, 'admin')
    // The summary's live region is there before the first choice, so that choice is announced too.
    const summary = document.querySelector('section[aria-label="Gözetmen ata"] [aria-live="polite"]')
    expect(summary?.textContent).toBe('')
    await openPicker('GMI 211 için gözetmen seç')
    const search = pickerNamed('Kişi ara') as HTMLInputElement
    await typeInto(search, 'kaplan')
    await act(async () => {
      search.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }))
      search.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }))
    })
    await flush()
    const trigger = pickerNamed('GMI 211 için gözetmen seç')
    expect(trigger.textContent).toBe('Mehmet Kaplan')
    expect(openLists()).toHaveLength(0)
    expect(summary?.isConnected).toBe(true)
    expect(summary?.textContent).toBe('Mehmet Kaplan: boş, bu ay gözetmenlik yok.')
    expect(findButton('Gözetmen ekle')?.disabled).toBe(false)
    await openPicker('GMI 211 için gözetmen seç')
    const selected = optionNamed('Mehmet Kaplan')
    expect(selected.getAttribute('aria-selected')).toBe('true')
    const check = selected.querySelector('[data-slot="select-item-indicator"]')
    expect(check?.querySelector('svg')).toBeTruthy()
    await escape()
    await press('Gözetmen ekle')

    expect(pickerNamed('GMI 211 için gözetmen seç').textContent).toBe('Kişi seçin')
    expect(findButton('Gözetmen ekle')?.disabled).toBe(true)
  })

  it('groups free people before busy ones, each with its reason, in the ranked order', async () => {
    const lessonAtTen = [{ id: 'w-a', assistantId: 'u-ayse', dayOfWeek: 2, timeSlot: '10:00-12:00', description: 'Ders', assistant: { id: 'u-ayse', name: 'Ayşe Yıldız' } }]
    const crowd = [...people, { id: 'u-ayse', name: 'Ayşe Yıldız', role: 'user', isActive: true }]
    mockApi({ ...routes(EXAM_GMI_211), 'GET /api/people': crowd, 'GET /api/weekly-schedule': lessonAtTen })
    await open(EXAM_GMI_211, 'admin')
    await openPicker('GMI 211 için gözetmen seç')

    expect(groupNames()).toEqual(['O saatte boş', 'Meşgul ya da aynı gün sınavı var'])
    expect(optionNames()).toEqual(['Mehmet Kaplan', 'Ayşe Yıldız'])
    expect(reasonOf(optionNamed('Mehmet Kaplan'))).toBe('bu ay gözetmenlik yok')
    expect(reasonOf(optionNamed('Ayşe Yıldız'))).toBe('o saatte dersi var, bu ay gözetmenlik yok')
  })

  it('waits for same-day duties and marks an overlapping duty with no calendar exam as busy', async () => {
    const record = exam({ timeSlot: '10:00-12:00' })
    let loadDuties!: (rows: { assistantId: string; timeSlot: string }[]) => void
    const duties = new Promise((resolve) => { loadDuties = resolve })
    mockApi(routes(record, { 'GET /api/exam-supervisors': () => duties }))
    await open(record, 'admin')

    expect(pickerNamed('GMI 211 için gözetmen seç')).toHaveProperty('disabled', true)
    expect(queryAllByRole('status').find((status) => status.textContent === 'Gözetmen uygunluğu yükleniyor.')).toBeDefined()
    expect(openLists()).toHaveLength(0)

    loadDuties([{ assistantId: 'u-mehmet', timeSlot: '11:00-13:00' }])
    await vi.waitFor(async () => {
      await flush()
      expect(pickerNamed('GMI 211 için gözetmen seç')).toHaveProperty('disabled', false)
    })
    await openPicker('GMI 211 için gözetmen seç')

    expect(groupNames()).toEqual(['Meşgul ya da aynı gün sınavı var'])
    expect(reasonOf(optionNamed('Mehmet Kaplan'))).toContain('o saatte başka sınavı var')
  })

  it('can retry a failed availability read before choosing a candidate', async () => {
    let attempts = 0
    mockApi(routes(EXAM_GMI_211, {
      'GET /api/exam-supervisors': () => ++attempts === 1 ? json({ error: 'Gözetmen uygunluğu alınamadı' }, 500) : [],
    }))
    await open(EXAM_GMI_211, 'admin')

    expect(pickerNamed('GMI 211 için gözetmen seç')).toHaveProperty('disabled', true)
    await press('Uygunluğu tekrar yükle')
    await openPicker('GMI 211 için gözetmen seç')

    expect(optionNames()).toContain('Mehmet Kaplan')
  })

  it('filters the list by name as you type, and says so when nobody matches', async () => {
    const lessonAtTen = [{ id: 'w-a', assistantId: 'u-ayse', dayOfWeek: 2, timeSlot: '10:00-12:00', description: 'Ders', assistant: { id: 'u-ayse', name: 'Ayşe Yıldız' } }]
    const crowd = [...people, { id: 'u-ayse', name: 'Ayşe Yıldız', role: 'user', isActive: true }]
    mockApi({ ...routes(EXAM_GMI_211), 'GET /api/people': crowd, 'GET /api/weekly-schedule': lessonAtTen })
    await open(EXAM_GMI_211, 'admin')
    await openPicker('GMI 211 için gözetmen seç')
    const search = queryAllByRole('combobox', { name: 'Kişi ara' }).filter(visible)[0] as HTMLInputElement

    await typeInto(search, 'meh')
    expect(optionNames()).toEqual(['Mehmet Kaplan'])
    expect(groupNames()).toEqual(['O saatte boş'])
    // The reason line is not searched: "ders" is in Ayşe's reason only.
    await typeInto(search, 'ders')
    expect(optionNames()).toEqual([])
    expect(pageText()).toContain('Kimse bulunamadı')
  })

  it.each(['Kişi ara', 'GMI 211 için gözetmen seç'])('Escape from %s in the Peek closes only the open list; the next Escape closes the Peek', async (from) => {
    mockApi(routes(EXAM_GMI_211))
    const onClose = vi.fn()
    await renderScreen(
      <RecordContainer mode="panel" title="GMI 211" recordKey="exam-211" onClose={onClose}>
        <SupervisorForm exam={EXAM_GMI_211} onDeleted={() => undefined} />
      </RecordContainer>,
      { role: 'admin', path: '/calendar/exams/exam-211' },
    )
    await openPicker('GMI 211 için gözetmen seç')
    expect(openLists()).toHaveLength(1)
    pickerNamed(from).focus()

    await escape()
    expect(openLists()).toHaveLength(0)
    expect(onClose).not.toHaveBeenCalled()
    expect(document.activeElement).toBe(pickerNamed('GMI 211 için gözetmen seç'))

    await escape()
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it("asks 'Yine de ata' on a same-day conflict and resends with confirmation", async () => {
    let attempts = 0
    mockApi(routes(EXAM_GMI_211, {
      'POST /api/exam-supervisors': () => (++attempts === 1 ? json({ error: 'CONFIRM_REQUIRED', message: 'Mehmet Kaplan aynı gün MAT 103 sınavında da görevli.' }, 409) : { message: 'Gözetmen eklendi' }),
    }))
    await open(EXAM_GMI_211, 'admin')
    await choosePerson('GMI 211 için gözetmen seç', 'Mehmet Kaplan')
    await press('Gözetmen ekle')

    expect(headings()).toContain('Aynı gün başka sınav')
    expect(pageText()).toContain('Mehmet Kaplan aynı gün MAT 103 sınavında da görevli.')
    expect(toast.error).not.toHaveBeenCalled()
    await press('Yine de ata')
    expect(sent('POST', '/api/exam-supervisors').map((call) => call.body)).toEqual([
      { examId: 'exam-211', assistantId: 'u-mehmet', categoryId: 'tuzla-weekday' },
      { examId: 'exam-211', assistantId: 'u-mehmet', categoryId: 'tuzla-weekday', confirm: true },
    ])
  })

  it('declining the same-day warning sends no second request', async () => {
    mockApi(routes(EXAM_GMI_211, { 'POST /api/exam-supervisors': json({ error: 'CONFIRM_REQUIRED', message: 'Aynı gün başka sınav var.' }, 409) }))
    await open(EXAM_GMI_211, 'admin')
    await choosePerson('GMI 211 için gözetmen seç', 'Mehmet Kaplan')
    await press('Gözetmen ekle')
    await press('Vazgeç')

    expect(sent('POST', '/api/exam-supervisors')).toHaveLength(1)
  })

  it('shows a refusal other than confirmation as an error notice', async () => {
    mockApi(routes(EXAM_GMI_211, { 'POST /api/exam-supervisors': json({ error: 'FORBIDDEN', message: 'Bu işlem için yetkiniz yok.' }, 403) }))
    await open(EXAM_GMI_211, 'admin')
    await choosePerson('GMI 211 için gözetmen seç', 'Mehmet Kaplan')
    await press('Gözetmen ekle')

    expect(toast.error).toHaveBeenCalledWith('Bu işlem için yetkiniz yok.')
    expect(headings()).not.toContain('Aynı gün başka sınav')
  })

  it('assigns suitable supervisors automatically with the chosen barem', async () => {
    mockApi(routes(EXAM_GMI_211, { 'POST /api/supervisor-assign': { message: '1 gözetmen atandı' } }))
    await open(EXAM_GMI_211, 'admin')
    await press('Uygun gözetmenleri ata')

    expect(sent('POST', '/api/supervisor-assign')[0].body).toEqual({ examId: 'exam-211', categoryId: 'tuzla-weekday' })
    expect(toast.success).toHaveBeenCalledWith('1 gözetmen atandı')
  })

  it.each(['admin', 'baskan', 'dekan'] as const)('offers auto assign to %s', async (role) => {
    mockApi(routes(EXAM_GMI_211))
    await open(EXAM_GMI_211, role)
    expect(findButton('Uygun gözetmenleri ata')).toBeDefined()
  })

  it('an exam with all supervisors has no assign controls', async () => {
    const full = exam({ requiredSupervisors: 3 })
    mockApi(routes(full))
    await open(full, 'admin')

    expect(findButton('Uygun gözetmenleri ata')).toBeUndefined()
    expect(pageText()).not.toContain('eksik')
  })

  it('delete dialog states accepted supervisions are kept', async () => {
    mockApi(routes(EXAM_GMI_211, { 'DELETE /api/exams': { message: 'Sınav silindi' } }))
    await open(EXAM_GMI_211, 'admin')
    await chooseDelete()

    // Değişen metin: "Sınavı sil?" → "Bu sınav silinsin mi?"
    expect(headings()).toContain('Bu sınav silinsin mi?')
    expect(pageText()).toContain('1 bekleyen gözetmenlik görevi kaldırılacak')
    expect(pageText()).toContain('2 kabul edilmiş görev ve puanı korunacak')
    expect(sent('DELETE', '/api/exams')).toHaveLength(0)
    await press('Vazgeç')
    expect(sent('DELETE', '/api/exams')).toHaveLength(0)
    // The menu item that opened the dialog is gone: focus goes back to the "•••" it came from.
    expect(document.activeElement).toBe(findButton('Sınav işlemleri'))
  })

  it('deleting sends the exam id once confirmed and goes back to the calendar', async () => {
    mockApi(routes(EXAM_GMI_211, { 'DELETE /api/exams': { message: 'Sınav silindi' }, 'GET /api/exams': [] }))
    await open(EXAM_GMI_211, 'admin')
    await chooseDelete()
    const confirm = queryAllByRole('button', { name: 'Sınavı sil', within: getByRole('alertdialog') })[0]
    await click(confirm)
    await flush()

    expect(sent('DELETE', '/api/exams')[0].query.get('id')).toBe('exam-211')
    expect(nav.push).toHaveBeenLastCalledWith('/calendar', { scroll: false })
  })
})

describe('exam record for a dekan', () => {
  it.each(['manual', 'automatic'] as const)('refreshes the open record and the exam department after %s assignment', async (method) => {
    const other = exam({ department: 'DUIM' })
    const updated = { ...other, supervisors: [...other.supervisors, {
      id: 'new-supervisor', assistantId: 'u-mehmet', assistant: { id: 'u-mehmet', name: 'Mehmet Kaplan' }, status: 'pending' as const,
    }] }
    let assigned = false
    const assignmentPath = method === 'manual' ? '/api/exam-supervisors' : '/api/supervisor-assign'
    mockApi(routes(other, {
      [`GET /api/exams/${other.id}`]: () => assigned ? updated : other,
      'GET /api/exams': () => [assigned ? updated : other],
      [`POST ${assignmentPath}`]: () => {
        assigned = true
        return { message: 'Gözetmen eklendi' }
      },
    }))
    await open(other, 'dekan')
    expect(pageText()).toContain('3 atandı · 4 gerekli')

    if (method === 'manual') {
      await choosePerson('GMI 211 için gözetmen seç', 'Mehmet Kaplan')
      await press('Gözetmen ekle')
    } else {
      await press('Uygun gözetmenleri ata')
    }

    expect(sent('GET', '/api/exams').map((call) => call.query.get('department'))).toEqual(['DUIM', 'DUIM'])
    expect(pageText()).toContain('4 atandı · 4 gerekli')
    expect(pageText()).toContain('Mehmet Kaplan, yanıt bekliyor')
  })

  it("lists the people of the exam's department, not the portal's", async () => {
    const other = exam({ department: 'DUIM' })
    mockApi(routes(other))
    await renderScreen(<ExamRecordPage id={other.id} />, { role: 'dekan', department: 'GMIM', path: `/calendar/exams/${other.id}` })

    expect(sent('GET', '/api/people').map((call) => call.query.get('department'))).toEqual(['DUIM'])
  })

  it("falls back to the portal's department when the exam names none", async () => {
    mockApi(routes(EXAM_GMI_211))
    await open(EXAM_GMI_211, 'admin')

    expect(sent('GET', '/api/people').map((call) => call.query.get('department'))).toEqual(['GMIM'])
  })
})

describe('supervisor assignment prefill', () => {
  it('prefills the candidate and announces availability in SupervisorForm', async () => {
    mockApi(routes(EXAM_GMI_211, { 'POST /api/exam-supervisors': { message: 'Gözetmen eklendi' } }))
    await renderScreen(
      <SupervisorForm exam={EXAM_GMI_211} onDeleted={() => undefined} initialAssigneeId="u-mehmet" />,
      { role: 'admin' },
    )

    expect(pickerNamed('GMI 211 için gözetmen seç').textContent).toContain('Mehmet Kaplan')
    expect(pageText()).toContain('Mehmet Kaplan: boş, bu ay gözetmenlik yok.')

    await press('Gözetmen ekle')
    expect(sent('POST', '/api/exam-supervisors')[0].body).toEqual({
      examId: 'exam-211',
      assistantId: 'u-mehmet',
      categoryId: 'tuzla-weekday',
    })
  })

  it('prefills SupervisorAssignDialog with conflict warning and same-day confirmation', async () => {
    const lessonAtTen = [{ id: 'w-a', assistantId: 'u-ayse', dayOfWeek: 2, timeSlot: '10:00-12:00', description: 'Ders', assistant: { id: 'u-ayse', name: 'Ayşe Yıldız' } }]
    const crowd = [...people, { id: 'u-ayse', name: 'Ayşe Yıldız', role: 'user', isActive: true }]
    let attempts = 0
    mockApi(routes(EXAM_GMI_211, {
      'GET /api/people': crowd,
      'GET /api/weekly-schedule': lessonAtTen,
      'POST /api/exam-supervisors': () => (++attempts === 1
        ? json({ error: 'CONFIRM_REQUIRED', message: 'Ayşe Yıldız aynı gün MAT 103 sınavında da görevli.' }, 409)
        : { message: 'Gözetmen eklendi' }),
    }))

    await renderScreen(
      <SupervisorAssignDialog exam={EXAM_GMI_211} open onOpenChange={() => undefined} initialAssigneeId="u-ayse" />,
      { role: 'admin' },
    )

    expect(pickerNamed('GMI 211 için gözetmen seç').textContent).toContain('Ayşe Yıldız')
    expect(pageText()).toContain('Ayşe Yıldız: o saatte dersi var, bu ay gözetmenlik yok.')

    await press('Gözetmen ekle')
    expect(headings()).toContain('Aynı gün başka sınav')
    expect(pageText()).toContain('Ayşe Yıldız aynı gün MAT 103 sınavında da görevli.')

    await press('Yine de ata')
    expect(sent('POST', '/api/exam-supervisors').map((call) => call.body)).toEqual([
      { examId: 'exam-211', assistantId: 'u-ayse', categoryId: 'tuzla-weekday' },
      { examId: 'exam-211', assistantId: 'u-ayse', categoryId: 'tuzla-weekday', confirm: true },
    ])
  })

  it('resets prefilled candidate when SupervisorAssignDialog reopens with a different person or none', async () => {
    const crowd = [...people, { id: 'u-ayse', name: 'Ayşe Yıldız', role: 'user', isActive: true }]
    mockApi(routes(EXAM_GMI_211, { 'GET /api/people': crowd }))

    function Harness() {
      const [open, setOpen] = useState(false)
      const [initialAssigneeId, setInitialAssigneeId] = useState<string | undefined>(undefined)
      return (
        <>
          <button type="button" onClick={() => { setInitialAssigneeId('u-ayse'); setOpen(true) }}>Ayşe aç</button>
          <button type="button" onClick={() => { setInitialAssigneeId('u-mehmet'); setOpen(true) }}>Mehmet aç</button>
          <button type="button" onClick={() => { setInitialAssigneeId(undefined); setOpen(true) }}>Boş aç</button>
          <button type="button" onClick={() => setOpen(false)}>Dışarıdan kapat</button>
          <SupervisorAssignDialog exam={EXAM_GMI_211} open={open} onOpenChange={setOpen} initialAssigneeId={initialAssigneeId} />
        </>
      )
    }

    await renderScreen(<Harness />, { role: 'admin' })

    await press('Ayşe aç')
    expect(pickerNamed('GMI 211 için gözetmen seç').textContent).toContain('Ayşe Yıldız')

    await press('Dışarıdan kapat')
    await press('Mehmet aç')
    expect(pickerNamed('GMI 211 için gözetmen seç').textContent).toContain('Mehmet Kaplan')

    await press('Vazgeç')
    await press('Boş aç')
    expect(pickerNamed('GMI 211 için gözetmen seç').textContent).toContain('Kişi seçin')
  })
})
