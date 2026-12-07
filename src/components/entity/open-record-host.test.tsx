import { afterEach, describe, expect, it, vi } from 'vitest'
import Link from 'next/link'
import { EntityLink } from '@/components/entity/entity-link'
import { OpenRecordHost } from '@/components/entity/open-record-host'
import { useRecordLink } from '@/components/entity/record-navigation-context'
import { TaskRecord } from '@/features/tasks/components/task-record-page'
import { calls, click, findLink, flush, getByRole, mockApi, nav, pageText, press, queryAllByRole, renderScreen, useScreenHistory } from '@/test/screen'

function pointer(fine: boolean) {
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: fine, media: query, addEventListener: () => {}, removeEventListener: () => {} }))
}
afterEach(() => vi.unstubAllGlobals())

const list = <ol aria-label="Görevlendirme sırası"><li>Can Öztürk</li></ol>
// What GET /api/people/[id]/summary answers an Ar.Gör about a colleague (ADR-0002): name, total, rank.
const colleague = { id: 'p3', name: 'Can Öztürk', totalPoints: 10, rank: 3, total: 10 }

describe('OpenRecordHost', () => {
  it('replaces an old exam task address and preserves its opening screen and focus', async () => {
    pointer(false)
    const task = { id: 'actual-task', description: 'Sınav gözetmenliği', assistant: { id: 'user-1', name: 'Can Öztürk' }, status: 'approved', date: '2026-12-04', points: 4, source: 'auto_assigned' }
    mockApi({ 'GET /api/tasks/old-exam': task, 'GET /api/tasks/actual-task': task })
    function NotificationOpener() {
      const link = useRecordLink()('/tasks/old-exam', 'old-exam-notice')
      return <Link {...link}>Gözetmenlik bildirimi</Link>
    }
    function Portal() {
      useScreenHistory()
      const id = nav.pathname.startsWith('/tasks/') ? nav.pathname.split('/').at(-1) : undefined
      return <OpenRecordHost><main>{id ? <TaskRecord id={id} /> : <NotificationOpener />}</main></OpenRecordHost>
    }
    await renderScreen(<Portal />, { path: '/dashboard' })
    await click(getByRole('link', { name: 'Gözetmenlik bildirimi' }))
    await vi.waitFor(() => expect(nav.pathname).toBe('/tasks/actual-task'))
    expect(nav.replace).toHaveBeenCalledWith('/tasks/actual-task', { scroll: false })
    await click(getByRole('link', { name: 'Gelen kutusu' }))
    await vi.waitFor(() => expect(nav.pathname).toBe('/dashboard'))
    expect(document.activeElement).toBe(getByRole('link', { name: 'Gözetmenlik bildirimi' }))
  })
  // Takvim opens records as full page inside Takvim (ADR-0042, no Peek); returning restores the calendar and focus.
  it('closes to the filtered calendar and returns focus to the link that opened it', async () => {
    pointer(true)
    const task = {
      id: 't7', description: 'Staj defteri kontrolü', status: 'approved', points: 2, date: '2026-12-01T00:00:00.000Z',
      hoursWorked: null, source: 'external', notes: null, rejectionReason: null, category: null,
      assignedBy: null, assistant: { id: 'p3', name: 'Can Öztürk' }, exam: null,
    }
    mockApi({ 'GET /api/tasks/t7': task })
    function FilteredList() {
      useScreenHistory()
      return <OpenRecordHost><EntityLink kind="task" id="t7">Staj defteri kontrolü</EntityLink></OpenRecordHost>
    }
    await renderScreen(<FilteredList />, { path: '/calendar', search: 'view=week&date=2026-12-08' })
    const opener = getByRole('link', { name: 'Staj defteri kontrolü' })
    opener.focus()
    await click(opener)
    await flush()
    await flush()

    expect(queryAllByRole('complementary')).toEqual([])
    const page = document.querySelector<HTMLElement>('[data-part="record-page"]')!
    expect(page).not.toBeNull()
    expect(page.contains(document.activeElement)).toBe(true)
    await click(getByRole('link', { name: 'Takvim', within: page }))
    await vi.waitFor(() => expect(nav.search).toBe('view=week&date=2026-12-08'))
    expect(document.querySelector('[data-part="record-page"]')).toBeNull()
    expect(document.activeElement).toBe(getByRole('link', { name: 'Staj defteri kontrolü' }))
  })

  it('opens the record named in ?acik= and closes by removing it', async () => {
    pointer(true)
    mockApi({ 'GET /api/people/p3/summary': colleague })
    // Gelen kutusu's preview container (madde 9); the Sıra draws its record in its own pane (points-person-record.test).
    await renderScreen(<OpenRecordHost>{list}</OpenRecordHost>, { path: '/dashboard', search: 'acik=person:p3' })

    // The list stays; the record is a landmark beside it, named after the record.
    expect(getByRole('list', { name: 'Görevlendirme sırası' })).toBeTruthy()
    const panel = getByRole('complementary', { name: 'Kayıt: Can Öztürk' })
    expect(panel.textContent).toContain('Görev sırası 3 / 10')
    expect(queryAllByRole('region', { name: 'İletişim', within: panel })).toEqual([])

    await press('Paneli kapat (Esc)')
    expect(nav.replace).toHaveBeenCalledWith('/dashboard', { scroll: false })
  })

  it('keeps the other parameters when it closes', async () => {
    pointer(true)
    mockApi({ 'GET /api/exams/e1': { id: 'e1', courseCode: 'GEM 312E', courseName: 'Gemi Dinamiği', instructor: 'Hoca', date: '2026-12-11T00:00:00.000Z', day: 'Cuma', timeSlot: '09:30-11:30', classroom: 'D-101', requiredSupervisors: 2, notes: null, supervisors: [], declined: [], categoryId: null },
      // A manager's exam record carries the supervisor tools (D5b): people, baremler and the weekly programme.
      'GET /api/people': [], 'GET /api/categories': [], 'GET /api/weekly-schedule': [], 'GET /api/exams': [], 'GET /api/exam-supervisors': [] })
    await renderScreen(<OpenRecordHost>{list}</OpenRecordHost>, { role: 'dekan', path: '/calendar', search: 'department=DUIM&acik=exam:e1' })
    expect(queryAllByRole('complementary')).toEqual([])
    expect(getByRole('heading', { name: 'GEM 312E Gemi Dinamiği' })).toBeTruthy()
    await click(getByRole('link', { name: 'Takvim' }))
    expect(nav.replace).toHaveBeenCalledWith('/calendar?department=DUIM', { scroll: false })
  })

  it('on a phone shows the record as the page, with a back link to the list', async () => {
    pointer(false)
    mockApi({ 'GET /api/people/p3/summary': colleague })
    // Gelen kutusu's preview on a phone; the Sıra's own person is its selection (sira-person-record.test).
    await renderScreen(<OpenRecordHost>{list}</OpenRecordHost>, { path: '/dashboard', search: 'acik=person:p3' })
    expect(queryAllByRole('list', { name: 'Görevlendirme sırası' })).toEqual([])
    expect(getByRole('heading', { name: 'Can Öztürk' })).toBeTruthy()
    expect(document.querySelector('h1')?.textContent).toBe('Gelen kutusu')
    expect(findLink('Gelen kutusu')?.getAttribute('href')).toBe('/dashboard')
    // Canvas T 11: an Ar.Gör is told why there is nothing more.
    expect(pageText()).toContain('Başka bir kişinin puanını, sırasını ve eşit paya göre durumunu görürsünüz. Görevleri, barem dökümü ve iletişim bilgisi yalnız yöneticilere görünür.')
  })

  it("pins the Triage bar under the reader's own waiting task in the panel", async () => {
    pointer(true)
    const task = {
      id: 't1', description: 'GEM 312E final sınavı gözetmenliği', status: 'assigned', points: 5, date: '2026-12-11T00:00:00.000Z',
      hoursWorked: null, source: 'auto_assigned', notes: null, rejectionReason: null, category: null,
      assignedBy: { id: 'admin-1', name: 'Zeynep Arslan' }, assistant: { id: 'user-1', name: 'Can Öztürk' }, exam: null,
    }
    mockApi({ 'GET /api/tasks/t1': task })
    await renderScreen(<OpenRecordHost>{list}</OpenRecordHost>, { path: '/dashboard', search: 'acik=task:t1' })
    const panel = getByRole('complementary', { name: `Kayıt: ${task.description}` })
    // The bar is after the record (Tab reaches the decision last), outside its scrolling body.
    const bar = panel.querySelector('[data-part="action-bar"]')!
    expect([...bar.querySelectorAll('button')].map((b) => b.textContent)).toEqual(['Reddet', 'Kabul et'])
    expect(panel.querySelector('dl')!.compareDocumentPosition(bar) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('shows the same zero-point decision in the task preview', async () => {
    pointer(true)
    const task = {
      id: 't1', description: 'Bölüm kurulu toplantı tutanağı', status: 'pending', points: 0, date: '2026-12-11T00:00:00.000Z',
      source: 'external', category: { name: 'Tutanak' }, assistant: { id: 'user-1', name: 'Can Öztürk' },
      consequence: { kind: 'approve', points: 0, totalAfter: 10 },
    }
    mockApi({ 'GET /api/tasks/t1': task })
    await renderScreen(<OpenRecordHost>{list}</OpenRecordHost>, { role: 'admin', path: '/dashboard', search: 'acik=task:t1' })

    const panel = getByRole('complementary', { name: `Kayıt: ${task.description}` })
    const bar = panel.querySelector('[data-part="action-bar"]')!
    expect(bar.querySelector('p')?.textContent).toBe('Onaylanırsa 0 puan eklenir, Can Öztürk toplamda 10 puanda kalır.')
    expect([...bar.querySelectorAll('button')].map((b) => b.textContent)).toEqual(['Reddet', 'Onayla'])
  })

  it('keeps "Kendi ekranında aç" at touch height in the record', async () => {
    pointer(true)
    mockApi({ 'GET /api/tasks/t1': {
      id: 't1', description: 'Sınav gözetmenliği', status: 'approved', points: 5, date: '2026-12-11T00:00:00.000Z',
      source: 'auto_assigned', assistant: { id: 'user-1', name: 'Can Öztürk' },
    } })
    await renderScreen(<OpenRecordHost>{list}</OpenRecordHost>, { path: '/dashboard', search: 'acik=task:t1' })

    const link = await vi.waitFor(() => findLink('Kendi ekranında aç')!)
    expect([...link.classList]).toEqual(expect.arrayContaining(['min-h-11', 'lg:not-any-pointer-coarse:min-h-8']))
  })

  it('draws no Triage footer when the reader cannot answer the task', async () => {
    const task = {
      id: 't2', description: 'Laboratuvar dersi saat çizelgesi düzenleme', status: 'assigned', points: 2, date: '2026-11-25T00:00:00.000Z',
      hoursWorked: null, source: 'temsilci_assigned', notes: null, rejectionReason: null, category: null,
      assignedBy: { id: 'admin-1', name: 'Zeynep Arslan' }, assistant: { id: 'user-1', name: 'Can Öztürk' }, exam: null,
    }
    // A manager reading someone else's waiting task, on a desktop panel and on the phone page.
    for (const fine of [true, false]) {
      pointer(fine)
      mockApi({ 'GET /api/tasks/t2': task })
      await renderScreen(<OpenRecordHost>{list}</OpenRecordHost>, { role: 'admin', path: '/dashboard', search: 'acik=task:t2' })
      expect(document.querySelector('h2')?.textContent).toBe(task.description)
      expect(document.querySelector('[data-part="record-footer"]')).toBeNull()
    }
  })

  it('draws no Triage footer on an own task that is already answered', async () => {
    pointer(true)
    mockApi({ 'GET /api/tasks/t3': {
      id: 't3', description: 'Bölüm kurulu toplantı tutanağı', status: 'approved', points: 2, date: '2026-11-23T00:00:00.000Z',
      hoursWorked: null, source: 'temsilci_assigned', notes: null, rejectionReason: null, category: null,
      assignedBy: { id: 'admin-1', name: 'Zeynep Arslan' }, assistant: { id: 'user-1', name: 'Can Öztürk' }, exam: null,
    } })
    await renderScreen(<OpenRecordHost>{list}</OpenRecordHost>, { path: '/dashboard', search: 'acik=task:t3' })
    expect(document.querySelector('[data-status="approved"]')?.textContent).toBe('Kabul ettiniz')
    expect(document.querySelector('[data-part="record-footer"]')).toBeNull()
  })

  it('says the record is not there when the server answers 404', async () => {
    pointer(true)
    mockApi({ 'GET /api/exams/e9': () => new Response(JSON.stringify({ error: 'NOT_FOUND' }), { status: 404 }) })
    await renderScreen(<OpenRecordHost>{list}</OpenRecordHost>, { path: '/calendar', search: 'acik=exam:e9' })
    expect(pageText()).toContain('Sınav bulunamadı')
    expect(pageText()).toContain('Silinmiş olabilir ya da görme yetkiniz yok.')
    // The way out closes the Peek: the same page without ?acik=.
    expect(findLink('Kaydı kapat')?.getAttribute('href')).toBe('/calendar')
  })

  it('says the record could not be fetched when the request fails', async () => {
    pointer(true)
    mockApi({ 'GET /api/exams/e9': () => new Response(JSON.stringify({ error: 'X' }), { status: 500 }) })
    await renderScreen(<OpenRecordHost>{list}</OpenRecordHost>, { path: '/calendar', search: 'acik=exam:e9' })
    expect(pageText()).toContain('Kayıt alınamadı.')
  })

  it('lets a manager delete a task opened in the calendar record page and closes back to the calendar', async () => {
    pointer(true)
    const task = {
      id: 't7', description: 'Fizik 1 sınavı', status: 'approved', points: 3, date: '2026-12-05T00:00:00.000Z',
      hoursWorked: null, source: 'temsilci_assigned', notes: null, rejectionReason: null, category: null,
      assignedBy: { id: 'admin-1', name: 'Sinan COŞKUN' }, assistant: { id: 'p3', name: 'Y.Tarık MUTLU' }, exam: null,
    }
    mockApi({
      'GET /api/tasks/t7': task,
      'DELETE /api/delete-task': { message: 'Görev silindi' },
    })
    function CalendarView() {
      useScreenHistory()
      return <OpenRecordHost>{list}</OpenRecordHost>
    }
    await renderScreen(<CalendarView />, { role: 'admin', path: '/calendar', search: 'view=month&acik=task:t7' })

    const page = document.querySelector<HTMLElement>('[data-part="record-page"]')!
    expect(page).not.toBeNull()
    await click(getByRole('button', { name: 'Görev işlemleri', within: page }))
    await click(getByRole('menuitem', { name: 'Görevi sil' }))
    const dialog = getByRole('alertdialog')
    await click(getByRole('button', { name: 'Görevi sil', within: dialog }))

    await vi.waitFor(() => expect(nav.search).toBe('view=month'))
    const deleted = calls.find((call) => call.method === 'DELETE' && call.path === '/api/delete-task')
    expect(deleted?.query.get('id')).toBe('t7')
    expect(document.querySelector('[data-part="record-page"]')).toBeNull()
  })

  it('hides task delete menu from an Ar.Gör in the calendar record page', async () => {
    pointer(true)
    mockApi({
      'GET /api/tasks/t7': {
        id: 't7', description: 'Fizik 1 sınavı', status: 'approved', points: 3, date: '2026-12-05T00:00:00.000Z',
        hoursWorked: null, source: 'temsilci_assigned', notes: null, rejectionReason: null, category: null,
        assignedBy: { id: 'admin-1', name: 'Sinan COŞKUN' }, assistant: { id: 'user-1', name: 'Can Öztürk' }, exam: null,
      },
    })
    await renderScreen(<OpenRecordHost>{list}</OpenRecordHost>, { role: 'user', path: '/calendar', search: 'acik=task:t7' })

    const page = document.querySelector<HTMLElement>('[data-part="record-page"]')!
    expect(page).not.toBeNull()
    expect(queryAllByRole('button', { name: 'Görev işlemleri', within: page })).toEqual([])
  })

  it('draws only the page when ?acik= is absent or names no known kind', async () => {
    pointer(true)
    await renderScreen(<OpenRecordHost>{list}</OpenRecordHost>, { path: '/points', search: 'acik=announcement:a1' })
    expect(getByRole('list', { name: 'Görevlendirme sırası' })).toBeTruthy()
    expect(queryAllByRole('complementary')).toEqual([])
  })
})
