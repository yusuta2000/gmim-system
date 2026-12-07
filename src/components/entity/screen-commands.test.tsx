import { act } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { PortalToolbar } from '@/components/app-shell/portal-toolbar'
import { OpenRecordHost } from '@/components/entity/open-record-host'
import { RecordNavigationSession } from '@/components/entity/record-navigation-context'
import { AccountScreen } from '@/features/account/account-screen'
import { ApprovalsScreen } from '@/features/approvals/components/approvals-screen'
import { CalendarScreen } from '@/features/calendar/components/calendar-screen'
import { DashboardScreen } from '@/features/dashboard/components/dashboard-screen'
import { PeopleScreen } from '@/features/people/components/people-screen'
import { PersonnelRecordPage } from '@/features/people/components/personnel-record-page'
import { TaskRecord } from '@/features/tasks/components/task-record-page'
import { TaskRejectPage } from '@/features/tasks/components/task-reject-page'
import { dashboardApproval, dashboardAssistant, dashboardManager, EXAM_GMI_211, GEM_TASK, person } from '@/test/fixtures'
import { click, findButton, findLink, flush, mockApi, nav, renderScreen, useScreenHistory } from '@/test/screen'

// ADR-0029 madde 5 (E3.5 bilet 07): a command that leaves for another screen goes through the navigation session. The
// target names the way back ("‹ kaynağın adı"), the way back and browser Back return to the source as it was, and focus
// comes back to the command that left.

function pointer(fine: boolean) {
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: fine, media: query, addEventListener: () => {}, removeEventListener: () => {} }))
}
afterEach(() => vi.unstubAllGlobals())

const people = [person('u-emre', 'Emre Aydın', 'user'), person('u-ayse', 'Ayşe Yıldırım', 'user')]
const summary = (id: string) => {
  const p = people.find((row) => row.id === id)!
  return { id, name: p.name, role: p.role, isActive: true, totalPoints: 10, rank: 1, total: 2, breakdown: [], department: 'GMIM', permanentDuties: [], upcomingSupervisions: [], contact: { email: null, phone: null } }
}
const noTasks = { items: [], page: 1, pageSize: 50, total: 0, totalPages: 1, kip: 'kisi', donemAcik: true, aralik: { from: null, to: null }, onayliSayi: 0 }
const calendarRoutes = {
  'GET /api/weekly-schedule': [], 'GET /api/people': people, 'GET /api/categories': [], 'GET /api/exams': [EXAM_GMI_211],
  'GET /api/exam-supervisors': [], 'GET /api/calendar/tasks': [], 'GET /api/tasks': noTasks,
  ...Object.fromEntries(people.map((p) => [`GET /api/people/${p.id}/summary`, summary(p.id)])),
}
const departmentCalendarRoutes = {
  ...calendarRoutes,
  'GET /api/points': { department: 'GMIM', canViewDetails: true, rankedCount: 0, people: [] },
}
const approvalRoutes = { 'GET /api/approve-task': [], 'GET /api/pending-duty': [] }
const examRecordRoutes = { 'GET /api/exams/exam-211': EXAM_GMI_211 }

// The portal's router, small: the screens these commands leave from and arrive at.
function Portal() {
  useScreenHistory()
  const path = nav.pathname
  const personId = /^\/people\/([^/]+)$/.exec(path)?.[1]
  const taskId = /^\/tasks\/([^/]+)$/.exec(path)?.[1]
  const rejectId = /^\/tasks\/([^/]+)\/reddet$/.exec(path)?.[1]
  const screen = path === '/calendar' ? <CalendarScreen />
    : path === '/management/approvals' ? <ApprovalsScreen />
      : path === '/dashboard' ? <DashboardScreen />
        : path === '/account' ? <AccountScreen />
          : rejectId ? <TaskRejectPage id={rejectId} />
            : taskId ? <TaskRecord id={taskId} />
              : path.startsWith('/people') ? <PeopleScreen>{personId ? <PersonnelRecordPage id={personId} /> : null}</PeopleScreen>
                : null
  return <OpenRecordHost><main>{screen}</main></OpenRecordHost>
}

const menuItem = (label: string) => [...document.querySelectorAll<HTMLElement>('[role="menuitem"]')].find((item) => item.textContent === label)!
async function openMenu(trigger: HTMLElement) {
  // Radix opens on a key press in jsdom; the ui-sdk menu on a click.
  await act(async () => { trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })) })
  await flush()
  if (!document.querySelector('[role="menuitem"]')) await click(trigger)
}
const returnLink = (label: string) => vi.waitFor(() => {
  const link = findLink(label)
  if (!link) throw new Error(`no way back named "${label}"`)
  return link
})

describe('G36, G36b: "Takvimini gör" goes to the calendar and back to the person', () => {
  it('G36 from the record menu: the calendar says "‹ Emre Aydın", back is the same person in Personel, focus on the menu', async () => {
    pointer(true)
    mockApi(calendarRoutes)
    await renderScreen(<Portal />, { role: 'admin', path: '/people/u-emre' })
    const more = await vi.waitFor(() => document.querySelector<HTMLButtonElement>('[data-slot="queue-record"] button[aria-label="Kişi işlemleri"]')!)
    await openMenu(more)
    await click(menuItem('Takvimini gör'))
    await vi.waitFor(() => expect(nav.pathname).toBe('/calendar'))
    expect(new URLSearchParams(nav.search).get('person')).toBe('u-emre')

    const back = await returnLink('Emre Aydın')
    expect(back.getAttribute('href')).toBe('/people/u-emre')
    await click(back)
    await vi.waitFor(() => expect(nav.pathname).toBe('/people/u-emre'))
    await vi.waitFor(() => expect(document.activeElement?.getAttribute('aria-label')).toBe('Kişi işlemleri'))
  })

  it('G36b from the row menu: the calendar names the shown person, back is Personel as it was, focus on the row menu', async () => {
    pointer(true)
    mockApi(calendarRoutes)
    await renderScreen(<Portal />, { role: 'admin', path: '/people/u-emre' })
    const more = await vi.waitFor(() => findButton('Emre Aydın için işlemler')!)
    await openMenu(more)
    await click(menuItem('Takvimini gör'))
    await vi.waitFor(() => expect(nav.pathname).toBe('/calendar'))

    const back = await returnLink('Emre Aydın')
    await click(back)
    await vi.waitFor(() => expect(nav.pathname).toBe('/people/u-emre'))
    await vi.waitFor(() => expect(document.activeElement?.getAttribute('aria-label')).toBe('Emre Aydın için işlemler'))
  })

  it('G36b from another row: the calendar names that row\'s person, back is Personel with that person selected, focus on its row menu', async () => {
    pointer(true)
    mockApi(calendarRoutes)
    await renderScreen(<Portal />, { role: 'admin', path: '/people/u-emre' })
    await openMenu(await vi.waitFor(() => findButton('Ayşe Yıldırım için işlemler')!))
    await click(menuItem('Takvimini gör'))
    await vi.waitFor(() => expect(nav.pathname).toBe('/calendar'))
    expect(new URLSearchParams(nav.search).get('person')).toBe('u-ayse')

    const back = await returnLink('Ayşe Yıldırım')
    expect(back.getAttribute('href')).toBe('/people/u-ayse')
    await click(back)
    await vi.waitFor(() => expect(nav.pathname).toBe('/people/u-ayse'))
    await vi.waitFor(() => expect(document.activeElement?.getAttribute('aria-label')).toBe('Ayşe Yıldırım için işlemler'))
  })

  it('keeps the way back while the calendar changes its own view', async () => {
    pointer(true)
    mockApi(calendarRoutes)
    await renderScreen(<Portal />, { role: 'admin', path: '/people/u-emre' })
    await openMenu(await vi.waitFor(() => findButton('Emre Aydın için işlemler')!))
    await click(menuItem('Takvimini gör'))
    await returnLink('Emre Aydın')
    await openMenu(await vi.waitFor(() => findButton('Takvim işlemleri')!))
    await click(menuItem('Haftalık program'))
    await vi.waitFor(() => expect(new URLSearchParams(nav.search).get('domain')).toBe('schedule'))
    await returnLink('Emre Aydın')
  })
})

describe('Gelen kutusu commands', () => {
  it('G7 "Gözetmen ekle": the calendar says "‹ Gelen kutusu", back returns focus to the button', async () => {
    pointer(true)
    mockApi({ ...departmentCalendarRoutes, 'GET /api/dashboard': dashboardManager })
    await renderScreen(<Portal />, { role: 'admin', path: '/dashboard' })
    await click(await vi.waitFor(() => findButton('Gözetmen ekle')!))
    await vi.waitFor(() => expect(nav.pathname).toBe('/calendar'))
    expect(nav.search).toBe('domain=exams&view=agenda&date=2026-12-08')

    const back = await returnLink('Gelen kutusu')
    expect(back.getAttribute('href')).toBe('/dashboard')
    await click(back)
    await vi.waitFor(() => expect(nav.pathname).toBe('/dashboard'))
    await vi.waitFor(() => expect(document.activeElement).toBe(findButton('Gözetmen ekle')))
  })

  it('G6: the exam card opens the exam in the Gelen kutusu, closing returns focus to the card', async () => {
    pointer(true)
    mockApi({ ...calendarRoutes, ...examRecordRoutes, 'GET /api/dashboard': dashboardManager })
    await renderScreen(<Portal />, { role: 'admin', path: '/dashboard' })
    const title = await vi.waitFor(() => findLink(/GMI 211 Termodinamik I sınavında 1 gözetmen eksik/)!)
    await click(title)
    await vi.waitFor(() => expect(nav.search).toBe('acik=exam:exam-211'))
    expect(nav.pathname).toBe('/dashboard')
    const close = await vi.waitFor(() => findButton('Paneli kapat (Esc)')!)
    await click(close)
    await vi.waitFor(() => expect(nav.search).toBe(''))
    await vi.waitFor(() => expect(document.activeElement).toBe(findLink(/GMI 211 Termodinamik I sınavında 1 gözetmen eksik/)))
  })

  it('G12 manager: "N sınavda daha gözetmen eksik" goes to the calendar with "‹ Gelen kutusu" and focus comes back to it', async () => {
    pointer(true)
    mockApi({ ...departmentCalendarRoutes, 'GET /api/dashboard': dashboardManager })
    await renderScreen(<Portal />, { role: 'admin', path: '/dashboard' })
    await click(await vi.waitFor(() => findLink('1 sınavda daha gözetmen eksik')!))
    await vi.waitFor(() => expect(nav.pathname).toBe('/calendar'))
    await click(await returnLink('Gelen kutusu'))
    await vi.waitFor(() => expect(nav.pathname).toBe('/dashboard'))
    await vi.waitFor(() => expect(document.activeElement).toBe(findLink('1 sınavda daha gözetmen eksik')))
  })

  it('G12 Ar.Gör: "1 iş daha yanıt bekliyor" leaves through the session', async () => {
    pointer(true)
    mockApi({ 'GET /api/dashboard': dashboardAssistant })
    await renderScreen(<Portal />, { role: 'user', path: '/dashboard' })
    const more = await vi.waitFor(() => findLink('1 iş daha yanıt bekliyor')!)
    expect(more.getAttribute('data-record-focus')).toBeTruthy()
  })

  it('G8: the waiting report opens in the Gelen kutusu and closing returns focus to it', async () => {
    pointer(true)
    const report = { id: 'task-yeterlik', description: 'Doktora yeterlik sınavı tutanağı', status: 'pending', points: 2, date: '2026-11-25T00:00:00.000Z', source: 'manual', rejectionReason: null, assignedBy: null, exam: null, assistant: { id: 'u-elif', name: 'Elif Şahin' }, category: { id: 'c', name: 'Tutanak' }, department: 'GMIM', consequence: { kind: 'approve', points: 2, totalAfter: 12 } }
    mockApi({ 'GET /api/dashboard': dashboardApproval, 'GET /api/tasks/task-yeterlik': report })
    await renderScreen(<Portal />, { role: 'admin', path: '/dashboard' })
    await click(await vi.waitFor(() => findLink('Doktora yeterlik sınavı tutanağı')!))
    await vi.waitFor(() => expect(nav.search).toBe('acik=task:task-yeterlik'))
    expect(nav.pathname).toBe('/dashboard')
    await click(await vi.waitFor(() => findButton('Paneli kapat (Esc)')!))
    await vi.waitFor(() => expect(nav.search).toBe(''))
    await vi.waitFor(() => expect(document.activeElement).toBe(findLink('Doktora yeterlik sınavı tutanağı')))
  })

  it('G9 "Puan ver": Onaylar says "‹ Gelen kutusu", back returns focus to the button', async () => {
    pointer(true)
    const unscored = { ...dashboardApproval, focus: { ...(dashboardApproval.focus as object), reviewerSetsPoints: true } } as typeof dashboardApproval
    mockApi({ ...approvalRoutes, 'GET /api/tasks': noTasks, 'GET /api/dashboard': unscored })
    await renderScreen(<Portal />, { role: 'admin', path: '/dashboard' })
    await click(await vi.waitFor(() => findButton('Puan ver')!))
    await vi.waitFor(() => expect(nav.pathname).toBe('/management/approvals'))
    const back = await returnLink('Gelen kutusu')
    await click(back)
    await vi.waitFor(() => expect(nav.pathname).toBe('/dashboard'))
    await vi.waitFor(() => expect(document.activeElement).toBe(findButton('Puan ver')))
  })

  it('G11: the Ar.Gör\'s waiting job opens in the Gelen kutusu, not on Görevler', async () => {
    pointer(true)
    mockApi({ 'GET /api/dashboard': dashboardAssistant })
    await renderScreen(<Portal />, { role: 'user', path: '/dashboard' })
    const title = await vi.waitFor(() => findLink(GEM_TASK.description)!)
    expect(title.getAttribute('href')).toBe('/dashboard?acik=task:task-gem')
  })
})

describe('G22: Reddet on the phone and back', () => {
  const task = {
    id: 't1', description: 'Staj defteri kontrolü', status: 'assigned', points: 2, date: '2026-12-10T00:00:00.000Z', hoursWorked: null,
    source: 'temsilci_assigned', notes: null, rejectionReason: null, category: null, department: 'GMIM', consequence: null,
    assignedBy: { id: 'admin-1', name: 'Zeynep Arslan' }, assistant: { id: 'user-1', name: 'Can Öztürk' }, exam: null,
  }
  it('the reject page goes back to the task by history, and focus comes back to Reddet', async () => {
    pointer(false)
    mockApi({ 'GET /api/tasks/t1': task })
    await renderScreen(<Portal />, { role: 'user', path: '/tasks/t1' })
    await click(await vi.waitFor(() => findButton('Reddet')!))
    await vi.waitFor(() => expect(nav.pathname).toBe('/tasks/t1/reddet'))
    const back = await vi.waitFor(() => document.querySelector<HTMLAnchorElement>('[data-part="record-page"] a[href="/tasks/t1"]')!)
    await click(back)
    await vi.waitFor(() => expect(nav.pathname).toBe('/tasks/t1'))
    expect(nav.back).toHaveBeenCalled()
    await vi.waitFor(() => expect(document.activeElement).toBe(findButton('Reddet')))
  })

  // Reddet is a command (madde 5): the reject page names the place it left, here the task open in the Gelen kutusu,
  // and goes back there, not to the task's own page under Görevler.
  it('from the task open in the Gelen kutusu, the reject page names that task and goes back to the Gelen kutusu', async () => {
    pointer(false)
    const waiting = { ...task, id: 'task-gem', description: GEM_TASK.description }
    mockApi({ 'GET /api/dashboard': dashboardAssistant, 'GET /api/tasks/task-gem': waiting })
    await renderScreen(<Portal />, { role: 'user', path: '/dashboard' })
    await click(await vi.waitFor(() => findLink(GEM_TASK.description)!))
    await vi.waitFor(() => expect(nav.search).toBe('acik=task:task-gem'))
    await click(await vi.waitFor(() => { const reject = findButton('Reddet'); if (!reject) throw new Error('no Reddet'); return reject }))
    await vi.waitFor(() => expect(nav.pathname).toBe('/tasks/task-gem/reddet'))
    const back = await returnLink(GEM_TASK.description)
    expect(back.getAttribute('href')).toBe('/dashboard?acik=task:task-gem')
    await click(back)
    await vi.waitFor(() => expect(nav.pathname).toBe('/dashboard'))
    expect(nav.search).toBe('acik=task:task-gem')
  })
})

describe('G2: Hesap names where it was opened from', () => {
  // As the portal layout: one navigation session around the shell's toolbar and the screens.
  function WithToolbar() {
    return <RecordNavigationSession><PortalToolbar /><Portal /></RecordNavigationSession>
  }
  it('shows the way back on a desktop too; it returns to the screen and focus to the account menu', async () => {
    pointer(true)
    mockApi({ ...departmentCalendarRoutes, 'GET /api/notifications': { notifications: [], unreadCount: 0 } })
    await renderScreen(<WithToolbar />, { role: 'baskan', path: '/calendar' })
    const trigger = await vi.waitFor(() => document.querySelector<HTMLButtonElement>('button[aria-label^="Hesap menüsü"]')!)
    await openMenu(trigger)
    await click(menuItem('Hesap'))
    await vi.waitFor(() => expect(nav.pathname).toBe('/account'))
    const back = await returnLink('Takvim')
    expect(back.className).not.toContain('lg:hidden')
    await click(back)
    await vi.waitFor(() => expect(nav.pathname).toBe('/calendar'))
    await vi.waitFor(() => expect(document.activeElement?.getAttribute('aria-label')).toMatch(/^Hesap menüsü/))
  })
})
