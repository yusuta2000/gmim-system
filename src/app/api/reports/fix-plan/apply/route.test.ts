import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/auth/session', () => {
  class UnauthenticatedError extends Error {}
  return { requireSession: vi.fn(), UnauthenticatedError }
})
vi.mock('@/features/reports/server/load-report', () => ({ isFixPlanOwner: vi.fn(), loadExamSupervisionSnapshot: vi.fn() }))
vi.mock('@/features/tasks/server/task-service', () => ({ deleteTask: vi.fn(), correctTaskPoints: vi.fn() }))

import { requireSession } from '@/lib/auth/session'
import { isFixPlanOwner, loadExamSupervisionSnapshot } from '@/features/reports/server/load-report'
import { correctTaskPoints, deleteTask } from '@/features/tasks/server/task-service'
import type { ReportTaskVersion } from '@/features/tasks/server/task-service'
import { TaskServiceError } from '@/features/tasks/server/errors'
import type { FixReportTask } from '@/features/reports/exam-supervision-report'
import { buildFixPlan, FIX_PLAN_SINCE } from '@/features/reports/fix-plan'
import { POST } from './route'

const fn = (value: unknown) => value as ReturnType<typeof vi.fn>
const user = { id: 'tarik', role: 'admin', department: 'GMIM', name: 'Y.Tarık MUTLU' }
const task = (overrides: Partial<FixReportTask>): FixReportTask => ({
  id: 't', assistantId: 'ayse', examId: 'exam-1', date: '2026-10-01', number: 1, description: 'Gözetmenlik', hoursWorked: null, points: 4, status: 'approved', fromCalendar: true, categoryId: null, categoryName: null, ...overrides,
})
const exam = { id: 'exam-1', courseCode: 'MAT101E', courseName: 'Matematik I', day: 'Salı', timeSlot: '10:00-12:00' }
const report = {
  checkedTasks: 3,
  sameDay: [],
  duplicates: [{ assistantName: 'Ayşe', day: '2026-10-01', tasks: [task({ id: 'cal' }), task({ id: 'man', examId: null, fromCalendar: false })], extraTaskIds: ['man'], matches: [{ extraTaskId: 'man', keptTaskId: 'cal', courseCode: 'mat101e' }], crossDate: false }],
  mismatches: [{ assistantName: 'Mehmet', day: '2026-10-02', task: task({ id: 'wrong' }), exam, suggested: { id: 'pool', name: 'Havuz', points: 2 } }],
}
const manualVersion = { id: 'man', assistantId: 'ayse', description: 'MAT101E Gözetmenlik', date: new Date('2026-10-01'), source: 'external', notes: null, categoryId: null, categoryName: null, status: 'approved', points: 4, updatedAt: new Date('2026-10-01T10:00:00Z') }
const calendarVersion = { ...manualVersion, id: 'cal', source: 'auto_assigned', notes: '[SINAV] exam-1' }
const linkedVersion = { ...calendarVersion, id: 'wrong', categoryId: 'old-barem' }
const taskVersions = new Map<string, ReportTaskVersion>([['man', manualVersion], ['cal', calendarVersion], ['wrong', linkedVersion]])
const examVersion = { id: 'exam-1', updatedAt: new Date('2026-10-01T09:00:00Z') }
const examVersions = new Map([[examVersion.id, examVersion]])
const post = (body: unknown) => POST(new Request('http://localhost/api/reports/fix-plan/apply', { method: 'POST', body: JSON.stringify(body) }))
const approvals = new Map(buildFixPlan(report, FIX_PLAN_SINCE).actions.map(({ taskId, impactToken }) => [taskId, { taskId, impactToken }]))
const rowsFor = (...ids: string[]) => ({ rows: ids.map((id) => approvals.get(id) ?? { taskId: id, impactToken: 'a'.repeat(43) }) })

describe('POST /api/reports/fix-plan/apply', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    fn(requireSession).mockResolvedValue(user)
    fn(isFixPlanOwner).mockResolvedValue(true)
    fn(loadExamSupervisionSnapshot).mockResolvedValue({ report, taskVersions, examVersions })
  })

  it('looks like a missing page to other accounts and changes nothing', async () => {
    fn(isFixPlanOwner).mockResolvedValue(false)

    expect((await post({ taskIds: ['man'] })).status).toBe(404)
    expect(deleteTask).not.toHaveBeenCalled()
    expect(correctTaskPoints).not.toHaveBeenCalled()
  })

  it('looks like a missing page to an Ar.Gör and changes nothing, like its GET', async () => {
    fn(requireSession).mockResolvedValue({ id: 'user-1', role: 'user', department: 'GMIM', name: 'Ar.Gör' })

    expect((await post({ taskIds: ['man'] })).status).toBe(404)
    expect(isFixPlanOwner).not.toHaveBeenCalled()
    expect(deleteTask).not.toHaveBeenCalled()
    expect(correctTaskPoints).not.toHaveBeenCalled()
  })

  it('applies only the selected rows that are still in the recomputed plan', async () => {
    const response = await post(rowsFor('man', 'wrong', 'gone'))
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(deleteTask).toHaveBeenCalledWith({ taskId: 'man', requester: user, reportDuplicate: { task: manualVersion, keptTask: calendarVersion, exams: [examVersion] } })
    expect(correctTaskPoints).toHaveBeenCalledWith(expect.objectContaining({ taskId: 'wrong', expectedTask: linkedVersion, expectedExam: examVersion, expectedPoints: 4, points: 2, categoryId: 'pool', requester: user }))
    expect(body.applied).toEqual(['man', 'wrong'])
    expect(body.skipped).toEqual([{ taskId: 'gone', reason: 'Artık listede yok' }])
  })

  it('skips a row that cannot be changed and continues with the rest', async () => {
    fn(deleteTask).mockRejectedValue(new TaskServiceError('CONFLICT', 'Kapalı dönemde görev değişikliği yapılamaz'))

    const body = await (await post(rowsFor('man', 'wrong'))).json()

    expect(body.applied).toEqual(['wrong'])
    expect(body.skipped).toEqual([{ taskId: 'man', reason: 'Kapalı dönemde görev değişikliği yapılamaz' }])
  })

  it('reports the conflict for the stale correction alongside a successful row', async () => {
    fn(correctTaskPoints).mockRejectedValueOnce(new TaskServiceError('CONFLICT', 'Görev bu arada değişmiş; liste yenilenmeli'))

    const body = await (await post(rowsFor('wrong', 'man'))).json()

    expect(body.applied).toEqual(['man'])
    expect(body.skipped).toEqual([{ taskId: 'wrong', reason: 'Görev bu arada değişmiş; liste yenilenmeli' }])
  })

  it('requires at least one selected row', async () => {
    expect((await post({ rows: [] })).status).toBe(400)
  })

  it('requires the confirmed effect before making any change', async () => {
    expect((await post({ taskIds: ['wrong'] })).status).toBe(400)
    expect(correctTaskPoints).not.toHaveBeenCalled()
  })

  it('skips a changed 4-to-2 proposal and applies an unchanged row only once', async () => {
    const rows = buildFixPlan(report, FIX_PLAN_SINCE).actions.map(({ taskId, impactToken }) => ({ taskId, impactToken }))
    const changed = { ...report, mismatches: report.mismatches.map((row) => ({ ...row, suggested: { ...row.suggested, points: 3 } })) }
    fn(loadExamSupervisionSnapshot).mockResolvedValue({ report: changed, taskVersions, examVersions })

    const response = await post({ rows })
    expect(response.status).toBe(200)
    expect(await response.json()).toMatchObject({ applied: ['man'], skipped: [{ taskId: 'wrong', reason: expect.any(String) }] })
    expect(correctTaskPoints).not.toHaveBeenCalled()
    expect(deleteTask).toHaveBeenCalledTimes(1)

    fn(loadExamSupervisionSnapshot).mockResolvedValue({ report: { ...changed, duplicates: [] }, taskVersions, examVersions })
    expect(await (await post({ rows })).json()).toMatchObject({ applied: [], skipped: expect.arrayContaining([{ taskId: 'man', reason: expect.any(String) }]) })
    expect(deleteTask).toHaveBeenCalledTimes(1)
    expect(buildFixPlan(changed, FIX_PLAN_SINCE).actions).toEqual(expect.arrayContaining([expect.objectContaining({ taskId: 'wrong', fix: expect.objectContaining({ expectedPoints: 4, points: 3 }) })]))
  })

  it('requires confirmation again when the kept task changes at the same cost', async () => {
    const changed = { ...report, duplicates: report.duplicates.map((group) => ({
      ...group,
      tasks: group.tasks.map((item) => item.id === 'cal' ? { ...item, id: 'new-cal' } : item),
      matches: group.matches.map((match) => ({ ...match, keptTaskId: 'new-cal' })),
    })) }
    fn(loadExamSupervisionSnapshot).mockResolvedValue({ report: changed, taskVersions, examVersions })

    expect(await (await post(rowsFor('man'))).json()).toMatchObject({ applied: [], skipped: [{ taskId: 'man', reason: expect.any(String) }] })
    expect(deleteTask).not.toHaveBeenCalled()
  })

  it('requires confirmation again when the assistant accepts a waiting task', async () => {
    const waiting = { ...report, mismatches: report.mismatches.map((row) => ({ ...row, task: { ...row.task, status: 'assigned' } })) }
    const action = buildFixPlan(waiting, FIX_PLAN_SINCE).actions.find((row) => row.taskId === 'wrong')!

    expect(await (await post({ rows: [{ taskId: action.taskId, impactToken: action.impactToken }] })).json()).toMatchObject({ applied: [], skipped: [{ taskId: 'wrong', reason: expect.any(String) }] })
    expect(correctTaskPoints).not.toHaveBeenCalled()
  })

  it('uses the eligible dean’s session department for this report', async () => {
    fn(requireSession).mockResolvedValue({ ...user, role: 'dekan' })
    const request = new Request('http://localhost/api/reports/fix-plan/apply?department=DUIM', { method: 'POST', body: JSON.stringify(rowsFor('wrong')) })

    expect((await POST(request)).status).toBe(200)
    expect(loadExamSupervisionSnapshot).toHaveBeenCalledWith('GMIM')
  })
})
