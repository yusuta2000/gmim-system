import { describe, expect, it } from 'vitest'
import { PeriodsScreen } from '@/features/management/periods/periods-screen'
import { DEMO_TOTAL_POINTS, pointsResponse } from '@/test/fixtures'
import { click, flush } from '@/test/render'
import { PAGE } from '@/test/copy'
import { alerts, byLabel, fill, findButton, headings, json, mockApi, pageText, press, queryAllByRole, renderScreen, sent, toast } from '@/test/screen'

const archiveLabel = 'Puanları taşı ve yeni dönemi aç'
const resetLabel = 'Puanları sıfırla ve yeni dönemi aç'
const choose = async (id: string) => { await click(document.getElementById(id)!); await flush() }

describe('period management', () => {
  it('manager sees how many people and points the action touches', async () => {
    mockApi({ 'GET /api/points': pointsResponse('manager') })
    await renderScreen(<PeriodsScreen />, { role: 'admin' })

    expect(headings()).toContain(PAGE.periods)
    expect(queryAllByRole('group', { name: 'Aktif kişi: 10' })).toHaveLength(1)
    expect(queryAllByRole('group', { name: `Toplam puan: ${DEMO_TOTAL_POINTS}` })).toHaveLength(1)
    expect(queryAllByRole('group', { name: 'İşlem: Puanları taşı' })).toHaveLength(1)
    expect(pageText()).toContain(`10 aktif kişinin toplam ${DEMO_TOTAL_POINTS} puanı 0 yapılır.`)
  })

  it('requires the typed confirmation and the password before the button works', async () => {
    mockApi({ 'GET /api/points': pointsResponse('manager'), 'POST /api/reset-period': { message: 'ok' } })
    await renderScreen(<PeriodsScreen />, { role: 'admin' })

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

  it('sends the action, department, confirmation and password, and clears the fields after the server answers', async () => {
    mockApi({ 'GET /api/points': pointsResponse('manager'), 'POST /api/reset-period': { message: 'Yeni dönem açıldı' } })
    await renderScreen(<PeriodsScreen />, { role: 'admin' })
    await fill(byLabel('Mevcut parolanız'), 'parola-1')
    await fill(byLabel('Onaylamak için GMIM TAŞI yazın'), 'GMIM TAŞI')
    await press(archiveLabel)

    expect(sent('POST', '/api/reset-period')[0].body).toEqual({ action: 'archive', department: 'GMIM', confirmation: 'GMIM TAŞI', currentPassword: 'parola-1' })
    expect(toast.success).toHaveBeenCalledWith('Yeni dönem açıldı')
    expect(byLabel('Mevcut parolanız').value).toBe('')
  })

  it('reset asks for a different phrase and clears what was typed when the choice changes', async () => {
    mockApi({ 'GET /api/points': pointsResponse('manager'), 'POST /api/reset-period': { message: 'ok' } })
    await renderScreen(<PeriodsScreen />, { role: 'admin' })
    await fill(byLabel('Onaylamak için GMIM TAŞI yazın'), 'GMIM TAŞI')
    await choose('period-reset')

    expect(byLabel('Onaylamak için GMIM SIFIRLA yazın').value).toBe('')
    await fill(byLabel('Mevcut parolanız'), 'parola-1')
    await fill(byLabel('Onaylamak için GMIM SIFIRLA yazın'), 'GMIM SIFIRLA')
    await press(resetLabel)
    expect(sent('POST', '/api/reset-period')[0].body).toMatchObject({ action: 'reset', confirmation: 'GMIM SIFIRLA' })
  })

  it('asks for the department being shown', async () => {
    mockApi({ 'GET /api/points': { ...pointsResponse('manager'), department: 'DUIM' } })
    await renderScreen(<PeriodsScreen />, { role: 'dekan', department: 'DUIM', search: 'department=DUIM' })

    expect(byLabel('Onaylamak için DUIM TAŞI yazın')).toBeDefined()
  })

  it('shows the server refusal and no success when the password is wrong', async () => {
    mockApi({ 'GET /api/points': pointsResponse('manager'), 'POST /api/reset-period': json({ error: 'FORBIDDEN', message: 'Parola hatalı' }, 403) })
    await renderScreen(<PeriodsScreen />, { role: 'admin' })
    await fill(byLabel('Mevcut parolanız'), 'yanlis')
    await fill(byLabel('Onaylamak için GMIM TAŞI yazın'), 'GMIM TAŞI')
    await press(archiveLabel)

    expect(toast.error).toHaveBeenCalledWith('Parola hatalı')
    expect(toast.success).not.toHaveBeenCalled()
  })

  it('says the impact summary could not be prepared', async () => {
    mockApi({ 'GET /api/points': json({ error: 'X' }, 500) })
    await renderScreen(<PeriodsScreen />, { role: 'admin' })

    expect(alerts().join()).toContain('Etki özeti hazırlanamadı')
    expect(findButton(archiveLabel)).toBeUndefined()
  })

  it('shows no action while loading', async () => {
    mockApi({ 'GET /api/points': () => new Promise(() => {}) })
    await renderScreen(<PeriodsScreen />, { role: 'admin' })

    expect(findButton(archiveLabel)).toBeUndefined()
  })
})
