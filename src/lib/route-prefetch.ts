import type { QueryClient, QueryKey } from '@tanstack/react-query'
import { departmentFromUrl } from '@/components/app-shell/portal-context'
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
import { taskListPlan } from '@/features/tasks/queries/task-list-plan'
import { fetchCategories, fetchPeopleOptions } from '@/features/tasks/queries/use-task-reference-data'
import type { SessionUser } from '@/lib/auth/session-repository'
import { FRESH } from '@/lib/query-freshness'

type Target = { queryKey: QueryKey; queryFn: () => Promise<unknown>; staleTime?: number }
type Viewer = Pick<SessionUser, 'role' | 'department'>

const isManager = (viewer: Viewer) => viewer.role === 'admin' || viewer.role === 'baskan' || viewer.role === 'dekan'

// Per route: the first-screen queries, under the same keys and with the same fetchers the screen uses.
// An empty list means the screen reads nothing on arrival (or only on demand), so there is nothing to warm.
const routes: Record<string, (department: string, viewer: Viewer, searchParams: URLSearchParams) => Target[]> = {
  '/dashboard': (d) => [{ queryKey: dashboardKeys.department(d), queryFn: () => fetchDashboard(d), staleTime: FRESH.short }],
  '/points': (d) => [{ queryKey: pointsKeys.department(d), queryFn: () => fetchPoints(d), staleTime: FRESH.long }],
  '/tasks': (_currentDepartment, v, searchParams) => {
    const d = departmentFromUrl(v, searchParams.get('department'))
    const { manager, sections } = taskListPlan(d, v.role, searchParams)
    return [
      ...sections.map((section) => section.query),
      { queryKey: categoryKeys.all, queryFn: fetchCategories, staleTime: FRESH.long },
      ...(manager ? [{ queryKey: peopleKeys.options(d), queryFn: () => fetchPeopleOptions(d), staleTime: FRESH.long }] : []),
    ]
  },
  '/calendar': (d, v) => [
    { queryKey: calendarKeys.exams(d), queryFn: () => fetchCalendarExams(d), staleTime: FRESH.short },
    { queryKey: calendarKeys.schedule(d), queryFn: () => fetchWeeklySchedule(d) },
    ...(isManager(v) ? [
      { queryKey: peopleKeys.options(d), queryFn: () => fetchPeopleOptions(d), staleTime: FRESH.long },
      { queryKey: categoryKeys.all, queryFn: fetchCategories, staleTime: FRESH.long },
    ] : []),
  ],
  '/announcements': (d) => [{ queryKey: announcementKeys.list(d), queryFn: () => fetchAnnouncements(d), staleTime: FRESH.long }],
  '/people': (d, v) => (isManager(v) ? [{ queryKey: peopleKeys.list(d), queryFn: () => fetchPeople(d) }] : []),
  '/management/approvals': (d, v) => (isManager(v) ? [
    { queryKey: approvalKeys.tasks(d), queryFn: () => fetchPendingTasks(d), staleTime: FRESH.short },
    { queryKey: approvalKeys.duties(d), queryFn: () => fetchPendingDuties(d), staleTime: FRESH.short },
  ] : []),
  '/management/categories': (_d, v) => (isManager(v) ? [{ queryKey: categoryKeys.all, queryFn: fetchCategories, staleTime: FRESH.long }] : []),
  '/management/import': () => [],
  '/management/periods': () => [],
  '/management/absence': () => [],
  '/management/reports': () => [],
}

export const prefetchHrefs = Object.keys(routes)

// Starts loading a screen's data before the click. Failures are ignored here: the screen asks again and shows its own error.
export async function prefetchRoute(queryClient: QueryClient, href: string, viewer: Viewer, department: string): Promise<void> {
  const [address] = href.split('#', 1)
  const [pathname] = address.split('?', 1)
  const searchParams = new URLSearchParams(address.slice(pathname.length))
  const targets = routes[pathname]?.(department, viewer, searchParams) ?? []
  await Promise.all(targets.map((target) => queryClient.prefetchQuery({ ...target, staleTime: target.staleTime ?? FRESH.short })))
}
