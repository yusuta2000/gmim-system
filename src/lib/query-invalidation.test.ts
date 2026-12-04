import { QueryClient, type QueryKey } from '@tanstack/react-query'
import { describe, expect, it } from 'vitest'
import { announcementKeys } from '@/features/announcements/queries/announcement-keys'
import { approvalKeys } from '@/features/approvals/queries/approval-keys'
import { calendarKeys } from '@/features/calendar/queries/calendar-keys'
import { dashboardKeys } from '@/features/dashboard/queries/dashboard-keys'
import { categoryKeys } from '@/features/management/categories/category-keys'
import { notificationKeys } from '@/features/notifications/queries/notification-keys'
import { peopleKeys } from '@/features/people/queries/people-keys'
import { pointsKeys } from '@/features/points/queries/point-keys'
import { reportKeys } from '@/features/reports/queries/report-keys'
import { taskKeys } from '@/features/tasks/queries/task-keys'
import { invalidateFor, invalidateForNotifications, invalidationsFor, newNotifications, type InvalidationEvent } from '@/lib/query-invalidation'

const filters = { page: 1 } as Parameters<typeof taskKeys.list>[1]

// Every key a screen really uses, built only by the domain key factories.
function usedKeys(department: string, userId = 'u1'): Record<string, QueryKey> {
  return {
    'tasks list': taskKeys.list(department, filters),
    'task record': taskKeys.record('t1'),
    'pending tasks': approvalKeys.tasks(department),
    'pending duties': approvalKeys.duties(department),
    points: pointsKeys.department(department),
    'person summary': pointsKeys.person(department, 'p1'),
    dashboard: dashboardKeys.department(department),
    'calendar exams': calendarKeys.exams(department),
    'exam record': calendarKeys.exam(department, 'e1'),
    'calendar schedule': calendarKeys.schedule(department),
    announcements: announcementKeys.list(department),
    people: peopleKeys.list(department),
    'people options': peopleKeys.options(department),
    assistants: peopleKeys.assistants(department),
    'report supervision': reportKeys.examSupervision(department),
    'report fix plan': reportKeys.fixPlan(),
    categories: categoryKeys.all,
    notifications: notificationKeys.user(userId),
  }
}

async function staleAfter(event: InvalidationEvent, department = 'GMIM') {
  const client = new QueryClient()
  const gmim = usedKeys('GMIM')
  // Keys without a department (categories, task record, fix plan, notifications) are shared, so only department keys get a DUIM twin.
  const other = Object.entries(usedKeys('DUIM')).filter(([name, key]) => JSON.stringify(key) !== JSON.stringify(gmim[name])).map(([name, key]) => [`DUIM ${name}`, key] as const)
  const all = { ...gmim, ...Object.fromEntries(other) }
  for (const key of Object.values(all)) client.setQueryData(key, 'data')
  await invalidateFor(client, event, department)
  return Object.entries(all).filter(([, key]) => client.getQueryState(key)?.isInvalidated).map(([name]) => name).sort()
}

const sorted = (...names: string[]) => names.sort()

describe('invalidation table', () => {
  it('taskResponded invalidates task lists, dashboard, points and calendar of that department', async () => {
    expect(await staleAfter('taskResponded')).toEqual(sorted('tasks list', 'task record', 'dashboard', 'points', 'person summary', 'calendar exams', 'exam record', 'calendar schedule', 'report supervision'))
  })

  it('taskApproved invalidates approvals, tasks, points and dashboard', async () => {
    expect(await staleAfter('taskApproved')).toEqual(sorted('pending tasks', 'tasks list', 'task record', 'points', 'person summary', 'dashboard', 'report supervision'))
  })

  it('taskCreated and taskDeleted refresh the approval queue too', async () => {
    expect(await staleAfter('taskCreated')).toContain('pending tasks')
    expect(await staleAfter('taskDeleted')).toContain('pending tasks')
  })

  it('examChanged and supervisorAssigned refresh the exam calendar, tasks, points and dashboard but not the weekly schedule', async () => {
    for (const event of ['examChanged', 'supervisorAssigned'] as const) {
      expect(await staleAfter(event)).toEqual(sorted('calendar exams', 'exam record', 'tasks list', 'task record', 'points', 'person summary', 'dashboard', 'report supervision'))
    }
  })

  it('every action that changes tasks or exams refreshes the supervision report', async () => {
    for (const event of ['taskCreated', 'taskResponded', 'taskApproved', 'taskDeleted', 'examChanged', 'supervisorAssigned', 'importCommitted', 'absenceAdded'] as const) {
      expect(await staleAfter(event), event).toContain('report supervision')
    }
  })

  it('scheduleChanged refreshes only the weekly schedule', async () => {
    expect(await staleAfter('scheduleChanged')).toEqual(['calendar schedule'])
  })

  it('announcementChanged refreshes announcements and the dashboard', async () => {
    expect(await staleAfter('announcementChanged')).toEqual(sorted('announcements', 'dashboard'))
  })

  it('peopleChanged refreshes every people query, points, dashboard and pending duties', async () => {
    expect(await staleAfter('peopleChanged')).toEqual(sorted('people', 'people options', 'assistants', 'points', 'person summary', 'dashboard', 'pending duties'))
  })

  it('roleOrDutyChanged refreshes only the people queries, pending duties and person summaries', async () => {
    expect(await staleAfter('roleOrDutyChanged')).toEqual(sorted('people', 'people options', 'assistants', 'pending duties', 'person summary'))
  })

  it('personRemoved also refreshes tasks, calendar, pending tasks and the supervision report', async () => {
    expect(await staleAfter('personRemoved')).toEqual(sorted('people', 'people options', 'assistants', 'points', 'person summary', 'dashboard', 'pending duties', 'tasks list', 'task record', 'calendar exams', 'exam record', 'calendar schedule', 'pending tasks', 'report supervision'))
  })

  it('periodReset, absenceAdded, importCommitted and fixPlanApplied refresh tasks, points and dashboard', async () => {
    for (const event of ['periodReset', 'absenceAdded', 'importCommitted', 'fixPlanApplied'] as const) {
      expect(await staleAfter(event)).toEqual(expect.arrayContaining(['tasks list', 'points', 'dashboard']))
    }
    expect(await staleAfter('importCommitted')).toEqual(expect.arrayContaining(['calendar exams', 'pending tasks']))
    expect(await staleAfter('fixPlanApplied')).toEqual(expect.arrayContaining(['report supervision', 'report fix plan']))
  })

  it('notificationsRead refreshes notifications only', async () => {
    expect(await staleAfter('notificationsRead')).toEqual(['notifications'])
  })

  it('never touches the other department', async () => {
    const events: InvalidationEvent[] = ['taskCreated', 'taskResponded', 'taskApproved', 'taskDeleted', 'examChanged', 'supervisorAssigned', 'scheduleChanged', 'announcementChanged', 'peopleChanged', 'roleOrDutyChanged', 'personRemoved', 'periodReset', 'importCommitted', 'absenceAdded', 'fixPlanApplied']
    for (const event of events) expect((await staleAfter(event)).filter((name) => name.startsWith('DUIM'))).toEqual([])
  })

  it('every invalidated key is a prefix of a key some query actually uses', () => {
    const used = Object.values(usedKeys('GMIM'))
    const events: InvalidationEvent[] = ['taskCreated', 'taskResponded', 'taskApproved', 'taskDeleted', 'examChanged', 'supervisorAssigned', 'scheduleChanged', 'announcementChanged', 'peopleChanged', 'roleOrDutyChanged', 'personRemoved', 'categoryChanged', 'periodReset', 'importCommitted', 'absenceAdded', 'notificationsRead', 'fixPlanApplied']
    for (const event of events) {
      for (const key of invalidationsFor(event, 'GMIM')) {
        const matches = used.some((candidate) => key.length <= candidate.length && key.every((part, index) => JSON.stringify(part) === JSON.stringify(candidate[index])))
        expect(matches, `${event}: ${JSON.stringify(key)}`).toBe(true)
      }
    }
  })

  it('categories have one key used by the three screens', async () => {
    expect(await staleAfter('categoryChanged')).toEqual(['categories'])
    expect(invalidationsFor('categoryChanged', 'GMIM')).toEqual([categoryKeys.all])
  })
})

describe('bell-driven invalidation', () => {
  async function staleAfterTypes(types: string[], department = 'GMIM') {
    const client = new QueryClient()
    const all = usedKeys(department)
    for (const key of Object.values(all)) client.setQueryData(key, 'data')
    await invalidateForNotifications(client, types.map((type) => ({ type, relatedId: null })), department)
    return Object.entries(all).filter(([, key]) => client.getQueryState(key)?.isInvalidated).map(([name]) => name).sort()
  }

  it('task_pending refreshes the approval queue', async () => {
    expect(await staleAfterTypes(['task_pending'])).toEqual(expect.arrayContaining(['pending tasks', 'pending duties']))
  })

  it('exam_assigned and task_assigned refresh tasks, dashboard and calendar exams', async () => {
    for (const type of ['exam_assigned', 'task_assigned']) {
      expect(await staleAfterTypes([type]), type).toEqual(expect.arrayContaining(['tasks list', 'task record', 'dashboard', 'calendar exams']))
    }
  })

  it('info (announcements) refreshes announcements', async () => {
    expect(await staleAfterTypes(['info'])).toContain('announcements')
  })

  it('does not refresh lists a type has nothing to do with', async () => {
    const stale = await staleAfterTypes(['info'])
    expect(stale).not.toContain('pending tasks')
    expect(stale).not.toContain('calendar exams')
  })

  it('combines several types and ignores unknown ones', async () => {
    expect(await staleAfterTypes(['task_pending', 'info'])).toEqual(expect.arrayContaining(['pending tasks', 'announcements']))
    expect(await staleAfterTypes(['something_new'])).toEqual([])
  })

  it('only touches the given department', async () => {
    const client = new QueryClient()
    client.setQueryData(approvalKeys.tasks('GMIM'), 'g')
    client.setQueryData(approvalKeys.tasks('DUIM'), 'd')
    await invalidateForNotifications(client, [{ type: 'task_pending', relatedId: null }], 'DUIM')
    expect(client.getQueryState(approvalKeys.tasks('DUIM'))?.isInvalidated).toBe(true)
    expect(client.getQueryState(approvalKeys.tasks('GMIM'))?.isInvalidated).toBe(false)
  })

  it('uses the verified task department when the dean is viewing the other department', async () => {
    const client = new QueryClient()
    for (const department of ['GMIM', 'DUIM']) {
      client.setQueryData(approvalKeys.tasks(department), 'approval list')
      client.setQueryData(dashboardKeys.department(department), 'inbox')
    }
    await invalidateForNotifications(client, [{ type: 'task_pending', relatedId: 'task-1', taskDepartment: 'DUIM' }], 'GMIM')
    expect(client.getQueryState(approvalKeys.tasks('DUIM'))?.isInvalidated).toBe(true)
    expect(client.getQueryState(dashboardKeys.department('DUIM'))?.isInvalidated).toBe(true)
    expect(client.getQueryState(approvalKeys.tasks('GMIM'))?.isInvalidated).toBe(false)
    expect(client.getQueryState(dashboardKeys.department('GMIM'))?.isInvalidated).toBe(false)
  })
})

describe('newNotifications', () => {
  const item = (id: string, type: string) => ({ id, type })

  it('returns nothing on the first load (no previous newest id)', () => {
    expect(newNotifications(undefined, [item('n2', 'info')])).toEqual([])
  })

  it('returns nothing when the newest id is unchanged', () => {
    expect(newNotifications('n2', [item('n2', 'info'), item('n1', 'task_pending')])).toEqual([])
  })

  it('returns items newer than the previous newest id', () => {
    const recent = [item('n3', 'info'), item('n2', 'task_pending')]
    expect(newNotifications('n1', [...recent, item('n1', 'info')])).toEqual(recent)
  })

  it('returns every item when the previous newest id has scrolled out of the list', () => {
    const recent = [item('n2', 'info'), item('n1', 'task_pending')]
    expect(newNotifications('gone', recent)).toEqual(recent)
  })
})
