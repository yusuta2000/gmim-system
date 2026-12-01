import { act } from 'react'
import { PAGE } from '@/test/copy'
import { describe, expect, it } from 'vitest'
import { ImportScreen } from '@/features/management/import/import-screen'
import { alerts, byLabel, findButton, headings, json, mockApi, pageText, press, renderScreen, sent, toast } from '@/test/screen'

const preview = {
  fileHash: 'hash-abc', department: 'GMIM', totalTasks: 118, totalPoints: 118, unmatchedSheets: ['Özet'], unmatchedPersonSheets: [], ambiguousSheets: [], orphansWithTasks: [],
  people: [{ assistantId: 'u-emre', name: 'Emre Aydın', sheet: 'Emre', newCount: 4, newPoints: 8, curCount: 3, curPoints: 6, curTotalPoints: 6 }],
}
const sync = (call: { body: unknown }) => call.body as FormData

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
    expect(findButton(/^Senkronize et/)).toBeUndefined()
  })

  it('preview sends the file and department and shows the per person change', async () => {
    mockApi({ 'POST /api/sync-workbook': preview })
    await renderScreen(<ImportScreen />, { role: 'admin' })
    await chooseFile()
    await press('Önizle')

    const form = sync(sent('POST', '/api/sync-workbook')[0])
    expect(form.get('mode')).toBe('preview')
    expect(form.get('department')).toBe('GMIM')
    expect((form.get('file') as File).name).toBe('ana-takip.xlsx')
    expect(form.has('previewHash')).toBe(false)
    expect(pageText()).toContain('Emre Aydın')
    expect(pageText()).toContain('6 → 8')
    expect(pageText()).toContain('Toplam: 118 görev · 118 puan · atlanan sayfa: 1')
  })

  it('commit requires a preview hash and sends it back', async () => {
    mockApi({ 'POST /api/sync-workbook': (call: { body: unknown }) => (sync(call as { body: unknown }).get('mode') === 'preview' ? preview : { message: 'Senkron tamamlandı' }) })
    await renderScreen(<ImportScreen />, { role: 'admin' })
    await chooseFile()
    expect(findButton(/^Senkronize et/)).toBeUndefined()
    await press('Önizle')
    await press('Senkronize et (GMIM)')

    const [, commit] = sent('POST', '/api/sync-workbook')
    expect(sync(commit).get('mode')).toBe('commit')
    expect(sync(commit).get('previewHash')).toBe('hash-abc')
    expect(toast.success).toHaveBeenCalledWith('Senkron tamamlandı')
    expect(findButton(/^Senkronize et/)).toBeUndefined()
  })

  it('blocks the sync when a person with tasks has no matching sheet', async () => {
    mockApi({ 'POST /api/sync-workbook': { ...preview, orphansWithTasks: ['Hakan Eski'] } })
    await renderScreen(<ImportScreen />, { role: 'admin' })
    await chooseFile()
    await press('Önizle')

    expect(alerts().join()).toContain('Senkron engellendi')
    expect(alerts().join()).toContain('Hakan Eski')
    expect(findButton('Senkronize et (GMIM)')?.disabled).toBe(true)
  })

  it('names the sheets that will be skipped', async () => {
    mockApi({ 'POST /api/sync-workbook': { ...preview, unmatchedPersonSheets: ['Selin K.'], ambiguousSheets: ['Mehmet'] } })
    await renderScreen(<ImportScreen />, { role: 'admin' })
    await chooseFile()
    await press('Önizle')

    expect(pageText()).toContain('Selin K.')
    expect(pageText()).toContain('Birden fazla kişiye uyan sayfa(lar) atlandı: Mehmet')
  })

  it('shows the server refusal as an error notice and no preview', async () => {
    mockApi({ 'POST /api/sync-workbook': json({ error: 'BAD_REQUEST', message: 'Dosya okunamadı' }, 400) })
    await renderScreen(<ImportScreen />, { role: 'admin' })
    await chooseFile()
    await press('Önizle')

    expect(toast.error).toHaveBeenCalledWith('Dosya okunamadı')
    expect(findButton(/^Senkronize et/)).toBeUndefined()
  })

  it('sends the department being shown', async () => {
    mockApi({ 'POST /api/sync-workbook': { ...preview, department: 'DUIM' } })
    await renderScreen(<ImportScreen />, { role: 'dekan', department: 'DUIM', search: 'department=DUIM' })
    await chooseFile()
    await press('Önizle')

    expect(sync(sent('POST', '/api/sync-workbook')[0]).get('department')).toBe('DUIM')
    expect(findButton('Senkronize et (DUIM)')).toBeDefined()
  })
})
