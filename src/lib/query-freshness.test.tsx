import { afterEach, describe, expect, it, vi } from 'vitest'
import { QueryClient, QueryClientProvider, type QueryKey } from '@tanstack/react-query'
import { announcementKeys } from '@/features/announcements/queries/announcement-keys'
import { approvalKeys } from '@/features/approvals/queries/approval-keys'
import { usePendingDuties, usePendingTasks } from '@/features/approvals/queries/approval-queries'
import { calendarKeys } from '@/features/calendar/queries/calendar-keys'
import { dashboardKeys } from '@/features/dashboard/queries/dashboard-keys'
import { categoryKeys } from '@/features/management/categories/category-keys'
import { peopleKeys } from '@/features/people/queries/people-keys'
import { pointsKeys } from '@/features/points/queries/point-keys'
import { taskKeys } from '@/features/tasks/queries/task-keys'
import { useAnnouncements } from '@/features/announcements/queries/use-announcements'
import { useCalendarExams } from '@/features/calendar/queries/use-calendar'
import { useDashboard } from '@/features/dashboard/queries/use-dashboard'
import { usePoints } from '@/features/points/queries/use-points'
import { useTaskReferenceData } from '@/features/tasks/queries/use-task-reference-data'
import { useTasks } from '@/features/tasks/queries/use-tasks'
import type { TaskFilters } from '@/features/tasks/types'
import { prefetchRoute } from '@/lib/route-prefetch'
import { render, flush, type Rendered } from '@/test/render'
import type { SessionUser } from '@/lib/auth/session-repository'

// Policy (reviewed): lists other people change under you stay fresh ~30 s; reference lists and announcements 5 min.
const SHORT = 30_000
const LONG = 5 * 60_000

const admin = { id: 'admin-1', name: 'X', role: 'admin', department: 'GMIM' } as SessionUser
let view: Rendered | undefined
afterEach(async () => { await view?.unmount(); view = undefined; vi.unstubAllGlobals() })

function stubFetch() { vi.stubGlobal('fetch', vi.fn(async () => new Response('[]', { status: 200 }))) }
const stale = (qc: QueryClient, key: QueryKey) => (qc.getQueryCache().find({ queryKey: key, exact: true })!.options as { staleTime?: number }).staleTime
const observed = (qc: QueryClient, key: QueryKey) => (qc.getQueryCache().find({ queryKey: key, exact: true })!.observers[0].options as { staleTime?: number }).staleTime
const taskHistory: TaskFilters = { page: 1, pageSize: 20, statuses: ['approved', 'rejected'] }

const policy: Array<[string, QueryKey, number]> = [
  ['approval tasks', approvalKeys.tasks('GMIM'), SHORT],
  ['approval duties', approvalKeys.duties('GMIM'), SHORT],
  ['task history', taskKeys.list('GMIM', taskHistory), SHORT],
  ['calendar exams', calendarKeys.exams('GMIM'), SHORT],
  ['dashboard', dashboardKeys.department('GMIM'), SHORT],
  ['categories', categoryKeys.all, LONG],
  ['people options', peopleKeys.options('GMIM'), LONG],
  ['announcements', announcementKeys.list('GMIM'), LONG],
  ['points', pointsKeys.department('GMIM'), LONG],
]

function Probe() {
  usePendingTasks('GMIM'); usePendingDuties('GMIM')
  useTasks('GMIM', taskHistory); useCalendarExams('GMIM'); useDashboard('GMIM')
  useTaskReferenceData('GMIM', true); useAnnouncements('GMIM'); usePoints('GMIM')
  return null
}

describe('freshness policy', () => {
  it('screens read each list with its own freshness', async () => {
    stubFetch()
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    view = await render(<QueryClientProvider client={qc}><Probe /></QueryClientProvider>)
    await flush()
    for (const [name, key, ms] of policy) expect(observed(qc, key), name).toBe(ms)
  })

  it('prefetch uses the same freshness as the screen that reads the list', async () => {
    stubFetch()
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    for (const href of ['/dashboard', '/tasks', '/calendar', '/points', '/announcements', '/management/approvals']) await prefetchRoute(qc, href, admin, 'GMIM')
    for (const [name, key, ms] of policy) expect(stale(qc, key), name).toBe(ms)
  })
})
