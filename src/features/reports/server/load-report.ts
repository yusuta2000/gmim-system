import { db } from '@/lib/db'
import type { SessionUser } from '@/lib/auth/session-repository'
import { buildExamSupervisionReport, supervisionChecklist } from '@/features/reports/exam-supervision-report'
import type { ReportTaskVersion } from '@/features/tasks/server/task-service'

async function loadExamSupervisionData(department: SessionUser['department'], consistentSnapshot = false) {
  const queries = [
    db.researchAssistant.findMany({ where: { department }, select: { id: true, name: true } }),
    db.exam.findMany({ where: { department }, select: { id: true, courseCode: true, courseName: true, day: true, timeSlot: true, classroom: true, notes: true, updatedAt: true } }),
    db.pointCategory.findMany({ where: { isActive: true }, orderBy: { id: 'asc' }, select: { id: true, name: true, points: true } }),
    db.task.findMany({
      where: { assistant: { department }, status: { in: ['approved', 'assigned', 'pending'] } },
      select: { id: true, number: true, assistantId: true, description: true, date: true, hoursWorked: true, points: true, status: true, source: true, notes: true, categoryId: true, updatedAt: true, category: { select: { name: true } } },
    }),
  ] as const
  const [assistants, exams, categories, tasks] = await (consistentSnapshot
    ? db.$transaction([...queries], { isolationLevel: 'RepeatableRead' })
    : Promise.all(queries))
  return { assistants, exams, categories, tasks }
}

export async function loadExamSupervisionReport(department: SessionUser['department']) {
  return supervisionChecklist(buildExamSupervisionReport(await loadExamSupervisionData(department)))
}

export async function loadExamSupervisionSnapshot(department: SessionUser['department']) {
  const data = await loadExamSupervisionData(department, true)
  const taskVersions = new Map<string, ReportTaskVersion>(data.tasks.map(({ id, assistantId, date, description, source, status, points, notes, categoryId, updatedAt, category }) => [
    id, { id, assistantId, date, description, source, status, points, notes, categoryId, updatedAt, categoryName: category?.name ?? null },
  ]))
  const examVersions = new Map(data.exams.map(({ id, updatedAt }) => [id, { id, updatedAt }]))
  return { report: buildExamSupervisionReport(data), taskVersions, examVersions }
}

// The fix plan page is limited to a few accounts. They come from FIX_PLAN_EMAILS (comma separated) so the addresses can
// leave the source (spec decision 5); with the variable missing or empty the two accounts that have always had it stay.
const BUILT_IN_FIX_PLAN_EMAILS = ['ymutlu@itu.edu.tr', 'coskunm19@itu.edu.tr']

function fixPlanEmails() {
  const configured = (process.env.FIX_PLAN_EMAILS ?? '').split(',').map((email) => email.trim().toLowerCase()).filter(Boolean)
  return configured.length > 0 ? configured : BUILT_IN_FIX_PLAN_EMAILS
}

export async function isFixPlanOwner(userId: string) {
  const person = await db.researchAssistant.findUnique({ where: { id: userId }, select: { email: true } })
  const email = person?.email?.trim().toLowerCase()
  return !!email && fixPlanEmails().includes(email)
}
