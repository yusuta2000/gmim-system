import Link from 'next/link'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { RecordNavigationSession, useRecordLink } from '@/components/entity/record-navigation-context'
import { AnnouncementRecord } from '@/features/announcements/components/announcement-record-page'
import { AnnouncementsScreen } from '@/features/announcements/components/announcements-screen'
import { ExamRecordPage } from '@/features/calendar/components/exam-record'
import { TaskRecord } from '@/features/tasks/components/task-record-page'
import { TasksScreen } from '@/features/tasks/components/tasks-screen'
import { EXAM_GMI_211, GEM_TASK, MINUTES_TASK, taskPage } from '@/test/fixtures'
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

    // The task is the whole page (ADR-0029 madde 2): "‹ Görevler" goes back.
    await click(getByRole('link', { name: 'Görevler', within: document.querySelector<HTMLElement>('[data-part="record-page"]')! }))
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

    // The announcement is the whole page at both widths (ADR-0029 madde 2): "‹ Duyurular" goes back.
    await click(findLink('Duyurular')!)
    await vi.waitFor(() => expect(nav.pathname).toBe('/announcements'))
    await flush()
    await flush()
    expect(document.activeElement).toBe(findLink(/^Bölüm kurulu toplantısı/))
  })

  // ADR-0029 madde 2: Duyurular is a list screen; on a desktop too the list is not drawn beside the open announcement.
  it('masaüstü: the announcement is the whole page, the list not drawn beside it', async () => {
    pointer(true)
    mockApi(announcementRoutes)
    await renderScreen(<AnnouncementRoutes />, { role: 'admin', path: '/announcements' })
    await click(findLink(/^Bölüm kurulu toplantısı/)!)
    await flush()
    await flush()
    expect(nav.pathname).toBe('/announcements/ann-2')
    expect(document.querySelector('[data-part="record-panel"]')).toBeNull()
    expect(findLink(/^Final haftası gözetmen müsaitliği/)).toBeUndefined()
  })
})

// Silme sonrası (ADR-0029 madde 4): back to the screen the record was opened from; with none, to the record's own screen.
// The walk does not delete (it only reads), so these close G23, G31 and G38.
function Inbox({ href }: { href: string }) {
  const link = useRecordLink()(href, 'inbox:record')
  return <><h1>Gelen kutusu</h1><Link {...link}>Kaydı aç</Link></>
}

function Routes({ href }: { href: string }) {
  useScreenHistory()
  const [, screen, id, examId] = nav.pathname.split('/')
  const page = nav.pathname === '/dashboard' ? <Inbox href={href} />
    : screen === 'tasks' && id ? <TaskRecord id={id} />
    : screen === 'calendar' && examId ? <ExamRecordPage id={examId} />
    : screen === 'announcements' && id ? <AnnouncementRecord id={id} />
    : <h1>{nav.pathname}</h1>
  return <RecordNavigationSession><main>{page}</main></RecordNavigationSession>
}

const deletions = [
  {
    gecis: 'G23', noun: 'görev', href: '/tasks/task-gem', own: '/tasks', menu: 'Görev işlemleri', item: 'Görevi sil', confirm: 'Görevi sil',
    routes: { 'DELETE /api/delete-task': { message: 'Görev silindi' }, ...taskRoutes },
  },
  {
    gecis: 'G31', noun: 'sınav', href: '/calendar/exams/exam-211', own: '/calendar', menu: 'Sınav işlemleri', item: 'Sınavı sil', confirm: 'Sınavı sil',
    routes: {
      'GET /api/exams/exam-211': EXAM_GMI_211, 'GET /api/exams': [EXAM_GMI_211], 'GET /api/weekly-schedule': [], 'GET /api/people': [],
      'GET /api/categories': [], 'GET /api/exam-supervisors': [], 'GET /api/calendar/tasks': [], 'DELETE /api/exams': { message: 'Sınav silindi' },
    },
  },
  {
    gecis: 'G38', noun: 'duyuru', href: '/announcements/ann-2', own: '/announcements', menu: 'Duyuru işlemleri', item: 'Duyuruyu sil', confirm: 'Sil',
    routes: { ...announcementRoutes, 'DELETE /api/announcements': { ok: true } },
  },
]

async function remove(deletion: (typeof deletions)[number]) {
  await press(deletion.menu)
  await click(getByRole('menuitem', { name: deletion.item }))
  await flush()
  await click(getByRole('button', { name: deletion.confirm, within: getByRole('alertdialog') }))
  await flush()
  await flush()
}

describe.each(deletions)('$gecis: $noun silinince dönüş', (deletion) => {
  it.each([['telefon', false], ['masaüstü', true]] as const)('%s: returns to the screen it was opened from', async (_, wide) => {
    pointer(wide)
    mockApi(deletion.routes)
    await renderScreen(<Routes href={deletion.href} />, { role: 'admin', path: '/dashboard' })
    await click(findLink('Kaydı aç')!)
    await flush()
    await flush()
    expect(nav.pathname).toBe(deletion.href)

    await remove(deletion)
    await vi.waitFor(() => expect(nav.pathname).toBe('/dashboard'))
    await flush()
    await flush()
    expect(document.activeElement).toBe(findLink('Kaydı aç'))
  })

  it('opened at its own address, returns to its own screen', async () => {
    pointer(false)
    mockApi(deletion.routes)
    await renderScreen(<Routes href={deletion.href} />, { role: 'admin', path: deletion.href })

    await remove(deletion)
    await vi.waitFor(() => expect(nav.pathname).toBe(deletion.own))
    await flush()
    await flush()
    expect(document.activeElement).toBe(getByRole('heading', { name: deletion.own }))
  })
})
