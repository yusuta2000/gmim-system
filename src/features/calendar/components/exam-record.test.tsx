import { describe, expect, it } from 'vitest'
import { ExamRecordPage } from '@/features/calendar/components/exam-record'
import type { CalendarExam } from '@/features/calendar/types'
import { EXAM_GMI_211, EXAM_GMI_211_FOR_CAN, exam } from '@/test/fixtures'
import { byLabel, fill, findButton, getByRole, headings, json, mockApi, nav, pageText, press, queryAllByRole, renderScreen, sent, toast } from '@/test/screen'
import { click, flush } from '@/test/render'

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
  [`GET /api/exams/${record.id}`]: record, 'GET /api/exams': [record], 'GET /api/weekly-schedule': [], 'GET /api/people': people, 'GET /api/categories': categories, ...extra,
})
const open = (record: CalendarExam, role: 'user' | 'admin' | 'baskan' | 'dekan') =>
  renderScreen(<ExamRecordPage id={record.id} />, { role, path: `/calendar/exams/${record.id}` })

describe('exam record for an Ar.Gör', () => {
  it("exam record shows only the user's own supervision status to a user", async () => {
    mockApi(routes(EXAM_GMI_211_FOR_CAN))
    await open(EXAM_GMI_211_FOR_CAN, 'user')

    expect(headings()).toContain('GMI 211 Termodinamik I')
    // Değişen metin: "Yanıtınız bekleniyor" → "Yanıtınızı bekliyor" (the status tag every record uses).
    expect(pageText()).toContain('Yanıtınızı bekliyor')
    for (const hidden of ['Reddedenler', 'gözetmen eksik', 'Emre Aydın', 'Burak Demir']) expect(pageText(), hidden).not.toContain(hidden)
  })

  // ADR-0002 madde 1a (2026-12-03): on their own exam an Ar.Gör sees how many supervisors there are and who, no status.
  it('shows the other supervisors of their own exam by name, without their status', async () => {
    const shared = { ...EXAM_GMI_211_FOR_CAN, coSupervisors: [{ id: 'u-emre', name: 'Emre Aydın' }, { id: 'u-mehmet', name: 'Mehmet Kaplan' }] }
    mockApi(routes(shared))
    await open(shared, 'user')

    const text = pageText()
    expect(text).toContain('Gözetmen sayısı')
    expect(text).toContain('3 / 4')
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

    for (const label of ['Gözetmen ekle', 'Sınavı sil', 'Uygun gözetmenleri ata']) expect(findButton(label), label).toBeUndefined()
    expect(sent('GET', '/api/people')).toHaveLength(0)
    expect(sent('GET', '/api/categories')).toHaveLength(0)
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
  })
})

describe('exam record for a manager', () => {
  it.each(['admin', 'baskan', 'dekan'] as const)('%s sees counts, assigned people with answers and what is missing', async (role) => {
    const declined = exam({ declined: [{ id: 'u-deniz', name: 'Deniz Çelik' }] })
    mockApi(routes(declined))
    await open(declined, role)

    expect(pageText()).toContain('3 / 4')
    expect(pageText()).toContain('1 gözetmen eksik')
    expect(pageText()).toContain('Gözetmenler')
    expect(pageText()).toContain('Emre Aydın, kabul etti')
    expect(pageText()).toContain('Can Öztürk, yanıt bekliyor')
    expect(pageText()).toContain('Reddedenler')
    expect(pageText()).toContain('Deniz Çelik')
    expect(findButton('Sınavı sil')).toBeDefined()
  })

  it('offers only active Ar.Gör and Temsilci who are not already supervising', async () => {
    mockApi(routes(EXAM_GMI_211))
    await open(EXAM_GMI_211, 'admin')

    const picker = byLabel<HTMLSelectElement>('GMI 211 için gözetmen seç')
    expect([...picker.options].map((o) => o.textContent)).toEqual(['Kişi seçin', 'Mehmet Kaplan, bu ay gözetmenlik yok'])
  })

  // Spec 2026-12-03 §4: whether each person is free at the exam's time, from the weekly programme and the other exams.
  it('puts someone with a lesson at that time in the busy group and says why', async () => {
    const lessonAtTen = [{ id: 'w-m', assistantId: 'u-mehmet', dayOfWeek: 2, timeSlot: '10:00-12:00', description: 'Ders', assistant: { id: 'u-mehmet', name: 'Mehmet Kaplan' } }]
    mockApi({ ...routes(EXAM_GMI_211), 'GET /api/weekly-schedule': lessonAtTen })
    await open(EXAM_GMI_211, 'admin')

    const picker = byLabel<HTMLSelectElement>('GMI 211 için gözetmen seç')
    expect([...picker.querySelectorAll('optgroup')].map((group) => group.label)).toEqual(['Meşgul ya da aynı gün sınavı var'])
    expect([...picker.options].map((o) => o.textContent)).toEqual(['Kişi seçin', 'Mehmet Kaplan, o saatte dersi var, bu ay gözetmenlik yok'])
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
    await fill(byLabel<HTMLSelectElement>('MAT 103 için gözetmen seç'), 'u-mehmet')
    await press('Gözetmen ekle')
    expect(sent('POST', '/api/exam-supervisors')[0].body).toEqual({ examId: 'exam-103', assistantId: 'u-mehmet', categoryId: 'maslak-weekday' })
  })

  it('adds a chosen supervisor with the chosen barem', async () => {
    mockApi(routes(EXAM_GMI_211, { 'POST /api/exam-supervisors': { message: 'Gözetmen eklendi' } }))
    await open(EXAM_GMI_211, 'admin')
    expect(findButton('Gözetmen ekle')?.disabled).toBe(true)
    await fill(byLabel<HTMLSelectElement>('GMI 211 için gözetmen seç'), 'u-mehmet')
    await press('Gözetmen ekle')

    expect(sent('POST', '/api/exam-supervisors')[0].body).toEqual({ examId: 'exam-211', assistantId: 'u-mehmet', categoryId: 'tuzla-weekday' })
    expect(toast.success).toHaveBeenCalledWith('Gözetmen eklendi')
  })

  it("asks 'Yine de ata' on a same-day conflict and resends with confirmation", async () => {
    let attempts = 0
    mockApi(routes(EXAM_GMI_211, {
      'POST /api/exam-supervisors': () => (++attempts === 1 ? json({ error: 'CONFIRM_REQUIRED', message: 'Mehmet Kaplan aynı gün MAT 103 sınavında da görevli.' }, 409) : { message: 'Gözetmen eklendi' }),
    }))
    await open(EXAM_GMI_211, 'admin')
    await fill(byLabel<HTMLSelectElement>('GMI 211 için gözetmen seç'), 'u-mehmet')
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
    await fill(byLabel<HTMLSelectElement>('GMI 211 için gözetmen seç'), 'u-mehmet')
    await press('Gözetmen ekle')
    await press('Vazgeç')

    expect(sent('POST', '/api/exam-supervisors')).toHaveLength(1)
  })

  it('shows a refusal other than confirmation as an error notice', async () => {
    mockApi(routes(EXAM_GMI_211, { 'POST /api/exam-supervisors': json({ error: 'FORBIDDEN', message: 'Bu işlem için yetkiniz yok.' }, 403) }))
    await open(EXAM_GMI_211, 'admin')
    await fill(byLabel<HTMLSelectElement>('GMI 211 için gözetmen seç'), 'u-mehmet')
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
    expect(pageText()).not.toContain('gözetmen eksik')
  })

  it('delete dialog states accepted supervisions are kept', async () => {
    mockApi(routes(EXAM_GMI_211, { 'DELETE /api/exams': { message: 'Sınav silindi' } }))
    await open(EXAM_GMI_211, 'admin')
    await press('Sınavı sil')

    // Değişen metin: "Sınavı sil?" → "Bu sınav silinsin mi?"
    expect(headings()).toContain('Bu sınav silinsin mi?')
    expect(pageText()).toContain('1 bekleyen gözetmenlik görevi kaldırılacak')
    expect(pageText()).toContain('2 kabul edilmiş görev ve puanı korunacak')
    expect(sent('DELETE', '/api/exams')).toHaveLength(0)
    await press('Vazgeç')
    expect(sent('DELETE', '/api/exams')).toHaveLength(0)
  })

  it('deleting sends the exam id once confirmed and goes back to the calendar', async () => {
    mockApi(routes(EXAM_GMI_211, { 'DELETE /api/exams': { message: 'Sınav silindi' }, 'GET /api/exams': [] }))
    await open(EXAM_GMI_211, 'admin')
    await press('Sınavı sil')
    const confirm = queryAllByRole('button', { name: 'Sınavı sil', within: getByRole('alertdialog') })[0]
    await click(confirm)
    await flush()

    expect(sent('DELETE', '/api/exams')[0].query.get('id')).toBe('exam-211')
    expect(nav.push).toHaveBeenLastCalledWith('/calendar', { scroll: false })
  })
})

describe('exam record for a dekan', () => {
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
