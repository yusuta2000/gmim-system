import { afterEach, describe, expect, it, vi } from 'vitest'
import { AccountScreen } from '@/features/account/account-screen'
import { ALL_ROLES, pointsResponse } from '@/test/fixtures'
import { byLabel, fill, findButton, flush, getByRole, json, mockApi, nav, pageText, press, queryAllByRole, renderArrived, renderScreen, sent, status, useScreenHistory, userOf } from '@/test/screen'
import Link from 'next/link'
import { departmentHref, PortalContextProvider } from '@/components/app-shell/portal-context'
import { RecordNavigationSession, useRecordLink } from '@/components/entity/record-navigation-context'
import { click, submit } from '@/test/render'

const noPoints = { 'GET /api/points': pointsResponse('user') }

describe('account page', () => {
  afterEach(() => { document.documentElement.classList.remove('dark'); vi.unstubAllGlobals() })

  it.each(ALL_ROLES)('account page offers password change, theme, help and logout to every role (%s)', async (role) => {
    mockApi(noPoints)
    await renderScreen(<AccountScreen />, { role, path: '/account' })

    expect(byLabel('Mevcut şifre')).toBeTruthy()
    expect(byLabel('Yeni şifre')).toBeTruthy()
    expect(findButton('Şifreyi değiştir')).toBeTruthy()
    const theme = getByRole('group', { name: 'Tema' })
    expect(queryAllByRole('button', { within: theme }).map((r) => r.textContent)).toEqual(['Sistem', 'Açık', 'Koyu'])
    expect(findButton('Çıkış yap')).toBeTruthy()
    const help = getByRole('region', { name: 'Yardım' })
    expect(help.querySelectorAll('details').length).toBeGreaterThan(0)
  })

  it('the theme choice marks the selected one and saves a new choice', async () => {
    const saved = new Map<string, string>()
    vi.stubGlobal('localStorage', { getItem: (k: string) => saved.get(k) ?? null, setItem: (k: string, v: string) => void saved.set(k, v), removeItem: () => {} })
    mockApi(noPoints)
    await renderScreen(<AccountScreen />, { role: 'user', path: '/account' })
    const choices = () => queryAllByRole('button', { within: getByRole('group', { name: 'Tema' }) })
    expect(choices().filter((r) => r.getAttribute('aria-pressed') === 'true').map((r) => r.textContent)).toEqual(['Sistem'])
    await click(choices()[2]); await flush()
    expect(saved.get('gmim_theme')).toBe('dark')
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    expect(choices().filter((r) => r.getAttribute('aria-pressed') === 'true').map((r) => r.textContent)).toEqual(['Koyu'])
  })

  it('shows the name, role and department', async () => {
    mockApi(noPoints)
    await renderScreen(<AccountScreen />, { role: 'user', path: '/account' })
    expect(getByRole('heading', { name: 'Hesap' }).tagName).toBe('H1')
    expect(pageText()).toContain('Can Öztürk')
    expect(pageText()).toContain('Araştırma Görevlisi, GMİM')
  })

  it('an Ar.Gör sees their own points, place in line and breakdown by barem', async () => {
    mockApi(noPoints)
    await renderScreen(<AccountScreen />, { role: 'user', path: '/account' })

    expect(pageText()).toContain('10 puan')
    expect(pageText()).toContain('Görev sırası 3 / 10')
    // The same summary part as the person record (E3 bilet 02), fed from the points table as before.
    expect(pageText()).toContain('Paydan sapma−1,8')
    expect(pageText()).toContain('Bu dönemki görev1')
    expect(pageText()).toContain('Son görev24 Kas 2026')
    const table = getByRole('table', { name: 'Onaylı görevler (tüm kayıtlar)' })
    const theme = getByRole('group', { name: 'Tema' })
    const password = byLabel('Mevcut şifre')
    expect(theme.compareDocumentPosition(password) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(password.compareDocumentPosition(table) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    const rows = [...table.querySelectorAll('tr')].map((tr) => [...tr.children].map((cell) => cell.textContent))
    expect(rows).toEqual([
      ['Barem', 'Adet', 'Puan'],
      ['Gözetmenlik, mesai dışı', '1', '5'],
      ['Tutanak', '1', '5'],
      ['Döküm toplamı', '2', '10'],
    ])
  })

  it('a Temsilci sees only their own breakdown even though the API sends everyone\'s', async () => {
    const response = pointsResponse('manager')
    response.people = response.people.map((person) => ({ ...person, isCurrentUser: person.id === 'admin-1' }))
    mockApi({ 'GET /api/points': response })
    await renderScreen(<AccountScreen />, { role: 'admin', path: '/account' })

    expect(pageText()).toContain('13 puan')
    expect(pageText()).toContain('Görev sırası 7 / 10')
    expect(queryAllByRole('table')).toHaveLength(1)
    const rows = [...getByRole('table', { name: 'Onaylı görevler (tüm kayıtlar)' }).querySelectorAll('tr')].map((tr) => [...tr.children].map((cell) => cell.textContent))
    expect(rows).toEqual([
      ['Barem', 'Adet', 'Puan'],
      ['Gözetmenlik, mesai dışı', '1', '5'],
      ['Tutanak', '1', '8'],
      ['Döküm toplamı', '2', '13'],
    ])
    for (const other of ['Emre Aydın', 'Deniz Çelik', 'Can Öztürk']) expect(pageText()).not.toContain(other)
  })

  it('people outside the points list (Bölüm Başkanı, Dekan) get no points block and send no points request', async () => {
    for (const role of ['baskan', 'dekan'] as const) {
      mockApi({})
      await renderScreen(<AccountScreen />, { role, path: '/account' })
      expect(queryAllByRole('table')).toHaveLength(0)
      expect(sent('GET', '/api/points')).toHaveLength(0)
    }
  })

  it('says when the points could not be loaded, and the rest of the page still works', async () => {
    let recover = false
    mockApi({ 'GET /api/points': () => recover ? pointsResponse('user') : json({ error: 'SERVER_ERROR' }, 500) })
    await renderScreen(<AccountScreen />, { role: 'user', path: '/account' })
    expect(getByRole('alert').textContent).toContain('Puan bilginiz alınamadı.')
    expect(findButton('Şifreyi değiştir')).toBeTruthy()
    recover = true
    await press('Yeniden dene')
    await flush()
    expect(getByRole('table', { name: 'Onaylı görevler (tüm kayıtlar)' })).toBeTruthy()
  })

  it('shows a loading status while the points arrive', async () => {
    mockApi({ 'GET /api/points': () => new Promise(() => {}) })
    await renderScreen(<AccountScreen />, { role: 'user', path: '/account' })
    expect(status().map((el) => el.getAttribute('aria-label'))).toContain('Puan bilginiz yükleniyor')
  })

  it('changes the password with PUT', async () => {
    mockApi({ ...noPoints, 'PUT /api/change-password': { success: true } })
    await renderScreen(<AccountScreen />, { role: 'user', path: '/account' })
    await fill(byLabel('Mevcut şifre'), 'eski')
    await fill(byLabel('Yeni şifre'), 'yenisifre')
    await submit(findButton('Şifreyi değiştir')!.form!)
    await flush()
    await flush()
    expect(sent('PUT', '/api/change-password').map((call) => call.body)).toEqual([{ currentPassword: 'eski', newPassword: 'yenisifre' }])
  })

  it('logs out and returns to the login page', async () => {
    mockApi({ ...noPoints, 'POST /api/logout': { success: true } })
    await renderScreen(<AccountScreen />, { role: 'user', path: '/account' })
    await press('Çıkış yap')
    expect(sent('POST', '/api/logout')).toHaveLength(1)
    expect(nav.replace).toHaveBeenCalledWith('/')
  })

  it('leads back to the screen the person came from', async () => {
    mockApi(noPoints)
    await renderArrived(<AccountScreen />, { role: 'user', path: '/account', from: '/tasks?status=assigned' })
    const back = getByRole('link', { name: 'Görevler' })
    expect(back.getAttribute('href')).toBe('/tasks?status=assigned')
  })

  // ADR-0029 madde 7: a Dekan's department switch keeps the screen and the navigation session, so Hesap still leads back
  // to the screen the Dekan opened it from.
  it('a Dekan switching department on Hesap still has the way back to the screen they came from', async () => {
    mockApi(noPoints)
    function Screen() {
      // What the department menu does (portal-context setDepartment), at the current address.
      const switchDepartment = () => nav.replace(departmentHref(nav.pathname, nav.search, 'DUIM'))
      const account = useRecordLink()('/account?department=GMIM', 'account')
      if (nav.pathname !== '/account') return <main><h1>Görevler</h1><Link {...account}>Hesap</Link></main>
      return <><button type="button" onClick={switchDepartment}>Bölüm değiştir</button><AccountScreen /></>
    }
    // The portal context reads the department from the address on every navigation, as the app's layout does.
    function Flow() {
      useScreenHistory()
      return <PortalContextProvider user={userOf('dekan')}><RecordNavigationSession><Screen /></RecordNavigationSession></PortalContextProvider>
    }
    await renderScreen(<Flow />, { role: 'dekan', path: '/tasks', search: 'department=GMIM' })
    await click(getByRole('link', { name: 'Hesap' }))
    await flush()
    expect(nav.pathname).toBe('/account')
    await press('Bölüm değiştir')
    await vi.waitFor(() => expect(nav.search).toBe('department=DUIM'))
    // The way back carries the department the Dekan is in now, and pressing it does not switch the department back.
    const back = getByRole('link', { name: 'Görevler' })
    expect(back.getAttribute('href')).toBe('/tasks?department=DUIM')
    await click(back)
    await vi.waitFor(() => expect(nav.pathname).toBe('/tasks'))
    expect(nav.search).toBe('department=DUIM')
  })

  // E3.5 bilet 12 (envanter satır 45): Hesap opened from the address bar, a bookmark or a new tab came from no screen, so
  // it names none (ADR-0029 madde 4: no source, no "‹ kaynak"; the menu is the way on). It used to say "‹ Gelen kutusu".
  it.each(ALL_ROLES)('names no way back when opened directly (%s)', async (role) => {
    mockApi(noPoints)
    await renderScreen(<AccountScreen />, { role, path: '/account' })
    const backs = queryAllByRole('link').filter((link) => link.querySelector('svg.lucide-chevron-left'))
    expect(backs.map((link) => link.textContent)).toEqual([])
  })

  it('help on the account page covers each screen the person can open, in their role', async () => {
    mockApi(noPoints)
    await renderScreen(<AccountScreen />, { role: 'user', path: '/account' })
    const titles = [...getByRole('region', { name: 'Yardım' }).querySelectorAll('details summary')].map((el) => el.textContent)
    expect(titles).toEqual(['Gelen kutusu', 'Görevler', 'Takvim', 'Görevlendirme sırası', 'Duyurular', 'Hesap'])
    expect(pageText()).not.toContain('Çöp kutusu')
  })

  it('the help of the page the person came from is first and open; the others stay closed', async () => {
    mockApi(noPoints)
    await renderArrived(<AccountScreen />, { role: 'user', path: '/account', from: '/calendar?view=week' })
    const details = [...getByRole('region', { name: 'Yardım' }).querySelectorAll('details')]
    expect(details.map((el) => el.querySelector('summary')?.textContent)).toEqual(['Takvim', 'Gelen kutusu', 'Görevler', 'Görevlendirme sırası', 'Duyurular', 'Hesap'])
    expect(details.map((el) => el.open)).toEqual([true, false, false, false, false, false])
  })

  it('no help is open when the person came from nowhere', async () => {
    mockApi(noPoints)
    await renderScreen(<AccountScreen />, { role: 'user', path: '/account' })
    expect([...getByRole('region', { name: 'Yardım' }).querySelectorAll('details')].some((el) => el.open)).toBe(false)
  })
})
