import { describe, expect, it } from 'vitest'
import { ApprovalsScreen } from '@/features/approvals/components/approvals-screen'
import { alerts, byLabel, click, fill, flush, findButton, headings, json, mockApi, pageText, press, renderScreen, sent, toast } from '@/test/screen'

const mudek = { id: 'task-mudek', description: 'MÜDEK öz değerlendirme raporu tablo girişi', date: '2026-11-27T00:00:00.000Z', points: 4, hoursWorked: '3 saat', notes: 'Tablolar 2 ve 3', assistant: { id: 'u-ayse', name: 'Ayşe Yıldırım' }, category: { id: 'cat-rapor', name: 'Rapor' } }
const unscored = { id: 'task-erasmus', description: 'Erasmus+ başvurularının ön değerlendirmesi', date: '2026-11-26T00:00:00.000Z', points: 0, hoursWorked: null, notes: null, assistant: { id: 'u-elif', name: 'Elif Şahin' }, category: null }
const duty = { id: 'duty-1', changeType: 'add', dutyName: 'Staj komisyonu', assistant: { id: 'u-emre', name: 'Emre Aydın' } }

const routes = (tasks: unknown, duties: unknown = []) => ({ 'GET /api/approve-task': tasks, 'GET /api/pending-duty': duties })
const approveButtons = () => [...document.querySelectorAll('button')].filter((b) => b.textContent?.trim() === 'Onayla')

describe('approvals screen', () => {
  it('manager sees each waiting task with who, when and the extra details', async () => {
    mockApi(routes([mudek, unscored], [duty]))
    await renderScreen(<ApprovalsScreen />, { role: 'admin' })

    expect(headings()).toContain('Onaylar')
    expect(pageText()).toContain('MÜDEK öz değerlendirme raporu tablo girişi')
    expect(pageText()).toContain('Ayşe Yıldırım')
    expect(pageText()).toContain('27.11.2026')
    expect(pageText()).toContain('Saat: 3 saat')
    expect(pageText()).toContain('Kategori: Rapor')
    expect(pageText()).toContain('Not: Tablolar 2 ve 3')
    expect(pageText()).toContain('2 bekliyor')
    expect(pageText()).toContain('Staj komisyonu')
    expect(pageText()).toContain('Ekleme')
  })

  it('asks the department it is showing', async () => {
    mockApi(routes([], []))
    await renderScreen(<ApprovalsScreen />, { role: 'dekan', department: 'DUIM', search: 'department=DUIM' })

    expect(sent('GET', '/api/approve-task')[0].query.get('department')).toBe('DUIM')
    expect(sent('GET', '/api/pending-duty')[0].query.get('department')).toBe('DUIM')
  })

  it('approving sends the task and its points, and says so only after the server answers', async () => {
    let first = true
    mockApi({ 'GET /api/approve-task': () => (first ? [mudek] : []), 'GET /api/pending-duty': [], 'PUT /api/approve-task': () => { first = false; return { message: 'Görev onaylandı, 4 puan eklendi' } } })
    await renderScreen(<ApprovalsScreen />, { role: 'admin' })
    await press('Onayla')

    expect(sent('PUT', '/api/approve-task')[0].body).toEqual({ taskId: 'task-mudek', action: 'approve', points: 4 })
    expect(toast.success).toHaveBeenCalledWith('Görev onaylandı, 4 puan eklendi')
    expect(pageText()).toContain('Bekleyen görev yok')
  })

  it('points field is editable before approval', async () => {
    mockApi({ ...routes([mudek]), 'PUT /api/approve-task': { message: 'ok' } })
    await renderScreen(<ApprovalsScreen />, { role: 'admin' })
    expect(byLabel('Puan').value).toBe('4')
    await fill(byLabel('Puan'), '6')
    await press('Onayla')

    expect(sent('PUT', '/api/approve-task')[0].body).toMatchObject({ action: 'approve', points: 6 })
  })

  it('a task with no points and no category asks the reviewer for points before approving', async () => {
    mockApi({ ...routes([unscored]), 'PUT /api/approve-task': { message: 'ok' } })
    await renderScreen(<ApprovalsScreen />, { role: 'admin' })

    expect(pageText()).toContain('Puanı siz belirleyin')
    expect(byLabel('Puan').value).toBe('')
    expect(findButton('Onayla')?.disabled).toBe(true)
    await fill(byLabel('Puan'), '3')
    expect(findButton('Onayla')?.disabled).toBe(false)
    await press('Onayla')
    expect(sent('PUT', '/api/approve-task')[0].body).toMatchObject({ taskId: 'task-erasmus', points: 3 })
  })

  it('rejecting sends the reject action for that task only', async () => {
    mockApi({ ...routes([mudek, unscored]), 'PUT /api/approve-task': { message: 'Görev reddedildi' } })
    await renderScreen(<ApprovalsScreen />, { role: 'admin' })
    const rejectButtons = [...document.querySelectorAll('button')].filter((b) => b.textContent?.trim() === 'Reddet')
    expect(approveButtons()).toHaveLength(2)
    await click(rejectButtons[1])
    await flush()

    expect(sent('PUT', '/api/approve-task').map((call) => call.body)).toEqual([{ taskId: 'task-erasmus', action: 'reject' }])
  })

  it('shows the server error as a notice and no success when approving fails', async () => {
    mockApi({ ...routes([mudek]), 'PUT /api/approve-task': json({ error: 'CONFLICT', message: 'Bu görev zaten işlenmiş' }, 409) })
    await renderScreen(<ApprovalsScreen />, { role: 'admin' })
    await press('Onayla')

    expect(toast.error).toHaveBeenCalledWith('Bu görev zaten işlenmiş')
    expect(toast.success).not.toHaveBeenCalled()
  })

  it('approves and rejects a permanent duty change', async () => {
    mockApi({ ...routes([], [duty]), 'PUT /api/pending-duty': { message: 'Değişiklik onaylandı' } })
    await renderScreen(<ApprovalsScreen />, { role: 'admin' })
    await press('Onayla')
    await press('Reddet')

    expect(sent('PUT', '/api/pending-duty').map((call) => call.body)).toEqual([
      { changeId: 'duty-1', action: 'approve' },
      { changeId: 'duty-1', action: 'reject' },
    ])
  })

  it('shows the empty state text for both lists', async () => {
    mockApi(routes([], []))
    await renderScreen(<ApprovalsScreen />, { role: 'admin' })

    expect(pageText()).toContain('Bekleyen görev yok')
    expect(pageText()).toContain('Bekleyen değişiklik yok')
  })

  it('shows an error with a retry button that asks both lists again', async () => {
    let attempt = 0
    mockApi({ 'GET /api/approve-task': () => (++attempt <= 1 ? json({ error: 'X' }, 500) : [mudek]), 'GET /api/pending-duty': () => (attempt <= 1 ? json({ error: 'X' }, 500) : []) })
    await renderScreen(<ApprovalsScreen />, { role: 'admin' })

    expect(pageText()).toContain('Onaylar yüklenemedi')
    await press('Yeniden dene')
    expect(sent('GET', '/api/approve-task')).toHaveLength(2)
    expect(pageText()).toContain('MÜDEK öz değerlendirme raporu tablo girişi')
  })

  it('says which list failed when only one does', async () => {
    mockApi({ ...routes([mudek]), 'GET /api/pending-duty': json({ error: 'X' }, 500) })
    await renderScreen(<ApprovalsScreen />, { role: 'admin' })

    expect(pageText()).toContain('Daimi görev onayları alınamadı')
    expect(pageText()).toContain('MÜDEK öz değerlendirme raporu tablo girişi')
    expect(alerts()).toEqual(['Daimi görev onayları alınamadı'])
  })

  it('shows no empty or error text while loading', async () => {
    mockApi({ 'GET /api/approve-task': () => new Promise(() => {}), 'GET /api/pending-duty': () => new Promise(() => {}) })
    await renderScreen(<ApprovalsScreen />, { role: 'admin' })

    expect(pageText()).not.toContain('Bekleyen görev yok')
    expect(pageText()).not.toContain('yüklenemedi')
  })
})
