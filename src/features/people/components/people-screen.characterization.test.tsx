import { act } from 'react'
import { describe, expect, it } from 'vitest'
import { PeopleScreen } from '@/features/people/components/people-screen'
import { person } from '@/test/fixtures'
import { click, flush, submit } from '@/test/render'
import { PAGE } from '@/test/copy'
import { recordHeadButton } from '@/components/design-system'
import { alerts, buttons, byLabel, fill, findButton, getByRole, headings, json, labelOf, mockApi, pageText, press, queryAllByRole, renderScreen, sent, toast } from '@/test/screen'

const duty = { id: 'duty-1', name: 'Staj komisyonu', description: null }
const list = [
  person('dekan-1', 'Özcan Dekan', 'dekan'),
  person('baskan-1', 'Bölüm Başkanı', 'baskan'),
  person('admin-1', 'Zeynep Arslan', 'admin'),
  person('user-1', 'Can Öztürk', 'user', { permanentDuties: [duty] }),
  person('u-eski', 'Hakan Eski', 'user', { isActive: false }),
]
const rowOf = (name: string) => queryAllByRole('listitem').find((li) => li.querySelector('[data-slot="title"]')?.textContent === name)!
// The row's "⋯" menu: opened from the keyboard (Radix opens on Enter), its entries read in order.
async function openMenu(name: string) {
  const trigger = findButton(`${name} için işlemler`)!
  trigger.focus()
  await act(async () => { trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })) })
  await flush()
}
const menuEntries = () => queryAllByRole('menuitem', { within: getByRole('menu') }).map((item) => item.textContent)
async function choose(label: string) {
  await click(queryAllByRole('menuitem', { within: getByRole('menu') }).find((item) => item.textContent === label)!)
  await flush()
  await flush()
}

describe('people screen', () => {
  // E3 bilet 05: passive people have their own group at the end, so a row no longer says "Pasif".
  it('manager sees names, role and e-mail in rows, grouped as department management and assistants', async () => {
    mockApi({ 'GET /api/people': list })
    await renderScreen(<PeopleScreen />, { role: 'baskan' })

    expect(headings()).toEqual(expect.arrayContaining([PAGE.people, 'Bölüm yönetimi', 'Araştırma görevlileri ve temsilciler']))
    expect(rowOf('Can Öztürk').querySelector('[data-slot="meta"]')?.textContent).toBe('Ar.Gör., user-1@example.test')
    expect(rowOf('Hakan Eski').querySelector('[data-slot="meta"]')?.textContent).toBe('Ar.Gör., u-eski@example.test')
    expect(getByRole('region', { name: 'Pasif kişiler' }).textContent).toContain('Hakan Eski')
    expect(rowOf('Özcan Dekan').textContent).toContain('Dekan')
    expect(rowOf('Bölüm Başkanı').textContent).toContain('Bölüm Başkanı')
    expect(sent('GET', '/api/people')[0].query.get('department')).toBe('GMIM')
  })

  it('opens the person as the main Personel record', async () => {
    mockApi({ 'GET /api/people': list })
    await renderScreen(<PeopleScreen />, { role: 'admin', path: '/people' })
    expect(rowOf('Can Öztürk').querySelector('a')?.getAttribute('href')).toBe('/people/user-1')
  })

  it('names the Dekan as Dekan and Bölüm Başkanı in DUİM', async () => {
    mockApi({ 'GET /api/people': list })
    await renderScreen(<PeopleScreen />, { role: 'dekan', department: 'DUIM', search: 'department=DUIM' })

    expect(rowOf('Özcan Dekan').textContent).toContain('Dekan & Bölüm Bşk.')
  })

  it('management rows have no account menu for anyone', async () => {
    mockApi({ 'GET /api/people': list })
    await renderScreen(<PeopleScreen />, { role: 'dekan' })

    expect(findButton('Özcan Dekan için işlemler')).toBeUndefined()
    expect(findButton('Bölüm Başkanı için işlemler')).toBeUndefined()
  })

  it('menu lists Kaldır last and asks for confirmation', async () => {
    mockApi({ 'GET /api/people': list, 'DELETE /api/remove-assistant': { message: 'Can Öztürk sistemden kaldırıldı' } })
    await renderScreen(<PeopleScreen />, { role: 'admin' })
    await openMenu('Can Öztürk')

    expect(menuEntries()).toEqual(['Takvimini gör', 'Parola sıfırla', 'Temsilci yap', 'Pasife al', 'Daimi görevler', 'Kaldır'])
    // Spec 2026-12-03 §3: the person's calendar opens on today with them picked.
    const calendar = [...document.querySelectorAll('[role="menuitem"]')].find((item) => item.textContent === 'Takvimini gör')!
    expect(calendar.closest('a, [href]')?.getAttribute('href') ?? calendar.getAttribute('href')).toMatch(/^\/calendar\?date=\d{4}-\d{2}-\d{2}&person=/)
    await choose('Kaldır')
    const dialog = getByRole('alertdialog')
    expect(dialog.textContent).toContain('Can Öztürk sistemden kaldırılsın mı?')
    expect(dialog.textContent).toContain('geri alınamaz')
    expect(sent('DELETE', '/api/remove-assistant')).toHaveLength(0)
    await press('Vazgeç')
    expect(sent('DELETE', '/api/remove-assistant')).toHaveLength(0)

    await openMenu('Can Öztürk')
    await choose('Kaldır')
    // The dialog's own Kaldır is the danger button (a short label fits a phone's half width).
    const confirm = queryAllByRole('button', { within: getByRole('alertdialog') }).find((b) => b.textContent === 'Kaldır')!
    expect(confirm.getAttribute('data-danger')).toBe('true')
    await click(confirm)
    await flush()
    expect(sent('DELETE', '/api/remove-assistant').map((call) => call.query.get('id'))).toEqual(['user-1'])
    expect(toast.custom).toHaveBeenCalledTimes(1)
  })

  it('a passive person offers Aktif et; a Temsilci can only demote another Temsilci and cannot act on themselves, and no Kaldır', async () => {
    mockApi({ 'GET /api/people': [...list, person('admin-2', 'İkinci Temsilci', 'admin')] })
    await renderScreen(<PeopleScreen />, { role: 'admin' })
    const close = async () => {
      await act(async () => { document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })) })
      await flush()
    }

    await openMenu('Hakan Eski')
    expect(menuEntries()).toContain('Aktif et')
    await close()
    await openMenu('İkinci Temsilci')
    // Decision 17: no password or passive for another Temsilci; decision 21 (loosened 2026-12-03): the role can come off.
    expect(menuEntries()).toEqual(['Takvimini gör', 'Temsilciliği kaldır', 'Daimi görevler'])
    await close()
    await openMenu('Zeynep Arslan')
    expect(menuEntries()).toEqual(['Takvimini gör', 'Daimi görevler'])
  })

  it('makes someone passive and says what the server answered', async () => {
    mockApi({ 'GET /api/people': list, 'PUT /api/toggle-active': { message: 'Kişi pasife alındı' } })
    await renderScreen(<PeopleScreen />, { role: 'admin' })
    await openMenu('Can Öztürk')
    await choose('Pasife al')

    expect(sent('PUT', '/api/toggle-active')[0].body).toEqual({ assistantId: 'user-1', isActive: false })
    expect(toast.custom).toHaveBeenCalledTimes(1)
  })

  it('reset password sends the new password for that person only', async () => {
    mockApi({ 'GET /api/people': list, 'PUT /api/reset-password': { message: 'Parola sıfırlandı' } })
    await renderScreen(<PeopleScreen />, { role: 'admin' })
    await openMenu('Can Öztürk')
    await choose('Parola sıfırla')

    expect(headings()).toContain('Parolayı sıfırla')
    await fill(byLabel('Yeni parola'), 'gecici-1234')
    await submit(byLabel('Yeni parola').closest('form')!)
    expect(sent('PUT', '/api/reset-password')[0].body).toEqual({ assistantId: 'user-1', newPassword: 'gecici-1234' })
  })

  it('keeps personnel actions at touch size', async () => {
    mockApi({ 'GET /api/people': list })
    await renderScreen(<PeopleScreen />, { role: 'admin' })
    const expectTouchSize = (name: string) => {
      expect([...findButton(name)!.classList]).toEqual(expect.arrayContaining(['size-11', 'lg:not-any-pointer-coarse:size-9']))
    }
    // E3.6 review 28: the row's "⋯" is the record head's icon button (32 px with a mouse, 44 px with touch).
    expect(findButton('Can Öztürk için işlemler')!.className.split(' ').sort()).toEqual(recordHeadButton.split(' ').sort())
    await openMenu('Can Öztürk')
    await choose('Daimi görevler')
    expectTouchSize('Staj komisyonu görevini sil')
  })

  it('capitalizes each word of the full name', async () => {
    mockApi({ 'GET /api/people': list })
    await renderScreen(<PeopleScreen />, { role: 'admin' })
    await press('Yeni araştırma görevlisi')
    expect(byLabel('Ad soyad').getAttribute('autocapitalize')).toBe('words')
  })

  it('add assistant sends the current department', async () => {
    mockApi({ 'GET /api/people': list, 'POST /api/add-assistant': { message: 'Kişi eklendi' } })
    await renderScreen(<PeopleScreen />, { role: 'dekan', department: 'DUIM', search: 'department=DUIM' })
    await press('Yeni araştırma görevlisi')
    await fill(byLabel('Ad soyad'), 'Elif Şahin')
    await fill(byLabel('E-posta'), 'elif@example.test')
    await press('Kişiyi ekle')

    expect(sent('POST', '/api/add-assistant')[0].body).toMatchObject({ name: 'Elif Şahin', email: 'elif@example.test', department: 'DUIM' })
  })

  it('the add form says what is missing under the field and sends nothing', async () => {
    mockApi({ 'GET /api/people': list, 'POST /api/add-assistant': { message: 'Kişi eklendi' } })
    await renderScreen(<PeopleScreen />, { role: 'admin' })
    await press('Yeni araştırma görevlisi')
    await fill(byLabel('Ad soyad'), 'Elif Şahin')
    await fill(byLabel('E-posta'), 'elif')
    await press('Kişiyi ekle')

    expect(byLabel('E-posta').nextElementSibling?.textContent).toBe('Geçerli bir e-posta yazın.')
    expect(sent('POST', '/api/add-assistant')).toHaveLength(0)
  })

  it('adds and removes a permanent duty through the duty change request', async () => {
    mockApi({ 'GET /api/people': list, 'POST /api/pending-duty': { message: 'Görev eklendi' } })
    await renderScreen(<PeopleScreen />, { role: 'admin' })
    await openMenu('Can Öztürk')
    await choose('Daimi görevler')
    await fill(byLabel('Yeni görev adı'), 'Laboratuvar sorumlusu')
    await press('Görevi ekle')
    await press('Staj komisyonu görevini sil')

    expect(sent('POST', '/api/pending-duty').map((call) => call.body)).toEqual([
      expect.objectContaining({ assistantId: 'user-1', changeType: 'add', dutyName: 'Laboratuvar sorumlusu' }),
      expect.objectContaining({ assistantId: 'user-1', changeType: 'delete', dutyId: 'duty-1' }),
    ])
  })

  it('shows the server refusal under the list and says no success', async () => {
    mockApi({ 'GET /api/people': list, 'PUT /api/toggle-active': json({ error: 'FORBIDDEN', message: 'Bu işlem için yetkiniz yok.' }, 403) })
    await renderScreen(<PeopleScreen />, { role: 'admin' })
    await openMenu('Can Öztürk')
    await choose('Pasife al')

    expect(alerts()).toEqual(['Bu işlem için yetkiniz yok.'])
    expect(toast.custom).not.toHaveBeenCalled()
  })

  it('shows the empty state text', async () => {
    mockApi({ 'GET /api/people': [] })
    await renderScreen(<PeopleScreen />, { role: 'admin' })

    expect(pageText()).toContain('Personel kaydı yok')
  })

  it('shows an error with a retry button', async () => {
    let attempt = 0
    mockApi({ 'GET /api/people': () => (++attempt === 1 ? json({ error: 'X' }, 500) : list) })
    await renderScreen(<PeopleScreen />, { role: 'admin' })

    expect(pageText()).toContain('Personel alınamadı')
    await press('Yeniden dene')
    expect(pageText()).toContain('Can Öztürk')
  })

  it('shows no empty text while loading', async () => {
    mockApi({ 'GET /api/people': () => new Promise(() => {}) })
    await renderScreen(<PeopleScreen />, { role: 'admin' })

    expect(pageText()).not.toContain('Personel kaydı yok')
    expect(buttons().some((b) => labelOf(b) === 'Yeni araştırma görevlisi')).toBe(true)
  })
})
