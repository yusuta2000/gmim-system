import { act } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const notified = vi.hoisted(() => vi.fn())
vi.mock('@/components/design-system/notice', () => ({ notify: notified, NoticeHost: () => null }))

import { PAGE } from '@/test/copy'
import { ImportScreen } from '@/features/management/import/import-screen'
import { alerts, byLabel, findButton, headings, json, mockApi, pageText, press, renderScreen, sent } from '@/test/screen'

beforeEach(() => notified.mockClear())

const preview = {
  fileHash: 'hash-abc', department: 'GMIM', totalTasks: 118, totalPoints: 118, unmatchedSheets: ['Özet'], unmatchedPersonSheets: [], ambiguousSheets: [], orphansWithTasks: [],
  people: [{ assistantId: 'u-emre', name: 'Emre Aydın', sheet: 'Emre', newCount: 4, newPoints: 8, curCount: 3, curPoints: 6, curTotalPoints: 6 }],
}
const sync = (call: { body: unknown }) => call.body as FormData
const rows = () => [...document.querySelectorAll('[data-part="row"]')]

async function chooseFile() {
  const input = byLabel('Ana takip XLSX dosyası')
  const file = new File(['x'], 'ana-takip.xlsx')
  await act(async () => {
    Object.defineProperty(input, 'files', { value: [file], configurable: true })
    input.dispatchEvent(new Event('change', { bubbles: true }))
  })
}

describe('workbook import', () => {
  it('manager sees what the sync does before choosing a file, and cannot preview without one', async () => {
    mockApi({})
    await renderScreen(<ImportScreen />, { role: 'admin' })

    expect(headings()).toContain(PAGE.import)
    expect(pageText()).toContain('Ana takip dosyası ile tam senkron')
    expect(pageText()).toContain('GMIM bölümünün mevcut tüm görevlerini siler')
    expect(findButton('Önizle')?.disabled).toBe(true)
    expect(findButton('Senkronize et')).toBeUndefined()
  })

  it('preview sends the file and department and shows one row per person, the numbers on the right', async () => {
    mockApi({ 'POST /api/sync-workbook': preview })
    await renderScreen(<ImportScreen />, { role: 'admin' })
    await chooseFile()
    await press('Önizle')

    const form = sync(sent('POST', '/api/sync-workbook')[0])
    expect(form.get('mode')).toBe('preview')
    expect(form.get('department')).toBe('GMIM')
    expect((form.get('file') as File).name).toBe('ana-takip.xlsx')
    expect(form.has('previewHash')).toBe(false)
    const [row] = rows()
    expect(row.querySelector('[data-slot="title"]')?.textContent).toBe('Emre Aydın')
    expect(row.querySelector('[data-slot="meta"]')?.textContent).toBe('Excel 4 görev, şimdi 3 görev')
    expect(row.querySelector('[data-slot="value"]')?.textContent).toBe('6 → 8')
    expect(row.querySelector('[data-slot="value"]')?.getAttribute('data-numeric')).toBe('true')
    expect(pageText()).toContain('118 görev, 118 puan, 1 sayfa atlanacak')
  })

  it('commit needs the preview hash and a second confirmation, then sends the hash back', async () => {
    mockApi({ 'POST /api/sync-workbook': (call: { body: unknown }) => (sync(call).get('mode') === 'preview' ? preview : { message: 'Senkron tamamlandı' }) })
    await renderScreen(<ImportScreen />, { role: 'admin' })
    await chooseFile()
    expect(findButton('Senkronize et')).toBeUndefined()
    await press('Önizle')
    await press('Senkronize et')

    // Only the question so far: nothing was sent and nothing said.
    expect(sent('POST', '/api/sync-workbook')).toHaveLength(1)
    expect(pageText()).toContain('GMIM görevleri Excel ile değiştirilsin mi?')
    expect(notified).not.toHaveBeenCalled()
    await press('Tüm görevleri değiştir')

    const [, commit] = sent('POST', '/api/sync-workbook')
    expect(sync(commit).get('mode')).toBe('commit')
    expect(sync(commit).get('previewHash')).toBe('hash-abc')
    expect(notified).toHaveBeenCalledWith('Senkron tamamlandı')
    expect(findButton('Senkronize et')).toBeUndefined()
    expect(findButton('Önizle')?.disabled).toBe(true)
  })

  it('declining the second confirmation sends nothing', async () => {
    mockApi({ 'POST /api/sync-workbook': preview })
    await renderScreen(<ImportScreen />, { role: 'admin' })
    await chooseFile()
    await press('Önizle')
    await press('Senkronize et')
    await press('Vazgeç')

    expect(sent('POST', '/api/sync-workbook')).toHaveLength(1)
    expect(findButton('Senkronize et')).toBeDefined()
  })

  it('orphans with tasks block the commit with one message', async () => {
    mockApi({ 'POST /api/sync-workbook': { ...preview, orphansWithTasks: ['Hakan Eski', 'Ece Yeni'] } })
    await renderScreen(<ImportScreen />, { role: 'admin' })
    await chooseFile()
    await press('Önizle')

    const blocks = [...document.querySelectorAll('[data-part="import-blocker"]')]
    expect(blocks).toHaveLength(1)
    expect(blocks[0].textContent).toContain('Senkron engellendi')
    expect(blocks[0].textContent).toContain('Hakan Eski, Ece Yeni')
    expect(findButton('Senkronize et')?.disabled).toBe(true)
  })

  it('names the sheets that will be skipped, one row each', async () => {
    mockApi({ 'POST /api/sync-workbook': { ...preview, unmatchedPersonSheets: ['Selin K.'], ambiguousSheets: ['Mehmet'] } })
    await renderScreen(<ImportScreen />, { role: 'admin' })
    await chooseFile()
    await press('Önizle')

    const warnings = rows().filter((row) => ['Selin K.', 'Mehmet'].includes(row.querySelector('[data-slot="title"]')?.textContent ?? ''))
    expect(warnings.map((row) => row.querySelector('[data-slot="meta"]')?.textContent)).toEqual([
      'Sistemde hesabı yok, atlanacak. Önce Personel ekranından ekleyin.',
      'Birden fazla kişiye uyuyor, atlanacak.',
    ])
  })

  it('shows the server refusal under the file and no preview', async () => {
    mockApi({ 'POST /api/sync-workbook': json({ error: 'BAD_REQUEST', message: 'Dosya okunamadı' }, 400) })
    await renderScreen(<ImportScreen />, { role: 'admin' })
    await chooseFile()
    await press('Önizle')

    expect(alerts().join()).toContain('Dosya okunamadı')
    expect(findButton('Senkronize et')).toBeUndefined()
  })

  it('shows the refusal in the dialog when the commit fails, and says nothing was done', async () => {
    mockApi({ 'POST /api/sync-workbook': (call: { body: unknown }) => (sync(call).get('mode') === 'preview' ? preview : json({ error: 'CONFLICT', message: 'Dosya değişti, yeniden önizleyin' }, 409)) })
    await renderScreen(<ImportScreen />, { role: 'admin' })
    await chooseFile()
    await press('Önizle')
    await press('Senkronize et')
    await press('Tüm görevleri değiştir')

    expect(alerts().join()).toContain('Dosya değişti, yeniden önizleyin')
    expect(notified).not.toHaveBeenCalled()
  })

  it('sends the department being shown', async () => {
    mockApi({ 'POST /api/sync-workbook': { ...preview, department: 'DUIM' } })
    await renderScreen(<ImportScreen />, { role: 'dekan', department: 'DUIM', search: 'department=DUIM' })
    await chooseFile()
    await press('Önizle')

    expect(sync(sent('POST', '/api/sync-workbook')[0]).get('department')).toBe('DUIM')
    await press('Senkronize et')
    expect(pageText()).toContain('DUIM görevleri Excel ile değiştirilsin mi?')
  })
})
