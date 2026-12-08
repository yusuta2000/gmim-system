import { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { CalendarScreen } from '@/features/calendar/components/calendar-screen'
import { EXAM_GMI_211, EXAM_GMI_211_FOR_CAN, EXAM_MAT_103 } from '@/test/fixtures'
import { alerts, buttons, byLabel, fill, findButton, flush, getByRole, headings, json, labelOf, mockApi, nav, pageText, press, renderScreen, sent, status, useScreenHistory, type ApiCall } from '@/test/screen'
import { click, submit } from '@/test/render'
import { recordHeadButton } from '@/components/design-system'
import { istanbulDay } from '@/lib/format'

// The calendar screen (D5b): exams as MonthGrid, the weekly programme, and the two add forms. What a manager does on
// one exam (supervisors, barem, delete) moved with the old exam card to the exam's record (exam-record.test.tsx).
const people = [
  { id: 'u-emre', name: 'Emre Aydın', role: 'user', isActive: true },
  { id: 'u-mehmet', name: 'Mehmet Kaplan', role: 'user', isActive: true },
]
const schedule = [
  { id: 'w-1', assistantId: 'u-emre', dayOfWeek: 2, timeSlot: '10:00-12:00', description: 'GMI 105 laboratuvar', assistant: { id: 'u-emre', name: 'Emre Aydın' } },
  { id: 'w-2', assistantId: 'u-ayse', dayOfWeek: 5, timeSlot: '13:30-15:30', description: 'MAT 103 ders', assistant: { id: 'u-ayse', name: 'Ayşe Yıldırım' } },
]
const routes = (exams: unknown, extra: Record<string, unknown> = {}) => ({
  'GET /api/exams': exams,
  'GET /api/weekly-schedule': schedule,
  'GET /api/people': people,
  'GET /api/calendar/tasks': [],
  'GET /api/points': { people: [], summary: { equalShare: 0, activeCount: 0, totalPoints: 0 }, period: null },
  ...extra,
})
const DEC = 'date=2026-12-08'
const agenda = `${DEC}&view=agenda`
const desktop = () => document.querySelector('[data-layout="desktop"]')!
const blocks = () => [...desktop().querySelectorAll<HTMLButtonElement>('[data-part="event-block"]')]
// Spec 2026-12-03 §2: an event opens its card in place; the card's action is the way on to the record.
const cardAction = async (block: Element) => {
  await click(block)
  return document.querySelector<HTMLAnchorElement>('[data-part="event-card"] a[href*="acik=exam:"]')!
}

describe('calendar for an Ar.Gör', () => {
  it('user sees only their own exam in the list, with no counts or other names', async () => {
    mockApi(routes([EXAM_GMI_211_FOR_CAN]))
    await renderScreen(<CalendarScreen />, { role: 'user', path: '/calendar', search: agenda })

    expect(desktop().textContent).toContain('GMI 211 Termodinamik I')
    for (const hidden of ['eksik', '/4', 'Emre Aydın', 'Burak Demir']) expect(pageText(), hidden).not.toContain(hidden)
  })

  it('user cannot add exams or schedule entries', async () => {
    mockApi(routes([EXAM_GMI_211_FOR_CAN]))
    await renderScreen(<CalendarScreen />, { role: 'user', path: '/calendar', search: agenda })

    for (const label of ['Sınav ekle', 'Program ekle', 'Takvim işlemleri']) expect(findButton(label), label).toBeUndefined()
  })

  it('user does not ask for the people list or the baremler', async () => {
    mockApi(routes([EXAM_GMI_211_FOR_CAN]))
    await renderScreen(<CalendarScreen />, { role: 'user', path: '/calendar', search: agenda })

    expect(sent('GET', '/api/people')).toHaveLength(0)
    expect(sent('GET', '/api/categories')).toHaveLength(0)
  })

  it("user's exam block in the month opens its card, leads to the record and shows kind color + status icon", async () => {
    mockApi(routes([EXAM_GMI_211_FOR_CAN]))
    await renderScreen(<CalendarScreen />, { role: 'user', path: '/calendar', search: DEC })

    const [block] = blocks()
    expect(block.hasAttribute('data-tone')).toBe(false)
    expect(block.getAttribute('data-kind')).toBe('exam')
    expect(block.getAttribute('data-status')).toBe('pending')
    expect(block.querySelector('[data-status-icon="pending"] svg')).not.toBeNull()
    expect(block.className).toContain('bg-kind-exam-bg')
    expect(block.textContent).not.toContain('eksik')
    const action = await cardAction(block)
    // The exam opens in the Takvim, its date kept (ADR-0029).
    expect(action.getAttribute('href')).toBe(`/calendar?${DEC}&acik=exam:exam-211`)
    expect(action.textContent).toBe('Aç')
    const card = document.querySelector('[data-part="event-card"]')!.textContent!
    expect(card).toContain('Yanıtınızı bekliyor')
    for (const hidden of ['eksik', 'Emre Aydın', 'kabul etti']) expect(card, hidden).not.toContain(hidden)
  })

  it('shows their own tasks on the calendar as all-day events, and their card', async () => {
    const task = { id: 'task-1', date: '2026-12-09T00:00:00.000Z', description: 'MÜDEK öz değerlendirme raporu', status: 'pending', points: 3, source: 'external', assistant: { id: 'user-1', name: 'Can' }, category: { id: 'c', name: 'MÜDEK' } }
    mockApi(routes([EXAM_GMI_211_FOR_CAN], { 'GET /api/calendar/tasks': [task] }))
    await renderScreen(<CalendarScreen />, { role: 'user', path: '/calendar', search: DEC })

    const block = blocks().find((b) => b.getAttribute('data-kind') === 'task')!
    // A reported task waits for approval, as its card says ("Onay bekliyor"), not for an answer.
    expect(block.getAttribute('data-status')).toBe('awaiting-approval')
    expect(block.getAttribute('aria-label')).toContain('onay bekliyor')
    expect(block.querySelector('[data-status-icon="awaiting-approval"] svg')).not.toBeNull()
    expect(block.className).toContain('bg-kind-task-bg')
    expect(block.textContent).toBe('MÜDEK öz değerlendirme raporu')
    await click(block)
    const card = document.querySelector('[data-part="event-card"]')!
    expect(card.textContent).toContain('Onay bekliyor')
    expect(card.querySelector('a')!.getAttribute('href')).toMatch(/^\/calendar\?.*acik=task:task-1$/)
  })

  it('user empty state does not suggest adding an exam', async () => {
    mockApi(routes([]))
    await renderScreen(<CalendarScreen />, { role: 'user', path: '/calendar' })

    expect(pageText()).toContain('Size atanmış bir sınav gözetmenliği yok.')
    expect(pageText()).not.toMatch(/ekle/i)
  })
})

describe('calendar for a manager', () => {
  it('keeps the face switch, the person select and the view switch on one row on Kişi face, and hides person select on Benim', async () => {
    mockApi(routes([EXAM_GMI_211], { 'GET /api/people/u-emre/summary': { id: 'u-emre', name: 'Emre Aydın', totalPoints: 24 } }))
    const benim = await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar', search: `${DEC}&yuz=benim` })

    const benimToolbar = benim.container.querySelector('[data-part="calendar-toolbar"]')!
    expect(benimToolbar.querySelector('[aria-label="Takvim yüzü"]')).not.toBeNull()
    expect(benimToolbar.querySelector('select')).toBeNull()
    expect(benimToolbar.querySelector('[aria-label="Görünüm"]')).not.toBeNull()
    expect(benimToolbar.querySelector('h2')).not.toBeNull()
    expect(benim.container.querySelector('[data-layout="desktop"] h2')).toBeNull()

    const kisi = await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar', search: `${DEC}&person=u-emre` })
    const kisiToolbar = kisi.container.querySelector('[data-part="calendar-toolbar"]')!
    expect(kisiToolbar.querySelector('select')).not.toBeNull()
  })

  it('marks the exam open in the Peek in the grid', async () => {
    mockApi(routes([EXAM_GMI_211, EXAM_MAT_103], { 'GET /api/people/u-emre/summary': { id: 'u-emre', name: 'Emre Aydın', totalPoints: 24 } }))
    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar', search: `${DEC}&person=u-emre&acik=exam:exam-211` })

    expect(blocks().filter((b) => b.hasAttribute('data-open')).map((b) => b.textContent)).toEqual([expect.stringContaining('GMI 211')])
  })

  it('manager sees what is missing in the calendar grid and opens the exam from it', async () => {
    mockApi(routes([EXAM_GMI_211, EXAM_MAT_103], { 'GET /api/people/u-emre/summary': { id: 'u-emre', name: 'Emre Aydın', totalPoints: 24 } }))
    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar', search: `${DEC}&person=u-emre` })

    const gmi = blocks().find((b) => b.textContent?.includes('GMI 211'))!
    expect(gmi.textContent).toContain('1 eksik')
    const action = await cardAction(gmi)
    // The exam opens in the Takvim, its date kept (ADR-0029).
    expect(action.getAttribute('href')).toBe(`/calendar?${DEC}&person=u-emre&acik=exam:exam-211`)
    expect(action.textContent).toBe('Aç')
    const card = document.querySelector('[data-part="event-card"]')!.textContent!
    expect(card).toContain('Ne zaman')
    expect(card).toContain('Nerede')
    expect(card).toContain('Gözetmen3 atandı · 4 gerekli')
    // Names are the panel's (ADR-0017 4-K1).
    expect(card).not.toContain('Emre Aydın')
  })

  it('manager empty state offers adding an exam', async () => {
    mockApi(routes([]))
    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar', search: 'yuz=benim' })

    expect(pageText()).toContain('Henüz sınav yok. Sınav ekle ile ilk sınavı ekleyin.')
    expect(findButton('Sınav ekle')).toBeDefined()
  })

  it('dekan links keep the department', async () => {
    mockApi(routes([EXAM_GMI_211], { 'GET /api/people/u-emre/summary': { id: 'u-emre', name: 'Emre Aydın', totalPoints: 24 } }))
    await renderScreen(<CalendarScreen />, { role: 'dekan', department: 'DUIM', path: '/calendar', search: `${DEC}&person=u-emre` })

    expect((await cardAction(blocks()[0])).getAttribute('href')).toBe(`/calendar?${DEC}&person=u-emre&department=DUIM&acik=exam:exam-211`)
  })

  it('keeps calendar controls at touch size and compact on desktop pointer', async () => {
    mockApi(routes([]))
    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar' })
    expect([...findButton('Bölüm')!.classList]).toEqual(expect.arrayContaining(['h-6', 'any-pointer-coarse:h-11']))
  })

  // DESIGN.md "Layout": measures come from tokens; the programme's day reads at the reading width.
  it('keeps the weekly programme at the reading width token', async () => {
    mockApi(routes([]))
    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar', search: 'domain=schedule' })
    const day = document.querySelector('section[aria-label="Salı"]')!
    expect(day.className.split(' ')).toContain('max-w-(--read-w)')
  })

  // DESIGN.md "Inputs": every field is the shared control: control border, 32 px with a mouse, 44 px with touch.
  it('draws the person picker as the shared field control', async () => {
    mockApi(routes([], { 'GET /api/people/u-emre/summary': { id: 'u-emre', name: 'Emre Aydın', totalPoints: 24 } }))
    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar', search: 'person=u-emre' })
    expect([...byLabel('Kimin takvimi').classList]).toEqual(expect.arrayContaining(['h-(--control-h)', 'border-control-border']))
    expect([...byLabel('Kimin takvimi').classList]).not.toContain('border-hairline')
  })

  it('uses 16 px for native exam date and time fields on touch', async () => {
    mockApi(routes([]))
    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar' })
    await press('Sınav ekle')
    for (const label of ['Tarih', 'Başlangıç', 'Bitiş']) {
      // The shared field control (design-system/field.tsx): control height token, 16 px text on any touch pointer.
      expect([...byLabel(label).classList]).toEqual(expect.arrayContaining(['h-(--control-h)', 'any-pointer-coarse:text-base']))
    }
  })

  it('capitalizes all characters of the course code', async () => {
    mockApi(routes([]))
    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar' })
    await press('Sınav ekle')
    expect(byLabel('Ders kodu').getAttribute('autocapitalize')).toBe('characters')
  })

  it('creates an exam from the form with the department', async () => {
    mockApi(routes([], { 'POST /api/exams': { message: 'ok' } }))
    await renderScreen(<CalendarScreen />, { role: 'baskan', path: '/calendar', search: agenda })
    await press('Sınav ekle')

    expect(headings()).toContain('Yeni sınav')
    await fill(byLabel('Ders kodu'), 'GMI 211')
    await fill(byLabel('Ders adı'), 'Termodinamik I')
    await fill(byLabel('Tarih'), '2026-12-08')
    await fill(byLabel('Başlangıç'), '09:30')
    await fill(byLabel('Bitiş'), '11:30')
    await submit(byLabel('Ders kodu').closest('form')!)

    // The weekday comes from the date (8 December 2026 is a Tuesday), so it cannot disagree with it.
    expect(sent('POST', '/api/exams')[0].body).toMatchObject({ courseCode: 'GMI 211', courseName: 'Termodinamik I', date: '2026-12-08', day: 'Salı', timeSlot: '09:30-11:30', requiredSupervisors: 1, department: 'GMIM' })
  })

  it('the exam form says what is missing under each field and sends nothing', async () => {
    mockApi(routes([], { 'POST /api/exams': { message: 'ok' } }))
    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar' })
    await press('Sınav ekle')
    await fill(byLabel('Tarih'), '')
    await fill(byLabel('Başlangıç'), '11:30')
    await fill(byLabel('Bitiş'), '09:30')
    await press('Sınavı kaydet')

    expect(alerts()).toEqual(expect.arrayContaining(['Ders kodunu yazın.', 'Ders adını yazın.', 'Sınav tarihini seçin.', 'Bitiş, başlangıçtan sonra olmalı.']))
    expect(document.activeElement).toBe(byLabel('Ders kodu'))
    expect(sent('POST', '/api/exams')).toHaveLength(0)
  })

  // ADR-0031 madde 4: one main action in the page head; "Program ekle" is in the head's "⋯" menu.
  it('the weekly programme can be added to by a manager from the page head menu', async () => {
    mockApi(routes([EXAM_GMI_211]))
    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar', search: agenda })
    expect(findButton('Program ekle')).toBeUndefined()
    const more = findButton('Takvim işlemleri')!
    expect(more.closest('header')).not.toBeNull()
    more.focus()
    await act(async () => { more.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })) })
    await flush()
    await click(getByRole('menuitem', { name: 'Program ekle' }))
    await flush()

    expect(headings()).toContain('Haftalık program kaydı')
  })

  // E3.6 review 26 (Fatih, 2026-12-07): a screen reader and Tab reach the main action first; the "⋯" keeps its place on
  // the screen, left of "Sınav ekle", by flex order alone.
  it('reads "Sınav ekle" before the head menu, which still sits first on the screen', async () => {
    mockApi(routes([EXAM_GMI_211]))
    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar', search: agenda })
    const add = findButton('Sınav ekle')!
    const more = findButton('Takvim işlemleri')!
    expect(add.compareDocumentPosition(more) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(more.className.split(' ')).toContain('order-first')
  })

  // E3.6 review 28 (Fatih, 2026-12-07): the head's "⋯" is the record head's icon button, not a ghost button tinted here.
  it('draws the head menu trigger as the record head\'s icon button', async () => {
    mockApi(routes([EXAM_GMI_211]))
    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar', search: agenda })
    const more = findButton('Takvim işlemleri')!
    expect(more.className.split(' ').filter((name) => name !== 'order-first').sort()).toEqual(recordHeadButton.split(' ').sort())
  })
})

// Spec 2026-12-03 §3, ADR-0002 madde 1b: a manager can open one person's calendar; an Ar.Gör cannot.
describe('person calendar', () => {
  const assistant = { id: 'u-emre', name: 'Emre Aydın' }
  const summary = { ...assistant, totalPoints: 24 }
  const januaryExam = { ...EXAM_GMI_211, id: 'exam-january', date: '2027-01-05T00:00:00.000Z', day: 'Salı' }

  beforeEach(() => {
    vi.setSystemTime(new Date('2026-12-14T22:00:00Z'))
  })
  afterEach(() => vi.useRealTimers())

  it('a manager picks a person on Kişi face and the address keeps them', async () => {
    mockApi(routes([EXAM_GMI_211, EXAM_MAT_103], { 'GET /api/people/u-emre/summary': summary }))
    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar', search: `${DEC}&person=u-emre` })

    const picker = byLabel<HTMLSelectElement>('Kimin takvimi')
    expect([...picker.options].map((o) => o.textContent)).toEqual(['Herkes', 'Emre Aydın', 'Mehmet Kaplan'])
    await fill(picker, 'u-mehmet')
    expect(nav.replace).toHaveBeenLastCalledWith('/calendar?date=2026-12-08&person=u-mehmet')
  })

  it("shows only that person's exams, tasks and weekly lessons, with this month's count and their points", async () => {
    const task = { id: 'task-2', date: '2026-12-10T00:00:00.000Z', description: 'Toplantı tutanağı', status: 'approved', points: 2, source: 'auto_assigned', assistant, category: null }
    mockApi(routes([EXAM_GMI_211, EXAM_MAT_103], { 'GET /api/calendar/tasks': [task], 'GET /api/people/u-emre/summary': summary }))
    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar', search: `${DEC}&person=u-emre&view=month` })

    const kinds = blocks().map((b) => `${b.getAttribute('data-kind')} ${b.textContent}`)
    expect(kinds.filter((k) => k.startsWith('exam'))).toEqual([expect.stringContaining('GMI 211')])
    expect(kinds).toContain('task Toplantı tutanağı')
    // Emre teaches on Tuesdays 10:00-12:00 (the weekly programme): every Tuesday of December.
    expect(kinds.filter((k) => k.startsWith('lesson'))).toHaveLength(5)
    expect(sent('GET', '/api/calendar/tasks').map((call) => call.query.get('assistantId'))).toEqual(expect.arrayContaining(['u-emre']))
    expect(sent('GET', '/api/calendar/tasks').every((call) => call.query.get('assistantId') === 'u-emre')).toBe(true)
    expect(pageText()).toContain('Emre Aydın: bu ay 1 gözetmenlik, 1 görev, toplam 24 puan.')
  })

  it.each(['', '&date=2026-02-30'])('uses the selected person’s next exam month for both the grid and summary (%j)', async (date) => {
    const otherPersonExam = { ...EXAM_MAT_103, date: '2026-12-16T00:00:00.000Z', day: 'Çarşamba' }
    const task = { status: 'approved', points: 2, source: 'auto_assigned', assistant, category: null }
    const tasks = [
      { ...task, id: 'task-december', date: '2026-12-30T00:00:00.000Z', description: 'Aralık tutanağı' },
      { ...task, id: 'task-january', date: '2027-01-06T00:00:00.000Z', description: 'Ocak tutanağı' },
    ]
    mockApi(routes([januaryExam, otherPersonExam], {
      'GET /api/people/u-emre/summary': summary,
      'GET /api/calendar/tasks': ({ query }: ApiCall) => tasks.filter((entry) => {
        const day = entry.date.slice(0, 10)
        return day >= query.get('from')! && day <= query.get('to')!
      }),
    }))
    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar', search: `person=u-emre&view=month${date}` })

    expect(headings()).toEqual(expect.arrayContaining(['Ocak 2027', '5 Ocak Salı']))
    expect(blocks().filter((block) => block.getAttribute('data-kind') === 'task').map((block) => block.textContent)).toEqual(['Aralık tutanağı', 'Ocak tutanağı'])
    expect(pageText()).toContain('Emre Aydın: bu ay 1 gözetmenlik, 1 görev, toplam 24 puan.')
    expect(sent('GET', '/api/calendar/tasks').map((call) => Object.fromEntries(call.query))).toEqual([
      { department: 'GMIM', from: '2026-12-25', to: '2027-02-07', assistantId: 'u-emre' },
    ])
  })

  it('honors a valid address day before considering the next exam', async () => {
    mockApi(routes([januaryExam], { 'GET /api/people/u-emre/summary': summary }))
    await renderScreen(<CalendarScreen />, { role: 'baskan', path: '/calendar', search: 'date=2026-12-20&person=u-emre' })

    expect(headings()).toEqual(expect.arrayContaining(['14\u201320 Aralık 2026', '20 Aralık Pazar']))
    expect(pageText()).toContain('Emre Aydın: bu ay gözetmenlik yok, görev yok, toplam 24 puan.')
    await press('Gün')
    expect(nav.replace).toHaveBeenLastCalledWith('/calendar?date=2026-12-20&person=u-emre&view=day')
  })

  it('uses the latest past exam when the selected person has no upcoming exam', async () => {
    const novemberExam = { ...EXAM_GMI_211, id: 'exam-november', date: '2026-11-27T00:00:00.000Z', day: 'Cuma' }
    mockApi(routes([EXAM_GMI_211, novemberExam], { 'GET /api/people/u-emre/summary': summary }))
    await renderScreen(<CalendarScreen />, { role: 'dekan', path: '/calendar', search: 'person=u-emre' })

    expect(headings()).toEqual(expect.arrayContaining(['7\u201313 Aralık 2026', '8 Aralık Salı']))
    expect(pageText()).toContain('Emre Aydın: bu ay 1 gözetmenlik, görev yok, toplam 24 puan.')
  })

  it('uses Istanbul today when the selected person has no exam', async () => {
    // It is already 1 December in Istanbul and still 30 November in UTC.
    vi.setSystemTime(new Date('2026-11-30T22:00:00Z'))
    mockApi(routes([EXAM_MAT_103], { 'GET /api/people/u-emre/summary': summary }))
    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar', search: 'person=u-emre' })

    expect(headings()).toEqual(expect.arrayContaining(['30 Kasım \u2013 6 Aralık 2026', '1 Aralık Salı']))
    expect(pageText()).toContain('Emre Aydın: bu ay gözetmenlik yok, görev yok, toplam 24 puan.')
    expect(sent('GET', '/api/calendar/tasks').map((call) => Object.fromEntries(call.query))).toEqual([
      { department: 'GMIM', from: '2026-11-24', to: '2027-01-07', assistantId: 'u-emre' },
    ])
  })

  it.each([
    ['pending', () => new Promise(() => {})],
    ['failed', () => json({ error: 'X' }, 500)],
  ])('omits the task count while the request is %s', async (_state, reply) => {
    mockApi(routes([januaryExam], { 'GET /api/people/u-emre/summary': summary, 'GET /api/calendar/tasks': reply }))
    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar', search: 'person=u-emre' })

    expect(pageText()).toContain('Emre Aydın: bu ay 1 gözetmenlik, toplam 24 puan.')
    expect(pageText()).not.toContain('görev yok')
  })

  it('keeps the person’s total points visible when the exams fail to load', async () => {
    mockApi(routes([], {
      'GET /api/exams': json({ error: 'Sınavlar alınamadı' }, 500),
      'GET /api/people/u-emre/summary': summary,
    }))
    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar', search: 'person=u-emre' })

    expect(pageText()).toContain('Takvim yüklenemedi.')
    expect(pageText()).toContain('Emre Aydın: toplam 24 puan.')
    expect(sent('GET', '/api/calendar/tasks')).toHaveLength(0)
  })

  it('an Ar.Gör has no person picker and the address cannot ask for someone else', async () => {
    mockApi(routes([EXAM_GMI_211_FOR_CAN]))
    await renderScreen(<CalendarScreen />, { role: 'user', path: '/calendar', search: 'person=u-emre' })

    expect(pageText()).not.toContain('Kimin takvimi')
    expect(headings()).toContain('8 Aralık Salı')
    expect(sent('GET', '/api/people/u-emre/summary')).toHaveLength(0)
    expect(sent('GET', '/api/calendar/tasks').map((call) => Object.fromEntries(call.query))).toEqual([
      { department: 'GMIM', from: '2026-11-24', to: '2027-01-07' },
    ])
  })
})

describe('calendar address', () => {
  it('keeps domain, view and date in the URL', async () => {
    mockApi(routes([EXAM_GMI_211_FOR_CAN]))
    await renderScreen(<CalendarScreen />, { role: 'user', path: '/calendar', search: 'date=2026-12-08&view=week' })

    await press('Sonraki hafta')
    expect(nav.replace).toHaveBeenLastCalledWith('/calendar?date=2026-12-15&view=week')
    await press('Önceki hafta')
    expect(nav.replace).toHaveBeenLastCalledWith('/calendar?date=2026-12-01&view=week')
    await press('Gün')
    expect(nav.replace).toHaveBeenLastCalledWith('/calendar?date=2026-12-08&view=day')
    await press('Haftalık program')
    expect(nav.replace).toHaveBeenLastCalledWith('/calendar?date=2026-12-08&view=week&domain=schedule')
  })

  it('writes view=month when switching to month, and moves a whole month', async () => {
    mockApi(routes([EXAM_GMI_211_FOR_CAN, EXAM_MAT_103]))
    await renderScreen(<CalendarScreen />, { role: 'user', path: '/calendar', search: 'date=2026-12-08&view=week' })
    await press('Ay')
    expect(nav.replace).toHaveBeenLastCalledWith('/calendar?date=2026-12-08&view=month')
    // Next month has no exam: the 1st is selected.
    await renderScreen(<CalendarScreen />, { role: 'user', path: '/calendar', search: 'date=2026-12-08&view=month' })
    const next = buttons().filter((b) => labelOf(b) === 'Sonraki ay')[0]
    next.click()
    expect(nav.replace).toHaveBeenLastCalledWith('/calendar?date=2027-01-01&view=month')
  })

  it('reads domain, view and date from the URL', async () => {
    mockApi(routes([EXAM_MAT_103]))
    await renderScreen(<CalendarScreen />, { role: 'user', path: '/calendar', search: 'date=2026-12-11&view=week' })

    expect(headings()).toContain('7\u201313 Aralık 2026')
    expect(findButton('Hafta')?.getAttribute('aria-pressed')).toBe('true')
    expect(findButton('Sınavlar')?.getAttribute('aria-pressed')).toBe('true')
  })

  it('without a date opens on the nearest exam', async () => {
    mockApi(routes([EXAM_MAT_103]))
    await renderScreen(<CalendarScreen />, { role: 'user', path: '/calendar' })

    // The phone list under the grid shows the selected day.
    expect(headings()).toContain('11 Aralık Cuma')
  })

  it('treats an impossible date in the address as no date', async () => {
    mockApi(routes([EXAM_MAT_103]))
    await renderScreen(<CalendarScreen />, { role: 'user', path: '/calendar', search: 'date=2026-13-45' })

    expect(headings()).toContain('11 Aralık Cuma')
  })

  it('treats a date that does not exist in its month as no date', async () => {
    mockApi(routes([EXAM_MAT_103]))
    await renderScreen(<CalendarScreen />, { role: 'user', path: '/calendar', search: 'date=2026-02-30' })

    expect(headings()).toContain('11 Aralık Cuma')
  })

  it('shows the weekly programme grouped by day, with delete only for managers', async () => {
    mockApi(routes([]))
    await renderScreen(<CalendarScreen />, { role: 'user', path: '/calendar', search: 'domain=schedule' })
    expect(headings()).toEqual(expect.arrayContaining(['Salı', 'Cuma']))
    expect(pageText()).toContain('GMI 105 laboratuvar')
    expect(buttons().filter((b) => /programını sil$/.test(labelOf(b)))).toHaveLength(0)
  })

  it('weekly schedule shows only own entries to a user', async () => {
    // The API answers a user with their own entries only (ADR-0002); the screen shows them without a name column.
    const own = [{ id: 'w-9', assistantId: 'user-1', dayOfWeek: 3, timeSlot: '13:30-15:30', description: 'FIZ 101 laboratuvar', assistant: { id: 'user-1', name: 'Can Öztürk' } }]
    mockApi({ ...routes([]), 'GET /api/weekly-schedule': own })
    await renderScreen(<CalendarScreen />, { role: 'user', path: '/calendar', search: 'domain=schedule' })

    expect(sent('GET', '/api/weekly-schedule')[0].query.get('department')).toBe('GMIM')
    expect(pageText()).toContain('FIZ 101 laboratuvar')
    expect(pageText()).not.toContain('Can Öztürk')
    expect(buttons().filter((b) => /programını sil$/.test(labelOf(b)))).toHaveLength(0)
  })

  it('week view places blocks by time', async () => {
    mockApi(routes([EXAM_MAT_103]))
    await renderScreen(<CalendarScreen />, { role: 'user', path: '/calendar', search: 'date=2026-12-11&view=week' })

    const column = desktop().querySelector<HTMLElement>('[data-week-day="2026-12-11"]')!
    const [block] = column.querySelectorAll<HTMLElement>('[data-part="event-block"]')
    // MAT 103 is 09:30-11:30: an hour and a half after 08:00 at 44px an hour, two hours tall.
    expect([...column.parentElement!.classList]).toContain('[--week-hour:44px]')
    expect(block.style.top).toBe('calc(1.5 * var(--week-hour))')
    expect(block.style.height).toBe('calc(2 * var(--week-hour))')
    // The hour column is tabular figures.
    const hours = [...desktop().querySelectorAll('[data-numeric="true"]')].map((el) => el.textContent)
    expect(hours).toEqual(expect.arrayContaining(['08:00', '20:00']))
  })

  it('manager can delete a programme entry', async () => {
    mockApi(routes([], { 'DELETE /api/weekly-schedule': { ok: true } }))
    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar', search: 'domain=schedule' })
    await press('GMI 105 laboratuvar programını sil')
    expect(sent('DELETE', '/api/weekly-schedule')).toHaveLength(0)
    await press('Kaydı sil')

    expect(sent('DELETE', '/api/weekly-schedule')[0].query.get('id')).toBe('w-1')
  })
})

describe('calendar states', () => {
  it('shows a status region while loading', async () => {
    mockApi(routes(() => new Promise(() => {})))
    await renderScreen(<CalendarScreen />, { path: '/calendar', search: agenda })

    expect(status().map((el) => el.getAttribute('aria-label'))).toContain('Sınavlar yükleniyor')
  })

  it('shows the empty programme text', async () => {
    mockApi({ ...routes([]), 'GET /api/weekly-schedule': [] })
    await renderScreen(<CalendarScreen />, { path: '/calendar', search: 'domain=schedule' })

    expect(pageText()).toContain('Haftalık program kaydı yok.')
  })

  it('shows an error with a retry button', async () => {
    let attempt = 0
    mockApi(routes(() => (++attempt === 1 ? json({ error: 'X' }, 500) : [EXAM_GMI_211_FOR_CAN])))
    await renderScreen(<CalendarScreen />, { path: '/calendar', search: agenda })

    expect(alerts().join()).toContain('Takvim yüklenemedi.')
    await press('Yeniden dene')
    expect(desktop().textContent).toContain('GMI 211 Termodinamik I')
  })

  it('says clashes may be missing when the programme cannot be read', async () => {
    mockApi({ ...routes([EXAM_GMI_211_FOR_CAN]), 'GET /api/weekly-schedule': json({ error: 'X' }, 500) })
    await renderScreen(<CalendarScreen />, { path: '/calendar', search: agenda })

    expect(alerts().join()).toContain('sınav çakışmaları gösterilemiyor')
  })
})

describe('single desktop toolbar row (ADR-0043 madde 2)', () => {
  beforeEach(() => {
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query.includes('1024px') || query.includes('1280px') || query.includes('pointer: fine'),
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    }) as MediaQueryList)
  })
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  const toolbarControls = (toolbar: Element) =>
    [...toolbar.querySelectorAll<HTMLElement>('button, select')].map((el) => {
      if (el.tagName === 'SELECT') {
        const label = toolbar.querySelector<HTMLLabelElement>(`label[for="${el.id}"]`)
        return label?.textContent?.trim() ?? ''
      }
      return labelOf(el as HTMLButtonElement)
    })

  const assertPeriodHeading = (toolbar: Element, expectedText: string) => {
    const heading = toolbar.querySelector<HTMLHeadingElement>('h2')
    expect(heading).not.toBeNull()
    expect(heading!.getAttribute('aria-live')).toBe('polite')
    expect(heading!.textContent).toBe(expectedText)
    expect(heading!.className.split(/\s+/)).toEqual(expect.arrayContaining(['text-list-title', 'tabular-nums']))
    expect(heading!.className).not.toContain('text-figure')
    const nextBtn = toolbar.querySelector('button[aria-label^="Sonraki"]')!
    const viewSwitch = toolbar.querySelector('[aria-label="Görünüm"]')!
    expect(Boolean(nextBtn.compareDocumentPosition(heading!) & Node.DOCUMENT_POSITION_FOLLOWING)).toBe(true)
    expect(Boolean(heading!.compareDocumentPosition(viewSwitch) & Node.DOCUMENT_POSITION_FOLLOWING)).toBe(true)
  }

  it('orders toolbar controls and keyboard focus identically across Bölüm, Benim, Kişi, and Ar.Gör', async () => {
    mockApi(routes([EXAM_GMI_211], { 'GET /api/people/u-emre/summary': { id: 'u-emre', name: 'Emre Aydın', totalPoints: 24 } }))

    const cases: Array<{ name: string; role: 'admin' | 'user'; search: string; expectedControls: string[] }> = [
      {
        name: 'Bölüm',
        role: 'admin',
        search: DEC,
        expectedControls: ['Bölüm', 'Benim', 'Bugün', 'Önceki hafta', 'Sonraki hafta', 'Gün', 'Hafta', 'Ay'],
      },
      {
        name: 'Benim',
        role: 'admin',
        search: `${DEC}&yuz=benim`,
        expectedControls: ['Bölüm', 'Benim', 'Bugün', 'Önceki hafta', 'Sonraki hafta', 'Gün', 'Hafta', 'Ay'],
      },
      {
        name: 'Kişi',
        role: 'admin',
        search: `${DEC}&person=u-emre`,
        expectedControls: ['Bölüm', 'Benim', 'Kimin takvimi', 'Bugün', 'Önceki hafta', 'Sonraki hafta', 'Gün', 'Hafta', 'Ay'],
      },
      {
        name: 'Ar.Gör',
        role: 'user',
        search: DEC,
        expectedControls: ['Sınavlar', 'Haftalık program', 'Bugün', 'Önceki hafta', 'Sonraki hafta', 'Gün', 'Hafta', 'Ay'],
      },
    ]

    for (const item of cases) {
      const screen = await renderScreen(<CalendarScreen />, { role: item.role, path: '/calendar', search: item.search })
      const toolbar = screen.container.querySelector('[data-part="calendar-toolbar"]')!
      expect(toolbar.closest('header [data-part="view-row"]'), item.name).not.toBeNull()
      expect(toolbarControls(toolbar), item.name).toEqual(item.expectedControls)
      assertPeriodHeading(toolbar, '7\u201313 Aralık 2026')
      // Visual order matches DOM/keyboard order: no flex order overrides inside toolbar.
      for (const el of toolbar.querySelectorAll('*')) {
        expect(el.getAttribute('class') ?? '', item.name).not.toMatch(/\border-/)
      }
      // Both SegmentedSwitches in the toolbar are compact.
      for (const group of toolbar.querySelectorAll('[role="group"]')) {
        const firstBtn = group.querySelector('button')!
        expect([...firstBtn.classList], item.name).toEqual(expect.arrayContaining(['h-6', 'any-pointer-coarse:h-11']))
      }
      await screen.unmount()
    }
  })

  it('keeps the period group visible in the toolbar without a skeleton while exams are loading', async () => {
    mockApi(routes(() => new Promise(() => {})))
    const screen = await renderScreen(<CalendarScreen />, { role: 'user', path: '/calendar', search: DEC })

    const toolbar = screen.container.querySelector('[data-part="calendar-toolbar"]')!
    expect(status().map((el) => el.getAttribute('aria-label'))).toContain('Sınavlar yükleniyor')
    expect(toolbar.querySelector('[role="status"]')).toBeNull()
    expect(toolbarControls(toolbar)).toEqual(['Sınavlar', 'Haftalık program', 'Bugün', 'Önceki hafta', 'Sonraki hafta', 'Gün', 'Hafta', 'Ay'])
    assertPeriodHeading(toolbar, '7\u201313 Aralık 2026')
  })
})

describe('page-head Sınav ekle prefill (takvim-uyum-09)', () => {
  it('prefills Tarih with ?date=2026-12-10 and leaves times empty', async () => {
    mockApi(routes([]))
    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar', search: 'date=2026-12-10' })
    await press('Sınav ekle')

    expect(byLabel<HTMLInputElement>('Tarih').value).toBe('2026-12-10')
    expect(byLabel<HTMLInputElement>('Başlangıç').value).toBe('')
    expect(byLabel<HTMLInputElement>('Bitiş').value).toBe('')
  })

  it('prefills Tarih with today when address has no date and leaves times empty', async () => {
    mockApi(routes([]))
    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar' })
    await press('Sınav ekle')

    expect(byLabel<HTMLInputElement>('Tarih').value).toBe(istanbulDay())
    expect(byLabel<HTMLInputElement>('Başlangıç').value).toBe('')
    expect(byLabel<HTMLInputElement>('Bitiş').value).toBe('')
  })

  it('updates prefilled Tarih when the selected day changes and Sınav ekle is reopened', async () => {
    mockApi(routes([]))
    function Host() {
      useScreenHistory()
      return <CalendarScreen />
    }
    await renderScreen(<Host />, { role: 'admin', path: '/calendar', search: 'date=2026-12-10' })
    await press('Sınav ekle')
    expect(byLabel<HTMLInputElement>('Tarih').value).toBe('2026-12-10')

    await press('Vazgeç')
    await press('Sonraki hafta')
    await press('Sınav ekle')

    expect(byLabel<HTMLInputElement>('Tarih').value).toBe('2026-12-17')
    expect(byLabel<HTMLInputElement>('Başlangıç').value).toBe('')
    expect(byLabel<HTMLInputElement>('Bitiş').value).toBe('')
  })

  it('uses the grid selectedDay (calendarPeriod) on Benim and Kişi faces', async () => {
    const adminExam = {
      ...EXAM_GMI_211,
      id: 'exam-admin',
      date: '2026-12-19',
      supervisors: [{ id: 'sup-admin', assistantId: 'admin-1', assistant: { id: 'admin-1', name: 'Admin' }, status: 'accepted' }],
    }
    const emreExam = {
      ...EXAM_MAT_103,
      id: 'exam-emre',
      date: '2026-12-22',
      supervisors: [{ id: 'sup-emre', assistantId: 'u-emre', assistant: { id: 'u-emre', name: 'Emre Aydın' }, status: 'accepted' }],
    }
    mockApi(routes([adminExam, emreExam], {
      'GET /api/people/u-emre/summary': { id: 'u-emre', name: 'Emre Aydın', totalPoints: 24 },
    }))

    const benim = await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar', search: 'yuz=benim' })
    await press('Sınav ekle')
    expect(byLabel<HTMLInputElement>('Tarih').value).toBe('2026-12-19')
    expect(byLabel<HTMLInputElement>('Başlangıç').value).toBe('')
    expect(byLabel<HTMLInputElement>('Bitiş').value).toBe('')
    await benim.unmount()

    await renderScreen(<CalendarScreen />, { role: 'admin', path: '/calendar', search: 'person=u-emre' })
    await press('Sınav ekle')
    expect(byLabel<HTMLInputElement>('Tarih').value).toBe('2026-12-22')
    expect(byLabel<HTMLInputElement>('Başlangıç').value).toBe('')
    expect(byLabel<HTMLInputElement>('Bitiş').value).toBe('')
  })
})
