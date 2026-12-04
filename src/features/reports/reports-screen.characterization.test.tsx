import { beforeEach, describe, expect, it, vi } from 'vitest'
import { focusManager } from '@tanstack/react-query'

const notified = vi.hoisted(() => vi.fn())
vi.mock('@/components/design-system/notice', () => ({ notify: notified, NoticeHost: () => null }))

import { PAGE } from '@/test/copy'
import { ReportsScreen } from '@/features/reports/reports-screen'
import { CHANGELOG } from '@/features/reports/changelog'
import { click, flush } from '@/test/render'
import { alerts, buttons, findButton, getByRole, headings, json, labelOf, mockApi, pageText, press, renderScreen, sent, status } from '@/test/screen'

beforeEach(() => notified.mockClear())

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
    { taskId: 'p-1', impactToken: 'impact-1', assistantName: 'Emre Aydın', day: '2026-12-08', kind: 'duplicate', needsReview: false, problem: 'Aynı sınav iki kez girilmiş.', steps: ['Görevler ekranını açın', 'Fazla görevi silin'], pointChange: -4, fix: { type: 'delete' } },
    { taskId: 'p-2', impactToken: 'impact-2', assistantName: 'Mehmet Kaplan', day: '2026-12-11', kind: 'duplicateDifferentDate', needsReview: true, problem: 'Aynı ders iki tarihle girilmiş.', steps: ['Görevleri karşılaştırın'], pointChange: -4, fix: { type: 'delete' } },
  ],
  people: [{ assistantName: 'Emre Aydın', pointChange: -4, actions: 1 }, { assistantName: 'Mehmet Kaplan', pointChange: -4, actions: 1 }],
}
const routes = (extra: Record<string, unknown> = {}) => ({ 'GET /api/reports/exam-supervision': report, 'GET /api/reports/fix-plan': plan, ...extra })

// The views are one SegmentedSwitch (ADR-0017 kart 2): toggle buttons in a named group, the shown one pressed.
const views = () => [...getByRole('group', { name: 'Rapor' }).querySelectorAll('button')]
async function openTab(name: string) {
  await click(views().find((button) => button.textContent === name)!)
  await flush()
  await flush()
}
const tabNames = () => views().map((button) => button.textContent)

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

  it('switches the view with the segmented switch and marks the shown one pressed', async () => {
    mockApi(routes())
    await renderScreen(<ReportsScreen />, { role: 'admin' })
    expect(views().map((button) => button.getAttribute('aria-pressed'))).toEqual(['true', 'false'])

    await openTab('Gözetmenlik kontrol listesi')
    expect(views().map((button) => button.getAttribute('aria-pressed'))).toEqual(['false', 'true'])
    expect(sent('GET', '/api/reports/exam-supervision')).toHaveLength(1)
    expect(document.querySelectorAll('details')).toHaveLength(0)
  })

  it('opens on the change list with the newest entry first and its before and after', async () => {
    mockApi(routes())
    await renderScreen(<ReportsScreen />, { role: 'admin' })

    expect(headings()).toContain(PAGE.reports)
    expect(pageText()).toContain(CHANGELOG[0].title)
    expect(pageText()).toContain('Minör')
    expect(sent('GET', '/api/reports/exam-supervision')).toHaveLength(0)
  })

  it('changelog entries are collapsible and the newest is open', async () => {
    mockApi(routes())
    await renderScreen(<ReportsScreen />, { role: 'admin' })

    const entries = [...document.querySelectorAll('details')]
    expect(entries).toHaveLength(CHANGELOG.length)
    expect(entries.map((entry) => entry.open)).toEqual(CHANGELOG.map((_, index) => index === 0))
    expect(entries[0].querySelector('summary')?.textContent).toContain(CHANGELOG[0].title)
    // A collapsed entry still names itself and its day; the before and after wait inside.
    expect(entries[1].querySelector('summary')?.textContent).toContain(CHANGELOG[1].title)
    expect(entries[0].textContent).toContain('Eskiden')
    expect(entries[0].textContent).toContain('Şimdi')
  })

  it.each([['Değişiklikler'], ['Gözetmenlik kontrol listesi'], ['Düzeltme planı']])('headings are in order on %s', async (tab) => {
    mockApi(routes())
    await renderScreen(<ReportsScreen showFixPlan />, { role: 'admin' })
    await openTab(tab)

    const levels = [...document.querySelectorAll('h1, h2, h3, h4, h5, h6')].filter((el) => el.closest('[hidden]') === null).map((el) => Number(el.tagName[1]))
    expect(levels[0]).toBe(1)
    levels.forEach((level, index) => { if (index > 0) expect(level, `heading ${index} after level ${levels[index - 1]}`).toBeLessThanOrEqual(levels[index - 1] + 1) })
  })

  it('the screen text names no person', async () => {
    mockApi(routes())
    await renderScreen(<ReportsScreen showFixPlan />, { role: 'admin' })
    for (const tab of ['Değişiklikler', 'Gözetmenlik kontrol listesi', 'Düzeltme planı']) {
      await openTab(tab)
      expect(pageText()).not.toMatch(/Tarık|Sinan/)
    }
    expect(pageText()).toContain('yetkili hesaplar')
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
    // The person and the day head each group; the lines under it are rows.
    expect(headings()).toContain('Emre Aydın, 8 Aralık 2026 Salı')
  })

  it('changes nothing: it has no action button', async () => {
    mockApi(routes())
    await renderScreen(<ReportsScreen />, { role: 'admin' })
    await openTab('Gözetmenlik kontrol listesi')

    expect(pageText()).toContain('Bu liste hiçbir kaydı değiştirmez')
    // The view switch's buttons only change the view.
    expect(buttons().filter((b) => !b.hasAttribute('aria-pressed')).map(labelOf)).toEqual([])
  })

  it('shows a status region while loading', async () => {
    mockApi(routes({ 'GET /api/reports/exam-supervision': () => new Promise(() => {}) }))
    await renderScreen(<ReportsScreen />, { role: 'admin' })
    await openTab('Gözetmenlik kontrol listesi')

    expect(status().map((el) => el.getAttribute('aria-label'))).toContain('Yükleniyor')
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
  const choice = (name: string) => getByRole('checkbox', { name: new RegExp(name) }) as HTMLInputElement

  it('starts with the sure rows selected and the ones to check unselected', async () => {
    mockApi(routes())
    await renderScreen(<ReportsScreen showFixPlan />, { role: 'admin' })
    await openTab('Düzeltme planı')

    expect(choice('Emre Aydın').checked).toBe(true)
    expect(choice('Mehmet Kaplan').checked).toBe(false)
    expect(selectedLabel()).toBe('Seçilenleri düzelt (1)')
    expect(pageText()).toContain('Kontrol edin')
    expect(pageText()).toContain('Fazla görevi siler.')
  })

  it('every action is one selectable row with its problem and its manual steps inside the target', async () => {
    mockApi(routes())
    await renderScreen(<ReportsScreen showFixPlan />, { role: 'admin' })
    await openTab('Düzeltme planı')

    const row = choice('Emre Aydın').closest('[data-part="row"]')!
    expect(row.querySelector('[data-slot="title"]')?.textContent).toBe('Emre Aydın, 8 Aralık 2026 Salı')
    expect(row.querySelector('[data-slot="value"]')?.textContent).toBe('-4 puan')
    expect(row.querySelector('[data-slot="detail"]')?.textContent).toContain('Sorun: Aynı sınav iki kez girilmiş.')
    expect(row.querySelector('[data-slot="detail"]')?.textContent).toContain('2. Fazla görevi silin')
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

  it('shows the effect per person and applies only the chosen rows after confirmation, saying so only afterwards', async () => {
    mockApi(routes({ 'POST /api/reports/fix-plan/apply': { message: '1 kayıt düzeltildi', skipped: [] } }))
    await renderScreen(<ReportsScreen showFixPlan />, { role: 'admin' })
    await openTab('Düzeltme planı')
    await press(/^Seçilenleri düzelt/)

    expect(headings()).toContain('1 kayıt düzeltilsin mi?')
    expect(document.querySelector('[data-part="decision-dialog"]')?.textContent).toContain('Emre Aydın')
    expect(sent('POST', '/api/reports/fix-plan/apply')).toHaveLength(0)
    expect(notified).not.toHaveBeenCalled()
    await press('Düzelt')
    expect(sent('POST', '/api/reports/fix-plan/apply')[0].body).toEqual({ rows: [{ taskId: 'p-1', impactToken: 'impact-1' }] })
    expect(notified).toHaveBeenCalledWith('1 kayıt düzeltildi')
  })

  it('keeps the approved effect and selection open when a background refresh replaces the plan', async () => {
    let current = plan
    mockApi(routes({
      'GET /api/reports/fix-plan': () => current,
      'POST /api/reports/fix-plan/apply': { message: '0 kayıt düzeltildi.', skipped: [{ taskId: 'p-1', reason: 'Artık listede yok' }] },
    }))
    await renderScreen(<ReportsScreen showFixPlan />, { role: 'admin' })
    await openTab('Düzeltme planı')
    await press(/^Seçilenleri düzelt/)

    current = { ...plan, actions: [], people: [] }
    try {
      focusManager.setFocused(false)
      focusManager.setFocused(true)
      await flush()
      await flush()
      expect(sent('GET', '/api/reports/fix-plan')).toHaveLength(2)
      expect(pageText()).toContain('Bu tarihten sonra düzeltilmesi gereken bir kayıt bulunmadı.')
      expect(document.querySelector('[data-part="decision-dialog"]')?.textContent).toContain('-4 puan')

      await press('Düzelt')
      expect(sent('POST', '/api/reports/fix-plan/apply')[0].body).toEqual({ rows: [{ taskId: 'p-1', impactToken: 'impact-1' }] })
    } finally {
      focusManager.setFocused(undefined)
    }
  })

  it('tells what was skipped in the same notice as what was done', async () => {
    mockApi(routes({ 'POST /api/reports/fix-plan/apply': { message: '0 kayıt düzeltildi.', skipped: [{ taskId: 'p-1', reason: 'Dönemi kapanmış' }] } }))
    await renderScreen(<ReportsScreen showFixPlan />, { role: 'admin' })
    await openTab('Düzeltme planı')
    await press(/^Seçilenleri düzelt/)
    await press('Düzelt')

    expect(notified).toHaveBeenCalledWith('0 kayıt düzeltildi. Atlananlar: Dönemi kapanmış')
    expect(sent('GET', '/api/reports/fix-plan')).toHaveLength(2)
  })

  it('shows the refusal in the dialog and says nothing was fixed', async () => {
    mockApi(routes({ 'POST /api/reports/fix-plan/apply': json({ error: 'FORBIDDEN', message: 'Bu işlem için yetkiniz yok.' }, 403) }))
    await renderScreen(<ReportsScreen showFixPlan />, { role: 'admin' })
    await openTab('Düzeltme planı')
    await press(/^Seçilenleri düzelt/)
    await press('Düzelt')

    expect(alerts().join()).toContain('Bu işlem için yetkiniz yok.')
    expect(notified).not.toHaveBeenCalled()
  })

  it('the dangerous apply is the only filled button once the dialog is open', async () => {
    mockApi(routes())
    await renderScreen(<ReportsScreen showFixPlan />, { role: 'admin' })
    await openTab('Düzeltme planı')
    await press(/^Seçilenleri düzelt/)

    const filled = [...document.querySelectorAll<HTMLButtonElement>('button[data-emphasis="primary"][data-danger="true"]')]
    expect(filled.map(labelOf)).toEqual(['Düzelt'])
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

    expect(status().map((el) => el.getAttribute('aria-label'))).toContain('Yükleniyor')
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
