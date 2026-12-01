import { afterEach, describe, expect, it, vi } from 'vitest'
import { QueryClient } from '@tanstack/react-query'
import { getNavigationItems } from '@/components/navigation/nav-config'
import { dashboardKeys } from '@/features/dashboard/queries/dashboard-keys'
import { pointsKeys } from '@/features/points/queries/point-keys'
import { announcementKeys } from '@/features/announcements/queries/announcement-keys'
import { calendarKeys } from '@/features/calendar/queries/calendar-keys'
import { taskKeys } from '@/features/tasks/queries/task-keys'
import { peopleKeys } from '@/features/people/queries/people-keys'
import { categoryKeys } from '@/features/management/categories/category-keys'
import { approvalKeys } from '@/features/approvals/queries/approval-keys'
import { prefetchHrefs, prefetchRoute } from '@/lib/route-prefetch'
import type { SessionUser } from '@/lib/auth/session-repository'

const userOf = (role: SessionUser['role']) => ({ id: `${role}-1`, name: 'X', role, department: 'GMIM' }) as SessionUser

function client() {
  return new QueryClient({ defaultOptions: { queries: { retry: false } } })
}

const requested: string[] = []
function stubFetch() {
  requested.length = 0
  vi.stubGlobal('fetch', vi.fn(async (input: string) => {
    requested.push(String(input))
    return new Response(JSON.stringify([]), { status: 200 })
  }))
}
afterEach(() => vi.unstubAllGlobals())

describe('route prefetch', () => {
  it('has a prefetch entry for every primary navigation href', () => {
    for (const role of ['user', 'admin', 'baskan', 'dekan'] as const) {
      for (const item of getNavigationItems(userOf(role))) expect(prefetchHrefs, `${role} ${item.href}`).toContain(item.href)
    }
  })

  it('warms the dashboard and points data under the keys the screens read', async () => {
    stubFetch()
    const qc = client()
    await prefetchRoute(qc, '/dashboard', userOf('user'), 'GMIM')
    await prefetchRoute(qc, '/points', userOf('user'), 'GMIM')
    expect(qc.getQueryState(dashboardKeys.department('GMIM'))?.status).toBe('success')
    expect(qc.getQueryState(pointsKeys.department('GMIM'))?.status).toBe('success')
    expect(requested).toEqual(['/api/dashboard?department=GMIM', '/api/points?department=GMIM'])
  })

  it('warms the first page of the task list under the key the tasks screen reads', async () => {
    stubFetch()
    const qc = client()
    await prefetchRoute(qc, '/tasks', userOf('user'), 'GMIM')
    expect(qc.getQueryState(taskKeys.list('GMIM', { page: 1, pageSize: 20 }))?.status).toBe('success')
    expect(requested).toContain('/api/tasks?department=GMIM&page=1&pageSize=20')
    expect(requested).toContain('/api/categories')
  })

  it('does not request manager-only data for an Ar.Gör', async () => {
    stubFetch()
    const qc = client()
    for (const href of ['/tasks', '/calendar', '/people', '/management/approvals']) await prefetchRoute(qc, href, userOf('user'), 'GMIM')
    expect(requested.filter((url) => url.startsWith('/api/people') || url.startsWith('/api/approve-task') || url.startsWith('/api/pending-duty'))).toEqual([])
    expect(qc.getQueryState(peopleKeys.options('GMIM'))).toBeUndefined()
  })

  it('warms the calendar, people options and baremler for a manager', async () => {
    stubFetch()
    const qc = client()
    await prefetchRoute(qc, '/calendar', userOf('admin'), 'GMIM')
    expect(qc.getQueryState(calendarKeys.exams('GMIM'))?.status).toBe('success')
    expect(qc.getQueryState(calendarKeys.schedule('GMIM'))?.status).toBe('success')
    expect(qc.getQueryState(peopleKeys.options('GMIM'))?.status).toBe('success')
    expect(qc.getQueryState(categoryKeys.all)?.status).toBe('success')
    expect(requested).toContain('/api/people?department=GMIM&mode=options')
  })

  it('warms announcements, people list and approvals for a manager', async () => {
    stubFetch()
    const qc = client()
    await prefetchRoute(qc, '/announcements', userOf('admin'), 'GMIM')
    await prefetchRoute(qc, '/people', userOf('admin'), 'GMIM')
    await prefetchRoute(qc, '/management/approvals', userOf('admin'), 'GMIM')
    expect(qc.getQueryState(announcementKeys.list('GMIM'))?.status).toBe('success')
    expect(qc.getQueryState(peopleKeys.list('GMIM'))?.status).toBe('success')
    expect(qc.getQueryState(approvalKeys.tasks('GMIM'))?.status).toBe('success')
    expect(qc.getQueryState(approvalKeys.duties('GMIM'))?.status).toBe('success')
  })

  it('uses the department it is given (dekan viewing DUIM) and ignores a query string on the href', async () => {
    stubFetch()
    const qc = client()
    await prefetchRoute(qc, '/points?department=DUIM', userOf('dekan'), 'DUIM')
    expect(requested).toEqual(['/api/points?department=DUIM'])
  })

  it('ignores an unknown href and never throws when a request fails', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('{}', { status: 500 })))
    const qc = client()
    await expect(prefetchRoute(qc, '/nowhere', userOf('admin'), 'GMIM')).resolves.toBeUndefined()
    await expect(prefetchRoute(qc, '/dashboard', userOf('admin'), 'GMIM')).resolves.toBeUndefined()
  })

  it('does not refetch data that is still fresh', async () => {
    stubFetch()
    const qc = client()
    await prefetchRoute(qc, '/points', userOf('user'), 'GMIM')
    await prefetchRoute(qc, '/points', userOf('user'), 'GMIM')
    expect(requested).toHaveLength(1)
  })
})
