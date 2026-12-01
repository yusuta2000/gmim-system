import { act } from 'react'
import { PAGE } from '@/test/copy'
import { describe, expect, it } from 'vitest'
import { ReportsScreen } from '@/features/reports/reports-screen'
import { CHANGELOG } from '@/features/reports/changelog'
import { flush } from '@/test/render'
import { alerts, buttons, findButton, headings, json, labelOf, mockApi, pageText, press, renderScreen, sent, status, toast } from '@/test/screen'

const task = (id: string, extra: Record<string, unknown> = {}) => ({ id, number: 1, description: 'GMI 211 sınavı gözetmenliği', hoursWorked: '09:30-11:30', points: 4, status: 'approved', fromCalendar: true, categoryName: 'Tuzla haftaiçi 1 sınav', ...extra })
const report = {
  checkedTasks: 12,
  duplicates: [{ assistantName: 'Emre Aydın', day: '2026-12-08', tasks: [task('t-1'), task('t-2', { fromCalendar: false })], extraTaskIds: ['t-2'], crossDate: false }],
  sameDay: [],
  mismatches: [{ assistantName: 'Mehmet Kaplan', day: '2026-12-08', task: task('t-3'), exam: { courseCode: 'MAT 103', courseName: 'Matematik I', day: 'Salı', timeSlot: '09:30-11:30' }, suggested: { id: 'c-pool', name: 'Tuzla haftaiçi (havuz)', points: 2 } }],
}
const plan = {
  since: '2026-11-01',
  actions: [
    { taskId: 'p-1', assistantName: 'Emre Aydın', day: '2026-12-08', kind: 'duplicate', needsReview: false, problem: 'Aynı sınav iki kez girilmiş.', steps: ['Görevler ekranını açın', 'Fazla görevi silin'], pointChange: -4, fix: { type: 'delete' } },
    { taskId: 'p-2', assistantName: 'Mehmet Kaplan', day: '2026-12-11', kind: 'duplicateDifferentDate', needsReview: true, problem: 'Aynı ders iki tarihle girilmiş.', steps: ['Görevleri karşılaştırın'], pointChange: -4, fix: { type: 'delete' } },
  ],
  people: [{ assistantName: 'Emre Aydın', pointChange: -4, actions: 1 }, { assistantName: 'Mehmet Kaplan', pointChange: -4, actions: 1 }],
}
const routes = (extra: Record<string, unknown> = {}) => ({ 'GET /api/reports/exam-supervision': report, 'GET /api/reports/fix-plan': plan, ...extra })

// Radix tabs switch on mouse down.
async function openTab(name: string) {
  const tab = [...document.querySelectorAll('[role="tab"]')].find((t) => t.textContent === name)!
  await act(async () => { tab.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true, button: 0 })) })
  await flush()
  await flush()
}
const tabNames = () => [...document.querySelectorAll('[role="tab"]')].map((t) => t.textContent)

describe('reports screen tabs', () => {
  it('fix-plan tab hidden for other accounts', async () => {
    mockApi(routes())
    await renderScreen(<ReportsScreen />, { role: 'admin' })

    expect(tabNames()).toEqual(['Değişiklikler', 'Gözetmenlik kontrol listesi'])
  })

  it('fix-plan tab shown to the two named accounts', async () => {
    mockApi(routes())
    await renderScreen(<ReportsScreen showFixPlan />, { role: 'admin' })

    expect(tabNames()).toEqual(['Değişiklikler', 'Gözetmenlik kontrol listesi', 'Düzeltme planı'])
  })

  it('opens on the change list with the newest entry first and its before and after', async () => {
    mockApi(routes())
    await renderScreen(<ReportsScreen />, { role: 'admin' })

    expect(headings()).toContain(PAGE.reports)
    expect(pageText()).toContain(CHANGELOG[0].title)
    expect(pageText()).toContain('Minör')
    expect(sent('GET', '/api/reports/exam-supervision')).toHaveLength(0)
  })
})

describe('supervision checklist', () => {
  it('asks for the department and shows the three lists with their counts', async () => {
    mockApi(routes())
    await renderScreen(<ReportsScreen />, { role: 'dekan', department: 'DUIM', search: 'department=DUIM' })
    await openTab('Gözetmenlik kontrol listesi')

    expect(sent('GET', '/api/reports/exam-supervision')[0].query.get('department')).toBe('DUIM')
    expect(pageText()).toContain('12 sınav/gözetmenlik görevi incelendi')
    expect(pageText()).toContain('1. Olası çift kayıt (1)')
    expect(pageText()).toContain('2. Barem önerisinden farklı puanlı takvim görevleri (1)')
    expect(pageText()).toContain('3. Aynı gün birden fazla sınav (0)')
    expect(pageText()).toContain('Aynı gün birden fazla sınavı olan yok.')
    expect(pageText()).toContain('2 puan fazla yazılmış')
    expect(pageText()).toContain('Takvim\'den girilmiş')
    expect(pageText()).toContain('Görevler ekranından girilmiş')
  })

  it('changes nothing: it has no action button', async () => {
    mockApi(routes())
    await renderScreen(<ReportsScreen />, { role: 'admin' })
    await openTab('Gözetmenlik kontrol listesi')

    expect(pageText()).toContain('Bu liste hiçbir kaydı değiştirmez')
    expect(buttons().filter((b) => !b.getAttribute('role')).map(labelOf)).toEqual([])
  })

  it('shows a status region while loading', async () => {
    mockApi(routes({ 'GET /api/reports/exam-supervision': () => new Promise(() => {}) }))
    await renderScreen(<ReportsScreen />, { role: 'admin' })
    await openTab('Gözetmenlik kontrol listesi')

    expect(status().map((el) => el.getAttribute('aria-label'))).toContain('Rapor yükleniyor')
  })

  it('shows an error with a retry button', async () => {
    let attempt = 0
    mockApi(routes({ 'GET /api/reports/exam-supervision': () => (++attempt === 1 ? json({ error: 'X' }, 500) : report) }))
    await renderScreen(<ReportsScreen />, { role: 'admin' })
    await openTab('Gözetmenlik kontrol listesi')

    expect(alerts().join()).toContain('Rapor alınamadı')
    await press('Yeniden dene')
    expect(pageText()).toContain('1. Olası çift kayıt (1)')
  })

  it('shows the empty text for every list', async () => {
    mockApi(routes({ 'GET /api/reports/exam-supervision': { checkedTasks: 0, duplicates: [], sameDay: [], mismatches: [] } }))
    await renderScreen(<ReportsScreen />, { role: 'admin' })
    await openTab('Gözetmenlik kontrol listesi')

    expect(pageText()).toContain('Olası çift kayıt bulunmadı.')
    expect(pageText()).toContain('Farklı puanlı takvim görevi bulunmadı.')
  })
})

describe('fix plan', () => {
  const selectedLabel = () => findButton(/^Seçilenleri düzelt/)?.textContent?.trim()

  it('starts with the sure rows selected and the ones to check unselected', async () => {
    mockApi(routes())
    await renderScreen(<ReportsScreen showFixPlan />, { role: 'admin' })
    await openTab('Düzeltme planı')

    expect((document.querySelector('input[aria-label^="Emre Aydın"]') as HTMLInputElement).checked).toBe(true)
    expect((document.querySelector('input[aria-label^="Mehmet Kaplan"]') as HTMLInputElement).checked).toBe(false)
    expect(selectedLabel()).toBe('Seçilenleri düzelt (1)')
    expect(pageText()).toContain('Kontrol edin')
    expect(pageText()).toContain('Fazla görevi siler.')
  })

  it('select all and clear change what would be applied', async () => {
    mockApi(routes())
    await renderScreen(<ReportsScreen showFixPlan />, { role: 'admin' })
    await openTab('Düzeltme planı')
    await press('Hepsini seç')
    expect(selectedLabel()).toBe('Seçilenleri düzelt (2)')
    await press('Seçimi kaldır')
    expect(selectedLabel()).toBe('Seçilenleri düzelt (0)')
    expect(findButton(/^Seçilenleri düzelt/)?.disabled).toBe(true)
  })

  it('shows the effect per person and applies only the chosen rows after confirmation', async () => {
    mockApi(routes({ 'POST /api/reports/fix-plan/apply': { message: '1 kayıt düzeltildi', skipped: [] } }))
    await renderScreen(<ReportsScreen showFixPlan />, { role: 'admin' })
    await openTab('Düzeltme planı')
    await press(/^Seçilenleri düzelt/)

    expect(headings()).toContain('1 kayıt düzeltilsin mi?')
    expect(sent('POST', '/api/reports/fix-plan/apply')).toHaveLength(0)
    await press('Düzelt')
    expect(sent('POST', '/api/reports/fix-plan/apply')[0].body).toEqual({ taskIds: ['p-1'] })
    expect(toast.success).toHaveBeenCalledWith('1 kayıt düzeltildi')
  })

  it('tells what was skipped as a warning, not as a success', async () => {
    mockApi(routes({ 'POST /api/reports/fix-plan/apply': { message: '0 kayıt düzeltildi.', skipped: [{ taskId: 'p-1', reason: 'Dönemi kapanmış' }] } }))
    await renderScreen(<ReportsScreen showFixPlan />, { role: 'admin' })
    await openTab('Düzeltme planı')
    await press(/^Seçilenleri düzelt/)
    await press('Düzelt')

    expect(toast.warning).toHaveBeenCalledWith('0 kayıt düzeltildi. Atlananlar: Dönemi kapanmış')
    expect(toast.success).not.toHaveBeenCalled()
  })

  it('cancelling the confirmation applies nothing', async () => {
    mockApi(routes({ 'POST /api/reports/fix-plan/apply': { message: 'x', skipped: [] } }))
    await renderScreen(<ReportsScreen showFixPlan />, { role: 'admin' })
    await openTab('Düzeltme planı')
    await press(/^Seçilenleri düzelt/)
    await press('Vazgeç')

    expect(sent('POST', '/api/reports/fix-plan/apply')).toHaveLength(0)
  })

  it('says so when there is nothing to fix', async () => {
    mockApi(routes({ 'GET /api/reports/fix-plan': { since: '2026-11-01', actions: [], people: [] } }))
    await renderScreen(<ReportsScreen showFixPlan />, { role: 'admin' })
    await openTab('Düzeltme planı')

    expect(pageText()).toContain('Bu tarihten sonra düzeltilmesi gereken bir kayıt bulunmadı.')
    expect(findButton(/^Seçilenleri düzelt/)).toBeUndefined()
  })

  it('shows a status region while loading', async () => {
    mockApi(routes({ 'GET /api/reports/fix-plan': () => new Promise(() => {}) }))
    await renderScreen(<ReportsScreen showFixPlan />, { role: 'admin' })
    await openTab('Düzeltme planı')

    expect(status().map((el) => el.getAttribute('aria-label'))).toContain('Düzeltme planı yükleniyor')
  })

  it('shows an error with a retry button', async () => {
    let attempt = 0
    mockApi(routes({ 'GET /api/reports/fix-plan': () => (++attempt === 1 ? json({ error: 'X' }, 500) : plan) }))
    await renderScreen(<ReportsScreen showFixPlan />, { role: 'admin' })
    await openTab('Düzeltme planı')

    expect(alerts().join()).toContain('Düzeltme planı alınamadı')
    await press('Yeniden dene')
    expect(selectedLabel()).toBe('Seçilenleri düzelt (1)')
  })
})
