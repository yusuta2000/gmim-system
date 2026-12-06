import { afterEach, describe, expect, it, vi } from 'vitest'
import { RecordNavigationSession } from '@/components/entity/record-navigation-context'
import { AnnouncementRecord } from '@/features/announcements/components/announcement-record-page'
import { AnnouncementsScreen } from '@/features/announcements/components/announcements-screen'
import { TaskRecord } from '@/features/tasks/components/task-record-page'
import { TasksScreen } from '@/features/tasks/components/tasks-screen'
import { GEM_TASK, MINUTES_TASK, taskPage } from '@/test/fixtures'
import { byLabel, click, fill, findLink, flush, getByRole, mockApi, nav, press, renderScreen, useScreenHistory } from '@/test/screen'

// ADR-0029, spec "Durum ve odak": back on the source screen, what the person left is where they left it. Bilet 08:
// G18 Görevler araması, G37 Duyurular odağı, G23/G31/G38 silme sonrası dönüş.

function pointer(wide: boolean) {
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: wide, media: query, addEventListener: () => {}, removeEventListener: () => {} }))
}
afterEach(() => vi.unstubAllGlobals())

const taskRecord = { ...GEM_TASK, assignedBy: null, exam: null }
const taskRoutes = {
  'GET /api/tasks': () => taskPage([GEM_TASK, MINUTES_TASK]), 'GET /api/tasks/task-gem': taskRecord,
  'GET /api/categories': [], 'GET /api/people': [], 'GET /api/points': { department: 'GMIM', canViewDetails: true, rankedCount: 0, people: [] },
}

function TaskRoutes() {
  useScreenHistory()
  const id = nav.pathname.split('/')[2]
  return <RecordNavigationSession><main>{id ? <TaskRecord id={id} /> : <TasksScreen />}</main></RecordNavigationSession>
}

describe('G18: Görevler araması dönüşte yerinde', () => {
  it('keeps the chosen status and the search the person typed but did not send, after the record is closed', async () => {
    pointer(true)
    mockApi(taskRoutes)
    await renderScreen(<TaskRoutes />, { role: 'admin', path: '/tasks', search: 'status=assigned' })
    await fill(byLabel('Görevlerde ara'), 'gemi')
    await click(findLink(/^GEM 312E Gemi Makineleri II/)!)
    await flush()
    await flush()
    expect(nav.pathname).toBe('/tasks/task-gem')
    expect(nav.search).toBe('status=assigned')

    await press('Paneli kapat (Esc)')
    await vi.waitFor(() => expect(nav.pathname).toBe('/tasks'))
    await flush()
    expect(nav.search).toBe('status=assigned')
    expect(getByRole('button', { name: 'Yanıt bekliyor' }).getAttribute('aria-pressed')).toBe('true')
    expect(byLabel('Görevlerde ara').value).toBe('gemi')
  })
})

const announcements = [
  { id: 'ann-1', title: 'Final haftası gözetmen müsaitliği', content: 'Müsait saatlerinizi yazın.', createdAt: '2026-11-30T09:00:00.000Z', updatedAt: '2026-11-30T09:00:00.000Z', author: { id: 'admin-1', name: 'Zeynep Arslan', role: 'admin' }, comments: [] },
  { id: 'ann-2', title: 'Bölüm kurulu toplantısı', content: 'Perşembe günü.', createdAt: '2026-11-28T09:00:00.000Z', updatedAt: '2026-11-28T09:00:00.000Z', author: { id: 'baskan-1', name: 'Bölüm Başkanı', role: 'baskan' }, comments: [] },
]
const announcementRoutes = { 'GET /api/announcements': announcements, 'GET /api/notifications': { notifications: [], unreadCount: 0 } }

function AnnouncementRoutes() {
  useScreenHistory()
  const id = nav.pathname.split('/')[2]
  return <RecordNavigationSession><main>{id ? <AnnouncementRecord id={id} /> : <AnnouncementsScreen />}</main></RecordNavigationSession>
}

describe('G37: Duyurular dönüşte odak satırda', () => {
  it.each([['telefon', false], ['masaüstü', true]] as const)('%s: the way back puts focus on the row that opened the announcement', async (_, wide) => {
    pointer(wide)
    mockApi(announcementRoutes)
    await renderScreen(<AnnouncementRoutes />, { role: 'admin', path: '/announcements' })
    await click(findLink(/^Bölüm kurulu toplantısı/)!)
    await flush()
    await flush()
    expect(nav.pathname).toBe('/announcements/ann-2')

    if (wide) await press('Paneli kapat (Esc)')
    else await click(findLink('Duyurular')!)
    await vi.waitFor(() => expect(nav.pathname).toBe('/announcements'))
    await flush()
    await flush()
    expect(document.activeElement).toBe(findLink(/^Bölüm kurulu toplantısı/))
  })

  it('masaüstü: another announcement chosen beside the open one replaces it, and closing still returns to the list', async () => {
    pointer(true)
    mockApi(announcementRoutes)
    await renderScreen(<AnnouncementRoutes />, { role: 'admin', path: '/announcements' })
    await click(findLink(/^Bölüm kurulu toplantısı/)!)
    await flush()
    await flush()
    await click(findLink(/^Final haftası gözetmen müsaitliği/)!)
    await flush()
    await flush()
    expect(nav.pathname).toBe('/announcements/ann-1')

    await press('Paneli kapat (Esc)')
    await vi.waitFor(() => expect(nav.pathname).toBe('/announcements'))
  })
})
