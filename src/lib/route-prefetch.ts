import type { QueryClient, QueryKey } from '@tanstack/react-query'
import { fetchPendingDuties, fetchPendingTasks } from '@/features/approvals/queries/approval-queries'
import { approvalKeys } from '@/features/approvals/queries/approval-keys'
import { announcementKeys } from '@/features/announcements/queries/announcement-keys'
import { fetchAnnouncements } from '@/features/announcements/queries/use-announcements'
import { calendarKeys } from '@/features/calendar/queries/calendar-keys'
import { fetchCalendarExams, fetchWeeklySchedule } from '@/features/calendar/queries/use-calendar'
import { dashboardKeys } from '@/features/dashboard/queries/dashboard-keys'
import { fetchDashboard } from '@/features/dashboard/queries/use-dashboard'
import { categoryKeys } from '@/features/management/categories/category-keys'
import { peopleKeys } from '@/features/people/queries/people-keys'
import { fetchPeople } from '@/features/people/queries/use-people'
import { pointsKeys } from '@/features/points/queries/point-keys'
import { fetchPoints } from '@/features/points/queries/use-points'
import { taskKeys } from '@/features/tasks/queries/task-keys'
import { fetchTasks } from '@/features/tasks/queries/use-tasks'
import { fetchCategories, fetchPeopleOptions } from '@/features/tasks/queries/use-task-reference-data'
import type { SessionUser } from '@/lib/auth/session-repository'

// How long list data counts as fresh. Shared by the query provider and by prefetching, so a warmed list is not fetched again on arrival.
export const DATA_STALE_TIME_MS = 5 * 60_000

type Target = { queryKey: QueryKey; queryFn: () => Promise<unknown> }
type Viewer = Pick<SessionUser, 'role'>

const isManager = (viewer: Viewer) => viewer.role === 'admin' || viewer.role === 'baskan' || viewer.role === 'dekan'

// Per route: the first-screen queries, under the same keys and with the same fetchers the screen uses.
// An empty list means the screen reads nothing on arrival (or only on demand), so there is nothing to warm.
const routes: Record<string, (department: string, viewer: Viewer) => Target[]> = {
  '/dashboard': (d) => [{ queryKey: dashboardKeys.department(d), queryFn: () => fetchDashboard(d) }],
  '/points': (d) => [{ queryKey: pointsKeys.department(d), queryFn: () => fetchPoints(d) }],
  '/tasks': (d, v) => [
    { queryKey: taskKeys.list(d, { page: 1, pageSize: 20 }), queryFn: () => fetchTasks(d, { page: 1, pageSize: 20 }) },
    { queryKey: categoryKeys.all, queryFn: fetchCategories },
    ...(isManager(v) ? [{ queryKey: peopleKeys.options(d), queryFn: () => fetchPeopleOptions(d) }] : []),
  ],
  '/calendar': (d, v) => [
    { queryKey: calendarKeys.exams(d), queryFn: () => fetchCalendarExams(d) },
    { queryKey: calendarKeys.schedule(d), queryFn: () => fetchWeeklySchedule(d) },
    ...(isManager(v) ? [
      { queryKey: peopleKeys.options(d), queryFn: () => fetchPeopleOptions(d) },
      { queryKey: categoryKeys.all, queryFn: fetchCategories },
    ] : []),
  ],
  '/announcements': (d) => [{ queryKey: announcementKeys.list(d), queryFn: () => fetchAnnouncements(d) }],
  '/people': (d, v) => (isManager(v) ? [{ queryKey: peopleKeys.list(d), queryFn: () => fetchPeople(d) }] : []),
  '/management/approvals': (d, v) => (isManager(v) ? [
    { queryKey: approvalKeys.tasks(d), queryFn: () => fetchPendingTasks(d) },
    { queryKey: approvalKeys.duties(d), queryFn: () => fetchPendingDuties(d) },
  ] : []),
  '/management/categories': (_d, v) => (isManager(v) ? [{ queryKey: categoryKeys.all, queryFn: fetchCategories }] : []),
  '/management/import': () => [],
  '/management/periods': () => [],
  '/management/absence': () => [],
  '/management/reports': () => [],
}

export const prefetchHrefs = Object.keys(routes)

// Starts loading a screen's data before the click. Failures are ignored here: the screen asks again and shows its own error.
export async function prefetchRoute(queryClient: QueryClient, href: string, viewer: Viewer, department: string): Promise<void> {
  const pathname = href.split('?')[0]
  const targets = routes[pathname]?.(department, viewer) ?? []
  await Promise.all(targets.map((target) => queryClient.prefetchQuery({ ...target, staleTime: DATA_STALE_TIME_MS })))
}
