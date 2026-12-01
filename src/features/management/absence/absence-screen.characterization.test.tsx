import { act } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const notified = vi.hoisted(() => vi.fn())
vi.mock('@/components/design-system/notice', () => ({ notify: notified, NoticeHost: () => null }))
import { PAGE } from '@/test/copy'
import { AbsenceScreen } from '@/features/management/absence/absence-screen'
import { pointsResponse } from '@/test/fixtures'
import { click, flush } from '@/test/render'
import { alerts, byLabel, fill, findButton, getByRole, headings, json, mockApi, pageText, press, queryAllByRole, renderScreen, sent } from '@/test/screen'

beforeEach(() => notified.mockClear())
const person = (name: string) => getByRole('checkbox', { name: new RegExp(name) }) as HTMLInputElement
const rows = () => [...document.querySelectorAll('[data-part="row"]')]

const row = (id: string, name: string, points: number, extra: Record<string, unknown> = {}) => ({ id, name, points, joinedDuringRange: false, absentDuringRange: false, excluded: false, ...extra })
const compensation = {
  assistant: { id: 'u-deniz', name: 'Deniz Çelik' }, start: '2026-09-01', end: '2026-09-30', alreadyCompensated: false,
  rows: [row('u-emre', 'Emre Aydın', 3), row('u-mehmet', 'Mehmet Kaplan', 5), row('u-selin', 'Selin Korkmaz', 1, { absentDuringRange: true, excluded: true })],
  minimum: { id: 'u-emre', name: 'Emre Aydın', points: 3 },
}
const routes = (extra: Record<string, unknown> = {}) => ({ 'GET /api/points': pointsResponse('manager'), 'GET /api/absence-compensation': compensation, ...extra })

async function calculate() {
  await fill(byLabel<HTMLSelectElement>('Araştırma görevlisi'), 'u-deniz')
  await fill(byLabel('Gidiş tarihi'), '2026-09-01')
  await fill(byLabel('Dönüş tarihi'), '2026-09-30')
  await press('Hesapla')
}

describe('absence compensation', () => {
  it('keeps the absence person selector at 16 px on touch', async () => {
    mockApi(routes())
    await renderScreen(<AbsenceScreen />, { role: 'admin' })
    const classes = [...byLabel<HTMLSelectElement>('Araştırma görevlisi').classList]
    expect(classes).not.toContain('md:text-sm')
    expect(classes).toEqual(expect.arrayContaining(['text-base', 'not-any-pointer-coarse:text-sm']))
  })

  it('manager can pick only active people and cannot calculate before filling everything', async () => {
    mockApi(routes())
    await renderScreen(<AbsenceScreen />, { role: 'admin' })

    expect(headings()).toContain(PAGE.absence)
    expect(findButton('Hesapla')?.disabled).toBe(true)
    expect([...byLabel<HTMLSelectElement>('Araştırma görevlisi').options]).toHaveLength(11)
    await fill(byLabel<HTMLSelectElement>('Araştırma görevlisi'), 'u-deniz')
    await fill(byLabel('Gidiş tarihi'), '2026-09-01')
    expect(findButton('Hesapla')?.disabled).toBe(true)
    await fill(byLabel('Dönüş tarihi'), '2026-09-30')
    expect(findButton('Hesapla')?.disabled).toBe(false)
  })

  it('calculates for the chosen person and dates, and shows who is lowest and who is left out', async () => {
    mockApi(routes())
    await renderScreen(<AbsenceScreen />, { role: 'admin' })
    await calculate()

    const query = sent('GET', '/api/absence-compensation')[0].query
    expect(Object.fromEntries(query)).toEqual({ assistantId: 'u-deniz', start: '2026-09-01', end: '2026-09-30' })
    expect(pageText()).toContain('Bu aralıkta kendisi de yurtdışındaydı')
    expect(person('Selin Korkmaz').checked).toBe(false)
    expect(person('Emre Aydın').checked).toBe(true)
    expect(pageText()).toContain('hesabına 3 puan eklenecek (Emre Aydın).')
  })

  it('the lowest person is marked with en düşük', async () => {
    mockApi(routes())
    await renderScreen(<AbsenceScreen />, { role: 'admin' })
    await calculate()

    const meta = (name: string) => rows().find((row) => row.querySelector('[data-slot="title"]')?.textContent === name)?.querySelector('[data-slot="meta"]')?.textContent
    expect(meta('Emre Aydın')).toBe('en düşük')
    expect(meta('Mehmet Kaplan')).toBeUndefined()
    expect(meta('Selin Korkmaz')).toBe('Bu aralıkta kendisi de yurtdışındaydı')
    expect(rows().map((row) => row.querySelector('[data-slot="value"]')?.textContent)).toEqual(['3 puan', '5 puan', '1 puan'])
  })

  it('the whole person row is the label of its checkbox, so the target is the row and not a 16px box (44px is measured in the browser)', async () => {
    mockApi(routes())
    await renderScreen(<AbsenceScreen />, { role: 'admin' })
    await calculate()

    expect(person('Emre Aydın').closest('label')?.textContent).toContain('Emre Aydın')
  })

  it('changing who is included asks again with the excluded list', async () => {
    mockApi(routes())
    await renderScreen(<AbsenceScreen />, { role: 'admin' })
    await calculate()
    await click(person('Emre Aydın'))
    await flush()

    const last = sent('GET', '/api/absence-compensation').at(-1)!
    expect(last.query.get('excluded')?.split(',').sort()).toEqual(['u-emre', 'u-selin'])
  })

  it('telafi sends expectedPoints and the excluded list, only after the person confirms', async () => {
    let answer!: (body: unknown) => void
    mockApi(routes({ 'POST /api/absence-compensation': () => new Promise((resolve) => { answer = resolve }) }))
    await renderScreen(<AbsenceScreen />, { role: 'admin' })
    await calculate()
    await press('Telafi puanını ekle')

    getByRole('alertdialog', { name: 'Deniz Çelik hesabına 3 puan eklensin mi?' })
    expect(sent('POST', '/api/absence-compensation')).toHaveLength(0)
    const confirm = findButton('Puanı ekle')!
    // Two presses in the same tick, before React draws the busy state: still one request.
    await act(async () => { confirm.click(); confirm.click() })
    expect(sent('POST', '/api/absence-compensation')).toHaveLength(1)
    // And a later press while busy is refused too.
    await flush()
    await click(confirm)
    // While the server has not answered: busy, no second request, no success yet (invariant 11).
    expect(findButton('Gönderiliyor')?.disabled).toBe(true)
    expect(sent('POST', '/api/absence-compensation')).toHaveLength(1)
    expect(notified).not.toHaveBeenCalled()
    answer({ message: 'Telafi puanı eklendi' })
    await flush()
    await flush()
    expect(sent('POST', '/api/absence-compensation')[0].body).toEqual({ assistantId: 'u-deniz', start: '2026-09-01', end: '2026-09-30', excludedIds: ['u-selin'], expectedPoints: 3 })
    expect(notified).toHaveBeenCalledWith('Telafi puanı eklendi')
  })

  it('sends nothing when the confirmation is declined', async () => {
    mockApi(routes({ 'POST /api/absence-compensation': { message: 'x' } }))
    await renderScreen(<AbsenceScreen />, { role: 'admin' })
    await calculate()
    await press('Telafi puanını ekle')
    await press('Vazgeç')

    expect(queryAllByRole('alertdialog')).toHaveLength(0)
    expect(sent('POST', '/api/absence-compensation')).toHaveLength(0)
  })

  it('shows the refusal in the dialog when adding fails, and says nothing was added', async () => {
    mockApi(routes({ 'POST /api/absence-compensation': json({ error: 'CONFLICT', message: 'Puanlar değişti, yeniden hesaplayın' }, 409) }))
    await renderScreen(<AbsenceScreen />, { role: 'admin' })
    await calculate()
    await press('Telafi puanını ekle')
    await press('Puanı ekle')

    expect(alerts().join()).toContain('Puanlar değişti, yeniden hesaplayın')
    expect(notified).not.toHaveBeenCalled()
  })

  it('does not offer to add points that were already added', async () => {
    mockApi(routes({ 'GET /api/absence-compensation': { ...compensation, alreadyCompensated: true } }))
    await renderScreen(<AbsenceScreen />, { role: 'admin' })
    await calculate()

    expect(pageText()).toContain('Zaten eklenmiş')
    expect(findButton('Telafi puanını ekle')).toBeUndefined()
  })

  it('asks for someone to be included when nobody is', async () => {
    mockApi(routes({ 'GET /api/absence-compensation': { ...compensation, minimum: null } }))
    await renderScreen(<AbsenceScreen />, { role: 'admin' })
    await calculate()

    expect(pageText()).toContain('en az bir kişiyi işaretleyin')
    expect(findButton('Telafi puanını ekle')).toBeUndefined()
  })

  it('shows why the calculation failed', async () => {
    mockApi(routes({ 'GET /api/absence-compensation': json({ error: 'BAD_REQUEST', message: 'Tarih aralığı geçersiz' }, 400) }))
    await renderScreen(<AbsenceScreen />, { role: 'admin' })
    await calculate()

    expect(alerts().join()).toContain('Hesaplanamadı')
    expect(alerts().join()).toContain('Tarih aralığı geçersiz')
  })
})
