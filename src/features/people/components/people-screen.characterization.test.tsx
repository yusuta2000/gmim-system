import { describe, expect, it } from 'vitest'
import { PeopleScreen } from '@/features/people/components/people-screen'
import { person } from '@/test/fixtures'
import { click, flush, submit } from '@/test/render'
import { buttons, byLabel, fill, findButton, headings, json, labelOf, mockApi, pageText, press, renderScreen, sent, toast } from '@/test/screen'

const duty = { id: 'duty-1', name: 'Staj komisyonu', description: null }
const list = [
  person('dekan-1', 'Özcan Dekan', 'dekan'),
  person('baskan-1', 'Bölüm Başkanı', 'baskan'),
  person('admin-1', 'Zeynep Arslan', 'admin'),
  person('user-1', 'Can Öztürk', 'user', { permanentDuties: [duty] }),
  person('u-eski', 'Hakan Eski', 'user', { isActive: false }),
]
const cardOf = (name: string) => [...document.querySelectorAll('[data-slot="card"]')].find((card) => card.querySelector('[data-slot="card-title"]')?.textContent === name)!
const labelsIn = (name: string) => [...cardOf(name).querySelectorAll('button')].map((b) => labelOf(b))

describe('people screen', () => {
  it('manager sees names and e-mail, grouped as department management and assistants', async () => {
    mockApi({ 'GET /api/people': list })
    await renderScreen(<PeopleScreen />, { role: 'baskan' })

    expect(headings()).toEqual(expect.arrayContaining(['Personel', 'Bölüm yönetimi', 'Araştırma görevlileri ve temsilciler']))
    expect(pageText()).toContain('user-1@example.test')
    expect(pageText()).toContain('3 kişi')
    expect(cardOf('Özcan Dekan').textContent).toContain('Dekan')
    expect(cardOf('Bölüm Başkanı').textContent).toContain('Bölüm Başkanı')
    expect(sent('GET', '/api/people')[0].query.get('department')).toBe('GMIM')
  })

  it('names the Dekan as Dekan and Bölüm Başkanı in DUİM', async () => {
    mockApi({ 'GET /api/people': list })
    await renderScreen(<PeopleScreen />, { role: 'dekan', department: 'DUIM', search: 'department=DUIM' })

    expect(cardOf('Özcan Dekan').textContent).toContain('Dekan & Bölüm Bşk.')
  })

  it('management cards have no account buttons for anyone', async () => {
    mockApi({ 'GET /api/people': list })
    await renderScreen(<PeopleScreen />, { role: 'dekan' })

    expect(labelsIn('Özcan Dekan')).toEqual([])
    expect(labelsIn('Bölüm Başkanı')).toEqual([])
  })

  it('an Ar.Gör card offers every account action to a Temsilci', async () => {
    mockApi({ 'GET /api/people': list })
    await renderScreen(<PeopleScreen />, { role: 'admin' })

    expect(labelsIn('Can Öztürk')).toEqual(['Görev ekle', 'Staj komisyonu görevini sil', 'Pasif yap', 'Temsilci yap', 'Parola sıfırla', 'Kaldır'])
    expect(labelsIn('Hakan Eski')).toContain('Aktif yap')
    expect(cardOf('Hakan Eski').textContent).toContain('Pasif')
  })

  it('a Temsilci card offers role removal, and not to the Temsilci themselves', async () => {
    mockApi({ 'GET /api/people': list })
    await renderScreen(<PeopleScreen />, { role: 'admin' })

    expect(labelsIn('Zeynep Arslan')).toContain('Temsilciliği kaldır')
    expect(findButton('Temsilciliği kaldır')?.disabled).toBe(true)
    expect(labelsIn('Zeynep Arslan')).not.toContain('Kaldır')
  })

  it('makes someone passive and says what the server answered', async () => {
    mockApi({ 'GET /api/people': list, 'PUT /api/toggle-active': { message: 'Kişi pasife alındı' } })
    await renderScreen(<PeopleScreen />, { role: 'admin' })
    await press('Pasif yap')

    expect(sent('PUT', '/api/toggle-active')[0].body).toEqual({ assistantId: 'user-1', isActive: false })
    expect(toast.success).toHaveBeenCalledWith('Kişi pasife alındı')
  })

  it('reset password sends the new password for that person only', async () => {
    mockApi({ 'GET /api/people': list, 'PUT /api/reset-password': { message: 'Parola sıfırlandı' } })
    await renderScreen(<PeopleScreen />, { role: 'admin' })
    await press('Parola sıfırla')

    expect(headings()).toContain('Parolayı sıfırla')
    await fill(byLabel('Yeni parola'), 'gecici-1234')
    await submit(byLabel('Yeni parola').closest('form')!)
    expect(sent('PUT', '/api/reset-password')[0].body).toEqual({ assistantId: 'user-1', newPassword: 'gecici-1234' })
  })

  it('removing a person asks first and sends nothing until confirmed', async () => {
    mockApi({ 'GET /api/people': list, 'DELETE /api/remove-assistant': { message: 'Kişi kaldırıldı' } })
    await renderScreen(<PeopleScreen />, { role: 'admin' })
    await press('Kaldır')

    expect(headings()).toContain('Personeli sistemden kaldır?')
    expect(sent('DELETE', '/api/remove-assistant')).toHaveLength(0)
    await press('Vazgeç')
    expect(sent('DELETE', '/api/remove-assistant')).toHaveLength(0)
    await press('Kaldır')
    await press('Kalıcı olarak kaldır')
    expect(sent('DELETE', '/api/remove-assistant')[0].query.get('id')).toBe('user-1')
  })

  it('adds a person to the department being shown', async () => {
    mockApi({ 'GET /api/people': list, 'POST /api/add-assistant': { message: 'Kişi eklendi' } })
    await renderScreen(<PeopleScreen />, { role: 'dekan', department: 'DUIM', search: 'department=DUIM' })
    await press('Yeni araştırma görevlisi')
    await fill(byLabel('Ad soyad'), 'Elif Şahin')
    await fill(byLabel('E-posta'), 'elif@example.test')
    await submit(byLabel('Ad soyad').closest('form')!)

    expect(sent('POST', '/api/add-assistant')[0].body).toMatchObject({ name: 'Elif Şahin', email: 'elif@example.test', department: 'DUIM' })
  })

  it('adds a permanent duty through the duty change request', async () => {
    mockApi({ 'GET /api/people': list, 'POST /api/pending-duty': { message: 'Görev eklendi' } })
    await renderScreen(<PeopleScreen />, { role: 'admin' })
    await click([...cardOf('Can Öztürk').querySelectorAll('button')].find((b) => labelOf(b) === 'Görev ekle')!)
    await flush()
    await fill(byLabel('Görev adı'), 'Laboratuvar sorumlusu')
    await submit(byLabel('Görev adı').closest('form')!)

    expect(sent('POST', '/api/pending-duty')[0].body).toMatchObject({ assistantId: 'user-1', changeType: 'add', dutyName: 'Laboratuvar sorumlusu' })
  })

  it('shows the server refusal as an error notice', async () => {
    mockApi({ 'GET /api/people': list, 'PUT /api/toggle-active': json({ error: 'FORBIDDEN', message: 'Bu işlem için yetkiniz yok.' }, 403) })
    await renderScreen(<PeopleScreen />, { role: 'admin' })
    await press('Pasif yap')

    expect(toast.error).toHaveBeenCalledWith('Bu işlem için yetkiniz yok.')
    expect(toast.success).not.toHaveBeenCalled()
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

    expect(pageText()).toContain('Personel yüklenemedi')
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
