import { describe, expect, it } from 'vitest'
import { CalendarScreen } from '@/features/calendar/components/calendar-screen'
import { EXAM_GMI_211, EXAM_GMI_211_FOR_CAN, EXAM_MAT_103, exam } from '@/test/fixtures'
import { alerts, buttons, byLabel, fill, findButton, headings, json, labelOf, mockApi, nav, pageText, press, renderScreen, sent, status, toast } from '@/test/screen'
import { click, flush, submit } from '@/test/render'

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
  { id: 'w-2', assistantId: 'u-ayse', dayOfWeek: 5, timeSlot: '13:30-15:30', description: 'MAT 103 ders', assistant: { id: 'u-ayse', name: 'Ayşe Yıldırım' } },
]
const routes = (exams: unknown, extra: Record<string, unknown> = {}) => ({
  'GET /api/exams': exams, 'GET /api/weekly-schedule': schedule, 'GET /api/people': people, 'GET /api/categories': categories, ...extra,
})
const DEC = 'date=2026-12-08'
const agenda = `${DEC}&view=agenda`

describe('calendar for an Ar.Gör', () => {
  it('user sees only their own exam and their own status, with no counts or other names', async () => {
    mockApi(routes([EXAM_GMI_211_FOR_CAN]))
    await renderScreen(<CalendarScreen />, { role: 'user', path: '/calendar', search: agenda })

    expect(pageText()).toContain('GMI 211 · Termodinamik I')
    expect(pageText()).toContain('Yanıtınız bekleniyor')
    for (const hidden of ['Atananlar', 'Reddedenler', 'gözetmen eksik', '1/4', 'Emre Aydın', 'Burak Demir']) expect(pageText(), hidden).not.toContain(hidden)
  })

  it('user cannot add exams, schedule entries, supervisors or delete', async () => {
    mockApi(routes([EXAM_GMI_211_FOR_CAN]))
    await renderScreen(<CalendarScreen />, { role: 'user', path: '/calendar', search: agenda })

    for (const label of ['Sınav ekle', 'Program ekle', 'Gözetmen ekle', 'Sınavı sil', 'Uygun gözetmenleri ata']) expect(findButton(label), label).toBeUndefined()
    expect(() => byLabel('GMI 211 için gözetmen seç')).toThrow()
  })

  it('user does not ask for the people list or the baremler', async () => {
    mockApi(routes([EXAM_GMI_211_FOR_CAN]))
    await renderScreen(<CalendarScreen />, { role: 'user', path: '/calendar', search: agenda })

    expect(sent('GET', '/api/people')).toHaveLength(0)
    expect(sent('GET', '/api/categories')).toHaveLength(0)
  })

  it('user opens an exam from the month grid and sees details without the supervisor list', async () => {
    mockApi(routes([EXAM_GMI_211_FOR_CAN]))
    await renderScreen(<CalendarScreen />, { role: 'user', path: '/calendar', search: DEC })

    expect(findButton('GMI 211 sınav ayrıntıları')?.textContent).not.toContain('/4')
    await press('GMI 211 sınav ayrıntıları')
    expect(headings()).toContain('Sınav ayrıntıları')
    expect(pageText()).toContain('Yanıtınız bekleniyor')
    expect(pageText()).not.toContain('Atananlar')
  })

  it('accepted supervision is told to the user', async () => {
    mockApi(routes([exam({ supervisors: [{ ...EXAM_GMI_211.supervisors[1], status: 'accepted' }] })]))
    await renderScreen(<CalendarScreen />, { role: 'user', path: '/calendar', search: agenda })

    expect(pageText()).toContain('Kabul ettiniz')
  })

  it('warns about a clash with their weekly programme', async () => {
    mockApi(routes([exam({ supervisors: [EXAM_GMI_211.supervisors[0]] })]))
    await renderScreen(<CalendarScreen />, { role: 'user', path: '/calendar', search: agenda })

    expect(pageText()).toContain('Program çakışması var')
  })
})

describe('calendar for a manager', () => {
  it.each(['admin', 'baskan', 'dekan'] as const)('%s sees counts, assigned people with answers and what is missing', async (role) => {
    mockApi(routes([exam({ declined: [{ id: 'u-deniz', name: 'Deniz Çelik' }] })]))
    await renderScreen(<CalendarScreen />, { role, path: '/calendar', search: agenda })

    expect(pageText()).toContain('3/4 gözetmen')
    expect(pageText()).toContain('1 gözetmen eksik')
    expect(pageText()).toContain('Atananlar')
    expect(pageText()).toContain('Emre Aydın · Kabul etti')
    expect(pageText()).toContain('Can Öztürk · Yanıt bekleniyor')
    expect(pageText()).toContain('Reddedenler')
    expect(pageText()).toContain('Deniz Çelik')
    expect(findButton('Sınav ekle')).toBeDefined()
    expect(findButton('Program ekle')).toBeDefined()
    expect(findButton('Sınavı sil')).toBeDefined()
  })

  it('manager sees the supervisor count in the month grid and opens the exam from it', async () => {
    mockApi(routes([EXAM_GMI_211, EXAM_MAT_103]))
    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar', search: DEC })

    expect(findButton('GMI 211 sınav ayrıntıları')?.textContent).toContain('3/4')
    await press('MAT 103 sınav ayrıntıları')
    expect(headings()).toContain('Sınav ayrıntıları')
    expect(pageText()).toContain('Selin Korkmaz')
  })

  it('offers only active Ar.Gör and Temsilci who are not already supervising', async () => {
    mockApi(routes([EXAM_GMI_211]))
    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar', search: agenda })

    const picker = byLabel<HTMLSelectElement>('GMI 211 için gözetmen seç')
    expect([...picker.options].map((o) => o.textContent)).toEqual(['Kişi seçin', 'Mehmet Kaplan'])
  })

  it('barem suggestion is preselected, and only active exam baremler are listed', async () => {
    mockApi(routes([exam({ id: 'exam-103', courseCode: 'MAT 103', courseName: 'Matematik I', day: 'Cuma', supervisors: [] })]))
    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar', search: agenda })

    const barem = byLabel<HTMLSelectElement>('Puan baremi (atanacak gözetmenlere yazılır)')
    expect(barem.value).toBe('tuzla-weekday-pool')
    const labels = [...barem.options].map((o) => o.textContent)
    expect(labels).toContain('Tuzla haftaiçi 1 sınav (havuz dersleri) · 2 puan (önerilen)')
    expect(labels.join()).not.toContain('Eski sınav baremi')
    expect(labels.join()).not.toContain('Toplantı')
  })

  it('adds a chosen supervisor with the chosen barem', async () => {
    mockApi(routes([EXAM_GMI_211], { 'POST /api/exam-supervisors': { message: 'Gözetmen eklendi' } }))
    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar', search: agenda })
    expect(findButton('Gözetmen ekle')?.disabled).toBe(true)
    await fill(byLabel<HTMLSelectElement>('GMI 211 için gözetmen seç'), 'u-mehmet')
    await press('Gözetmen ekle')

    expect(sent('POST', '/api/exam-supervisors')[0].body).toEqual({ examId: 'exam-211', assistantId: 'u-mehmet', categoryId: 'tuzla-weekday' })
    expect(toast.success).toHaveBeenCalledWith('Gözetmen eklendi')
  })

  it('same-day warning asks to confirm, and sends the confirmation only when accepted', async () => {
    let attempts = 0
    mockApi(routes([EXAM_GMI_211], {
      'POST /api/exam-supervisors': () => (++attempts === 1 ? json({ error: 'CONFIRM_REQUIRED', message: 'Mehmet Kaplan aynı gün MAT 103 sınavında da görevli.' }, 409) : { message: 'Gözetmen eklendi' }),
    }))
    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar', search: agenda })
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
    mockApi(routes([EXAM_GMI_211], { 'POST /api/exam-supervisors': json({ error: 'CONFIRM_REQUIRED', message: 'Aynı gün başka sınav var.' }, 409) }))
    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar', search: agenda })
    await fill(byLabel<HTMLSelectElement>('GMI 211 için gözetmen seç'), 'u-mehmet')
    await press('Gözetmen ekle')
    await press('Vazgeç')

    expect(sent('POST', '/api/exam-supervisors')).toHaveLength(1)
  })

  it('shows a refusal other than confirmation as an error notice', async () => {
    mockApi(routes([EXAM_GMI_211], { 'POST /api/exam-supervisors': json({ error: 'FORBIDDEN', message: 'Bu işlem için yetkiniz yok.' }, 403) }))
    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar', search: agenda })
    await fill(byLabel<HTMLSelectElement>('GMI 211 için gözetmen seç'), 'u-mehmet')
    await press('Gözetmen ekle')

    expect(toast.error).toHaveBeenCalledWith('Bu işlem için yetkiniz yok.')
    expect(headings()).not.toContain('Aynı gün başka sınav')
  })

  it('assigns suitable supervisors automatically with the chosen barem', async () => {
    mockApi(routes([EXAM_GMI_211], { 'POST /api/supervisor-assign': { message: '1 gözetmen atandı' } }))
    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar', search: agenda })
    await press('Uygun gözetmenleri ata')

    expect(sent('POST', '/api/supervisor-assign')[0].body).toEqual({ examId: 'exam-211', categoryId: 'tuzla-weekday' })
    expect(toast.success).toHaveBeenCalledWith('1 gözetmen atandı')
  })

  it('an exam with all supervisors has no assign controls', async () => {
    mockApi(routes([exam({ requiredSupervisors: 3 })]))
    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar', search: agenda })

    expect(findButton('Uygun gözetmenleri ata')).toBeUndefined()
    expect(pageText()).not.toContain('gözetmen eksik')
  })

  it('deleting an exam says what happens to the supervision tasks, and asks first', async () => {
    mockApi(routes([EXAM_GMI_211], { 'DELETE /api/exams': { message: 'Sınav silindi' } }))
    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar', search: agenda })
    await press('Sınavı sil')

    expect(headings()).toContain('Sınavı sil?')
    expect(pageText()).toContain('1 bekleyen gözetmenlik görevi kaldırılacak')
    expect(pageText()).toContain('2 kabul edilmiş görev ve puanı korunacak')
    expect(sent('DELETE', '/api/exams')).toHaveLength(0)
    await press('Vazgeç')
    expect(sent('DELETE', '/api/exams')).toHaveLength(0)
  })

  it('deleting sends the exam id once confirmed', async () => {
    mockApi(routes([EXAM_GMI_211], { 'DELETE /api/exams': { message: 'Sınav silindi' } }))
    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar', search: agenda })
    await press('Sınavı sil')
    const confirm = [...document.querySelectorAll('[role="alertdialog"] button')].find((b) => b.textContent?.trim() === 'Sınavı sil')!
    await click(confirm)
    await flush()

    expect(sent('DELETE', '/api/exams')[0].query.get('id')).toBe('exam-211')
  })

  it('creates an exam from the form with the department', async () => {
    mockApi(routes([], { 'POST /api/exams': { message: 'ok' } }))
    await renderScreen(<CalendarScreen />, { role: 'baskan', path: '/calendar', search: agenda })
    await press('Sınav ekle')

    expect(headings()).toContain('Yeni sınav')
    await fill(byLabel('Ders kodu'), 'GMI 211')
    await fill(byLabel('Ders adı'), 'Termodinamik I')
    await fill(byLabel('Tarih'), '2026-12-08')
    await fill(byLabel('Saat'), '09:30-11:30')
    await submit(byLabel('Ders kodu').closest('form')!)

    expect(sent('POST', '/api/exams')[0].body).toMatchObject({ courseCode: 'GMI 211', courseName: 'Termodinamik I', date: '2026-12-08', timeSlot: '09:30-11:30', requiredSupervisors: 1, department: 'GMIM' })
  })

  it('the weekly programme can be added to by a manager', async () => {
    mockApi(routes([EXAM_GMI_211]))
    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar', search: agenda })
    await press('Program ekle')

    expect(headings()).toContain('Haftalık program kaydı')
  })
})

describe('calendar address', () => {
  it('keeps domain, view and date in the URL', async () => {
    mockApi(routes([EXAM_GMI_211_FOR_CAN]))
    await renderScreen(<CalendarScreen />, { role: 'user', path: '/calendar', search: 'date=2026-12-08&view=week' })

    await press('Sonraki dönem')
    expect(nav.replace).toHaveBeenLastCalledWith('/calendar?date=2026-12-15&view=week')
    await press('Önceki dönem')
    expect(nav.replace).toHaveBeenLastCalledWith('/calendar?date=2026-12-01&view=week')
    await press('Ajanda')
    expect(nav.replace).toHaveBeenLastCalledWith('/calendar?date=2026-12-08&view=agenda')
    await press('Haftalık program')
    expect(nav.replace).toHaveBeenLastCalledWith('/calendar?date=2026-12-08&view=week&domain=schedule')
  })

  it('moves a whole month in the month view and drops the view word when going back to month', async () => {
    mockApi(routes([]))
    await renderScreen(<CalendarScreen />, { role: 'user', path: '/calendar', search: 'date=2026-12-08&view=week' })
    await press('Ay')
    expect(nav.replace).toHaveBeenLastCalledWith('/calendar?date=2026-12-08')
  })

  it('reads domain, view and date from the URL', async () => {
    mockApi(routes([EXAM_MAT_103]))
    await renderScreen(<CalendarScreen />, { role: 'user', path: '/calendar', search: 'date=2026-12-11&view=week' })

    expect(headings()).toContain('7 Ara – 13 Ara 2026')
    expect(findButton('Hafta')?.getAttribute('aria-pressed')).toBe('true')
    expect(findButton('Sınavlar')?.getAttribute('aria-pressed')).toBe('true')
  })

  it('shows the weekly programme grouped by day, with delete only for managers', async () => {
    mockApi(routes([]))
    await renderScreen(<CalendarScreen />, { role: 'user', path: '/calendar', search: 'domain=schedule' })
    expect(headings()).toEqual(expect.arrayContaining(['Salı', 'Cuma']))
    expect(pageText()).toContain('GMI 105 laboratuvar')
    expect(buttons().filter((b) => /programını sil$/.test(labelOf(b)))).toHaveLength(0)
  })

  it('manager can delete a programme entry', async () => {
    mockApi(routes([], { 'DELETE /api/weekly-schedule': { ok: true } }))
    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar', search: 'domain=schedule' })
    await press('GMI 105 laboratuvar programını sil')

    expect(sent('DELETE', '/api/weekly-schedule')[0].query.get('id')).toBe('w-1')
  })
})

describe('calendar states', () => {
  it('shows a status region while loading', async () => {
    mockApi(routes(() => new Promise(() => {})))
    await renderScreen(<CalendarScreen />, { path: '/calendar', search: agenda })

    expect(status().map((el) => el.getAttribute('aria-label'))).toContain('Sınavlar yükleniyor')
  })

  it('shows the empty state text', async () => {
    mockApi(routes([]))
    await renderScreen(<CalendarScreen />, { path: '/calendar', search: agenda })

    expect(pageText()).toContain('Bu görünümde sınav yok')
  })

  it('shows the empty programme text', async () => {
    mockApi({ ...routes([]), 'GET /api/weekly-schedule': [] })
    await renderScreen(<CalendarScreen />, { path: '/calendar', search: 'domain=schedule' })

    expect(pageText()).toContain('Haftalık program kaydı yok')
  })

  it('shows an error with a retry button', async () => {
    let attempt = 0
    mockApi(routes(() => (++attempt === 1 ? json({ error: 'X' }, 500) : [EXAM_GMI_211_FOR_CAN])))
    await renderScreen(<CalendarScreen />, { path: '/calendar', search: agenda })

    expect(alerts().join()).toContain('Sınavlar yüklenemedi')
    await press('Yeniden dene')
    expect(pageText()).toContain('GMI 211 · Termodinamik I')
  })

  it('says clashes may be missing when the programme cannot be read', async () => {
    mockApi({ ...routes([EXAM_GMI_211_FOR_CAN]), 'GET /api/weekly-schedule': json({ error: 'X' }, 500) })
    await renderScreen(<CalendarScreen />, { path: '/calendar', search: agenda })

    expect(pageText()).toContain('Çakışma bilgisi eksik olabilir')
  })
})
