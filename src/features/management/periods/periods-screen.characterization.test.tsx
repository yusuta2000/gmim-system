import { beforeEach, describe, expect, it, vi } from 'vitest'

const notified = vi.hoisted(() => vi.fn())
vi.mock('@/components/design-system/notice', () => ({ notify: notified, NoticeHost: () => null }))

import { PeriodsScreen } from '@/features/management/periods/periods-screen'
import { DEMO_TOTAL_POINTS, pointsResponse } from '@/test/fixtures'
import { click, flush } from '@/test/render'
import { PAGE } from '@/test/copy'
import { alerts, buttons, byLabel, fill, findButton, headings, json, labelOf, mockApi, pageText, press, renderScreen, sent } from '@/test/screen'

beforeEach(() => notified.mockClear())

// The dialog's title says what happens (a new period opens); its button is short enough to stay whole on a phone.
const archiveLabel = 'Puanları taşı'
const resetLabel = 'Puanları sıfırla'
const openDialog = () => press('Yeni döneme geç')
const choose = async (id: string) => { await click(document.getElementById(id)!); await flush() }
const summary = () => Object.fromEntries([...document.querySelectorAll('dt')].map((dt) => [dt.textContent, dt.nextElementSibling?.textContent]))

describe('period management', () => {
  it('manager sees how many people and points the action touches, on the record grid', async () => {
    mockApi({ 'GET /api/points': pointsResponse('manager') })
    await renderScreen(<PeriodsScreen />, { role: 'admin' })

    expect(headings()).toEqual(expect.arrayContaining([PAGE.periods, 'Etki özeti']))
    expect(summary()).toEqual({ 'Aktif kişi': '10', 'Toplam puan': String(DEMO_TOTAL_POINTS), İşlem: 'Puanları taşı' })
  })

  it('the summary follows the chosen action and says what a reset does to the points', async () => {
    mockApi({ 'GET /api/points': pointsResponse('manager') })
    await renderScreen(<PeriodsScreen />, { role: 'admin' })
    await choose('period-reset')

    expect(summary()['İşlem']).toBe('Puanları sıfırla')
    expect(pageText()).toContain(`10 aktif kişinin toplam ${DEMO_TOTAL_POINTS} puanı 0 yapılır.`)
  })

  it('the page carries one button, which only opens the decision', async () => {
    mockApi({ 'GET /api/points': pointsResponse('manager'), 'POST /api/reset-period': { message: 'ok' } })
    await renderScreen(<PeriodsScreen />, { role: 'admin' })

    // The two choices are radios (also <button> elements); the only real button is the one that opens the decision.
    expect(buttons().filter((b) => b.getAttribute('role') !== 'radio').map(labelOf)).toEqual(['Yeni döneme geç'])
    expect(() => byLabel('Mevcut parolanız')).toThrow()
    await openDialog()
    expect(byLabel('Mevcut parolanız')).toBeDefined()
    expect(sent('POST', '/api/reset-period')).toHaveLength(0)
  })

  it('uses touch padding on period choices', async () => {
    mockApi({ 'GET /api/points': pointsResponse('manager') })
    await renderScreen(<PeriodsScreen />, { role: 'admin' })
    for (const id of ['period-archive', 'period-reset']) {
      expect([...document.getElementById(id)!.parentElement!.classList]).toContain('lg:not-any-pointer-coarse:py-2.5')
    }
  })

  it('capitalizes the confirmation phrase with corrections off', async () => {
    mockApi({ 'GET /api/points': pointsResponse('manager') })
    await renderScreen(<PeriodsScreen />, { role: 'admin' })
    await openDialog()
    const input = byLabel('Onaylamak için GMIM TAŞI yazın')
    expect(['autocapitalize', 'autocorrect', 'spellcheck'].map((key) => input.getAttribute(key))).toEqual(['characters', 'off', 'false'])
  })

  it('period reset needs the typed phrase and the password before the button works', async () => {
    mockApi({ 'GET /api/points': pointsResponse('manager'), 'POST /api/reset-period': { message: 'ok' } })
    await renderScreen(<PeriodsScreen />, { role: 'admin' })
    await openDialog()

    expect(findButton(archiveLabel)?.disabled).toBe(true)
    await fill(byLabel('Mevcut parolanız'), 'parola')
    expect(findButton(archiveLabel)?.disabled).toBe(true)
    await fill(byLabel('Onaylamak için GMIM TAŞI yazın'), 'gmim')
    expect(findButton(archiveLabel)?.disabled).toBe(true)
    await fill(byLabel('Onaylamak için GMIM TAŞI yazın'), 'GMIM TAŞI')
    expect(findButton(archiveLabel)?.disabled).toBe(false)
    await fill(byLabel('Mevcut parolanız'), '')
    expect(findButton(archiveLabel)?.disabled).toBe(true)
    expect(sent('POST', '/api/reset-period')).toHaveLength(0)
  })

  it('the only filled button on the period screen is the dangerous one', async () => {
    mockApi({ 'GET /api/points': pointsResponse('manager') })
    await renderScreen(<PeriodsScreen />, { role: 'admin' })
    await openDialog()

    const filled = [...document.querySelectorAll<HTMLButtonElement>('button[data-emphasis="primary"]')]
    expect(filled.map(labelOf)).toEqual([archiveLabel])
    expect(filled[0].dataset.danger).toBe('true')
  })

  it('sends the action, department, confirmation and password, says so after the server answers, and closes', async () => {
    mockApi({ 'GET /api/points': pointsResponse('manager'), 'POST /api/reset-period': { message: 'Yeni dönem açıldı' } })
    await renderScreen(<PeriodsScreen />, { role: 'admin' })
    await openDialog()
    await fill(byLabel('Mevcut parolanız'), 'parola-1')
    await fill(byLabel('Onaylamak için GMIM TAŞI yazın'), 'GMIM TAŞI')
    expect(notified).not.toHaveBeenCalled()
    await press(archiveLabel)

    expect(sent('POST', '/api/reset-period')[0].body).toEqual({ action: 'archive', department: 'GMIM', confirmation: 'GMIM TAŞI', currentPassword: 'parola-1' })
    expect(notified).toHaveBeenCalledWith('Yeni dönem açıldı')
    expect(() => byLabel('Mevcut parolanız')).toThrow()
    await openDialog()
    expect(byLabel('Mevcut parolanız').value).toBe('')
  })

  it('reset asks for a different phrase and clears what was typed when the choice changes', async () => {
    mockApi({ 'GET /api/points': pointsResponse('manager'), 'POST /api/reset-period': { message: 'ok' } })
    await renderScreen(<PeriodsScreen />, { role: 'admin' })
    await openDialog()
    await fill(byLabel('Onaylamak için GMIM TAŞI yazın'), 'GMIM TAŞI')
    await press('Vazgeç')
    await choose('period-reset')
    await openDialog()

    expect(byLabel('Onaylamak için GMIM SIFIRLA yazın').value).toBe('')
    await fill(byLabel('Mevcut parolanız'), 'parola-1')
    await fill(byLabel('Onaylamak için GMIM SIFIRLA yazın'), 'GMIM SIFIRLA')
    await press(resetLabel)
    expect(sent('POST', '/api/reset-period')[0].body).toMatchObject({ action: 'reset', confirmation: 'GMIM SIFIRLA' })
  })

  it('asks for the department being shown', async () => {
    mockApi({ 'GET /api/points': { ...pointsResponse('manager'), department: 'DUIM' } })
    await renderScreen(<PeriodsScreen />, { role: 'dekan', department: 'DUIM', search: 'department=DUIM' })
    await openDialog()

    expect(byLabel('Onaylamak için DUIM TAŞI yazın')).toBeDefined()
  })

  it('shows the server refusal in the dialog, keeps it open and says nothing was done', async () => {
    mockApi({ 'GET /api/points': pointsResponse('manager'), 'POST /api/reset-period': json({ error: 'FORBIDDEN', message: 'Parola hatalı' }, 403) })
    await renderScreen(<PeriodsScreen />, { role: 'admin' })
    await openDialog()
    await fill(byLabel('Mevcut parolanız'), 'yanlis')
    await fill(byLabel('Onaylamak için GMIM TAŞI yazın'), 'GMIM TAŞI')
    await press(archiveLabel)

    expect(alerts().join()).toContain('Parola hatalı')
    expect(notified).not.toHaveBeenCalled()
    expect(byLabel('Mevcut parolanız').value).toBe('yanlis')
  })

  it('says the impact summary could not be prepared', async () => {
    mockApi({ 'GET /api/points': json({ error: 'X' }, 500) })
    await renderScreen(<PeriodsScreen />, { role: 'admin' })

    expect(alerts().join()).toContain('Etki özeti hazırlanamadı')
    expect(findButton('Yeni döneme geç')).toBeUndefined()
  })

  it('shows no action while loading', async () => {
    mockApi({ 'GET /api/points': () => new Promise(() => {}) })
    await renderScreen(<PeriodsScreen />, { role: 'admin' })

    expect(findButton('Yeni döneme geç')).toBeUndefined()
  })
})
