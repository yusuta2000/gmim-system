import { beforeEach, describe, expect, it, vi } from 'vitest'

// notify() draws through Sonner's custom toast; the test reads the words the screen asked it to say.
const notified = vi.hoisted(() => vi.fn())
vi.mock('@/components/design-system/notice', () => ({ notify: notified, NoticeHost: () => null }))

import { DashboardScreen } from '@/features/dashboard/components/dashboard-screen'
import { dashboardApproval, dashboardAssistant, dashboardManager, GEM_TASK } from '@/test/fixtures'
import { BANNED_RANKING_WORDS } from '@/test/copy'
import { alerts, byLabel, calls, click, fill, flush, findButton, findLink, getByRole, headings, json, mockApi, nav, pageText, press, queryAllByRole, renderScreen, sent, status } from '@/test/screen'

beforeEach(() => notified.mockClear())

const never = () => new Promise(() => {})
// A server answer the test releases by hand, to look at the screen while the request runs.
function held<T>() {
  let release!: (value: T) => void
  const promise = new Promise<T>((resolve) => { release = resolve })
  return { promise, release }
}
// The dialog's own button, not the card's button of the same name behind it.
const inDialog = (role: string, label: string) => queryAllByRole('button', { within: getByRole(role) }).find((button) => button.textContent === label) as HTMLButtonElement
async function pressIn(role: string, label: string) {
  await click(inDialog(role, label))
  for (let i = 0; i < 3; i++) await flush()
}
const focusCard = () => getByRole('region', { name: 'Yanıt bekleyen iş' })
const emphasis = (label: string) => findButton(label)?.getAttribute('data-emphasis')

describe('inbox for an Ar.Gör', () => {
  it("user with two waiting tasks sees the focus card and '1 iş daha yanıt bekliyor'", async () => {
    mockApi({ 'GET /api/dashboard': dashboardAssistant })
    await renderScreen(<DashboardScreen />, { role: 'user', path: '/dashboard' })

    expect(headings()).toContain('Gelen kutusu')
    const card = focusCard()
    const title = findLink(GEM_TASK.description)!
    expect(card.contains(title)).toBe(true)
    // ADR-0029 (E3.5 G11): the job opens in the Gelen kutusu, not on Görevler.
    expect(title.getAttribute('href')).toBe('/dashboard?acik=task:task-gem')
    expect(card.textContent).toContain('Gözetmenlik, 5 puan')
    expect(card.textContent).toContain('11 Aralık Cuma')
    expect(card.textContent).toContain('17:30 ile 19:30 arası, Tuzla Kampüsü B-204')
    expect(emphasis('Reddet')).toBe('secondary')
    expect(emphasis('Kabul et')).toBe('primary')
    expect(findLink('1 iş daha yanıt bekliyor')?.getAttribute('href')).toBe('/tasks?status=assigned')
    expect(sent('GET', '/api/dashboard')[0].query.get('department')).toBe('GMIM')
  })

  it("draws the card's Kabul et as secondary while a Peek record owns the primary button", async () => {
    mockApi({ 'GET /api/dashboard': dashboardAssistant })
    // The DashboardScreen alone: the Peek itself is the shell's (OpenRecordHost), so only the address says it is open.
    await renderScreen(<DashboardScreen />, { role: 'user', path: '/dashboard', search: 'acik=task:task-lab' })

    expect(emphasis('Kabul et')).toBe('secondary')
  })

  it("user with none sees 'Yanıt bekleyen işiniz yok.'", async () => {
    mockApi({ 'GET /api/dashboard': { ...dashboardAssistant, focus: null, moreCount: 0 } })
    await renderScreen(<DashboardScreen />, { role: 'user' })

    expect(pageText()).toContain('Yanıt bekleyen işiniz yok.')
    expect(queryAllByRole('region', { name: 'Yanıt bekleyen iş' })).toHaveLength(0)
    expect(findButton('Kabul et')).toBeUndefined()
  })

  it('accepting from the focus card shows the notice only after the server confirms', async () => {
    const answer = held<unknown>()
    let loads = 0
    mockApi({
      'GET /api/dashboard': () => (++loads === 1 ? dashboardAssistant : { ...dashboardAssistant, focus: null, moreCount: 0 }),
      'PUT /api/respond-task': () => answer.promise,
    })
    await renderScreen(<DashboardScreen />, { role: 'user' })

    await press('Kabul et')
    expect(sent('PUT', '/api/respond-task')[0].body).toEqual({ taskId: 'task-gem', action: 'accept' })
    expect(findButton('Gönderiliyor')?.disabled).toBe(true)
    expect(findButton('Reddet')?.disabled).toBe(true)
    expect(notified).not.toHaveBeenCalled()

    answer.release({ message: 'Görev kabul edildi, puan eklendi', task: { id: 'task-gem', points: 6 } })
    for (let i = 0; i < 4; i++) await flush()

    expect(notified).toHaveBeenCalledWith('Kabul edildi, 6 puan eklendi.')
    expect(sent('GET', '/api/dashboard')).toHaveLength(2)
    expect(pageText()).toContain('Yanıt bekleyen işiniz yok.')
  })

  it('a failed accept keeps the card and shows the error', async () => {
    mockApi({
      'GET /api/dashboard': dashboardAssistant,
      'PUT /api/respond-task': json({ error: 'CONFLICT', message: 'Bu görev zaten yanıtlanmış' }, 409),
    })
    await renderScreen(<DashboardScreen />, { role: 'user' })

    await press('Kabul et')

    expect(alerts()).toContain('Bu görev zaten yanıtlanmış')
    expect(focusCard()).toBeDefined()
    expect(findButton('Kabul et')?.disabled).toBe(false)
    expect(notified).not.toHaveBeenCalled()
  })

  it('rejecting asks for a reason before anything is sent', async () => {
    mockApi({ 'GET /api/dashboard': dashboardAssistant, 'PUT /api/respond-task': { message: 'ok' } })
    await renderScreen(<DashboardScreen />, { role: 'user' })

    await press('Reddet')
    expect(getByRole('dialog', { name: 'Neden reddediyorsunuz?' })).toBeDefined()
    expect(inDialog('dialog', 'Reddet').disabled).toBe(true)

    await fill(byLabel<HTMLTextAreaElement>('Gerekçe'), '  Aynı saatte dersim var.  ')
    await pressIn('dialog', 'Reddet')

    expect(sent('PUT', '/api/respond-task')[0].body).toEqual({ taskId: 'task-gem', action: 'reject', rejectionReason: 'Aynı saatte dersim var.' })
    expect(notified).toHaveBeenCalledWith('Görev reddedildi.')
  })

  it('gives inbox update links a 44 px touch target', async () => {
    mockApi({ 'GET /api/dashboard': dashboardAssistant })
    await renderScreen(<DashboardScreen />, { role: 'user', path: '/dashboard' })
    const list = getByRole('list', { name: 'Son güncellemeler' })
    expect([...list.classList]).toContain('any-pointer-coarse:[&_a>span]:min-h-11')
  })

  it('shows finished updates as coloured status text, newest first', async () => {
    mockApi({ 'GET /api/dashboard': dashboardAssistant })
    await renderScreen(<DashboardScreen />, { role: 'user', path: '/dashboard' })

    const list = getByRole('list', { name: 'Son güncellemeler' })
    const rows = queryAllByRole('listitem', { within: list })
    expect(rows.map((row) => row.querySelector('[data-slot="title"]')?.textContent)).toEqual([
      'Laboratuvar dersi saat çizelgesi düzenleme',
      'GMI 105 Teknik Resim sınavı gözetmenliği',
    ])
    expect(rows[0].querySelector('[data-status]')?.textContent).toBe('Onaylandı')
    // A job a manager gave and this person accepted reads in their own words.
    expect(rows[1].querySelector('[data-status]')?.textContent).toBe('Kabul ettiniz')
    expect(rows[0].textContent).toContain('2 puan')
    expect(rows[0].querySelector('a')?.getAttribute('href')).toBe('/dashboard?acik=task:task-lab')
  })

  it('an Ar.Gör asks only for their own inbox', async () => {
    mockApi({ 'GET /api/dashboard': dashboardAssistant })
    await renderScreen(<DashboardScreen />, { role: 'user' })

    expect(calls.map((call) => `${call.method} ${call.path}`)).toEqual(['GET /api/dashboard'])
    expect(pageText()).not.toContain('Sıradaki görevliler')
  })
})

describe('inbox for a manager', () => {
  it('shows the nearest exam that misses a supervisor and opens the calendar on its day', async () => {
    mockApi({ 'GET /api/dashboard': dashboardManager })
    await renderScreen(<DashboardScreen />, { role: 'admin', path: '/dashboard' })

    const card = getByRole('region', { name: 'Gözetmeni eksik sınav' })
    expect(card.textContent).toContain('GMI 211 Termodinamik I sınavında 1 gözetmen eksik')
    expect(card.textContent).toContain('Sınav, 3 / 4 gözetmen')
    expect(card.textContent).toContain('8 Aralık Salı')
    expect(card.textContent).toContain('09:30 ile 11:30 arası, Tuzla Kampüsü A-101')
    expect(findLink('GMI 211 Termodinamik I sınavında 1 gözetmen eksik')?.getAttribute('href')).toBe('/dashboard?acik=exam:exam-211')
    expect(findLink('1 sınavda daha gözetmen eksik')?.getAttribute('href')).toBe('/calendar?domain=exams')

    await press('Gözetmen ekle')
    expect(nav.push).toHaveBeenCalledWith('/calendar?domain=exams&view=agenda&date=2026-12-08')
  })

  it.each([0, 6])('announces the oldest report’s written approval points (%i) from the card', async (points) => {
    mockApi({
      'GET /api/dashboard': { ...dashboardApproval, focus: { ...dashboardApproval.focus, points: 4 } },
      'PUT /api/approve-task': { message: 'Görev onaylandı', count: 1, task: { id: 'task-yeterlik', points } },
    })
    await renderScreen(<DashboardScreen />, { role: 'admin', path: '/dashboard' })

    const card = getByRole('region', { name: 'Onay bekleyen kayıt' })
    expect(card.textContent).toContain('Doktora yeterlik sınavı tutanağı')
    expect(card.textContent).toContain('Elif Şahin, Tutanak, 4 puan')
    expect(findLink('4 kayıt daha onay bekliyor')?.getAttribute('href')).toBe('/management/approvals')

    await press('Onayla')

    expect(sent('PUT', '/api/approve-task')[0].body).toEqual({ taskId: 'task-yeterlik', action: 'approve' })
    expect(notified).toHaveBeenCalledWith(`Onaylandı, ${points} puan eklendi.`)
  })

  it('asks before rejecting a report', async () => {
    mockApi({ 'GET /api/dashboard': dashboardApproval, 'PUT /api/approve-task': { message: 'Görev reddedildi' } })
    await renderScreen(<DashboardScreen />, { role: 'admin' })

    await press('Reddet')
    expect(sent('PUT', '/api/approve-task')).toHaveLength(0)
    // A reject says why (K25): the button waits for the reason.
    expect(inDialog('dialog', 'Reddet').disabled).toBe(true)
    await fill(byLabel<HTMLTextAreaElement>('Gerekçe'), 'Barem dışı iş')
    await pressIn('dialog', 'Reddet')

    expect(sent('PUT', '/api/approve-task')[0].body).toEqual({ taskId: 'task-yeterlik', action: 'reject', rejectionReason: 'Barem dışı iş' })
    expect(notified).toHaveBeenCalledWith('Kayıt reddedildi.')
  })

  it('sends a report the reviewer must score to Onaylar instead of approving it', async () => {
    mockApi({ 'GET /api/dashboard': { ...dashboardApproval, focus: { ...dashboardApproval.focus, points: 0, category: null, reviewerSetsPoints: true } } })
    await renderScreen(<DashboardScreen />, { role: 'admin' })

    expect(findButton('Onayla')).toBeUndefined()
    await press('Puan ver')
    expect(nav.push).toHaveBeenCalledWith('/management/approvals')
  })

  it('manager strip lists ranks ascending without trophy wording', async () => {
    mockApi({ 'GET /api/dashboard': dashboardManager })
    await renderScreen(<DashboardScreen />, { role: 'admin' })

    const strip = getByRole('list', { name: 'Sıradaki görevliler' })
    const rows = queryAllByRole('listitem', { within: strip }).filter((row) => row.querySelector('[data-slot="rank"]'))
    expect(rows.map((row) => [row.querySelector('[data-slot="rank"]')?.textContent, row.querySelector('[data-slot="name"]')?.textContent, row.querySelector('[data-slot="points"]')?.textContent])).toEqual([
      ['1', 'Emre Aydın', '8 puan'], ['2', 'Mehmet Kaplan', '10 puan'], ['3', 'Can Öztürk', '10 puan'], ['4', 'Burak Demir', '10 puan'], ['5', 'Selin Korkmaz', '10 puan'],
    ])
    // The strip fills the inbox column, so it ends where the focus card and the update rows end (one right edge).
    expect(rows.map((row) => row.getAttribute('data-width'))).toEqual(['fill', 'fill', 'fill', 'fill', 'fill'])
    expect(pageText()).not.toMatch(BANNED_RANKING_WORDS)
    expect(pageText()).not.toMatch(/sıralama/i)
  })

  it("names the person on a manager's update rows", async () => {
    mockApi({ 'GET /api/dashboard': dashboardManager })
    await renderScreen(<DashboardScreen />, { role: 'admin' })

    const rows = queryAllByRole('listitem', { within: getByRole('list', { name: 'Son güncellemeler' }) })
    expect(rows[0].querySelector('[data-status]')?.textContent).toBe('Reddedildi')
    expect(rows[0].textContent).toContain('Elif Şahin')
    // A refused job adds no points, so the row shows none.
    expect(rows[0].querySelector('[data-slot="value"]')).toBeNull()
  })

  it('draws the card button as secondary while a Peek owns the primary button', async () => {
    mockApi({ 'GET /api/dashboard': dashboardManager })
    await renderScreen(<DashboardScreen />, { role: 'admin', path: '/dashboard', search: 'acik=exam:exam-211' })

    expect(emphasis('Gözetmen ekle')).toBe('secondary')
  })

  it('dekan keeps the chosen department on every link', async () => {
    mockApi({ 'GET /api/dashboard': dashboardApproval })
    await renderScreen(<DashboardScreen />, { role: 'dekan', department: 'DUIM', path: '/dashboard', search: 'department=DUIM' })

    expect(sent('GET', '/api/dashboard')[0].query.get('department')).toBe('DUIM')
    expect(findLink('4 kayıt daha onay bekliyor')?.getAttribute('href')).toBe('/management/approvals?department=DUIM')
    expect(findLink('Doktora yeterlik sınavı tutanağı')?.getAttribute('href')).toBe('/dashboard?department=DUIM&acik=task:task-yeterlik')
  })
})

describe('inbox states', () => {
  it('draws the page title and a status region while loading', async () => {
    mockApi({ 'GET /api/dashboard': never })
    await renderScreen(<DashboardScreen />)

    expect(headings()).toContain('Gelen kutusu')
    expect(status().length).toBeGreaterThan(0)
  })

  it('shows an error with a retry button that asks again', async () => {
    let attempt = 0
    mockApi({ 'GET /api/dashboard': () => (++attempt === 1 ? json({ error: 'SERVER' }, 500) : dashboardAssistant) })
    await renderScreen(<DashboardScreen />)

    expect(alerts().join(' ')).toContain('Gelen kutusu alınamadı')
    await press('Yeniden dene')
    expect(sent('GET', '/api/dashboard')).toHaveLength(2)
    expect(focusCard()).toBeDefined()
  })

  it('says so when nothing has finished yet', async () => {
    mockApi({ 'GET /api/dashboard': { ...dashboardAssistant, recent: [] } })
    await renderScreen(<DashboardScreen />)

    expect(pageText()).toContain('Henüz sonuçlanan görev yok.')
  })
})
