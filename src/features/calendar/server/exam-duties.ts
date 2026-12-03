import { createHash } from 'node:crypto'
import type { Exam, Prisma } from '@prisma/client'
import { db } from '@/lib/db'
import { sendEmail } from '@/lib/email'
import { asDepartment, recordHref } from '@/lib/record-links'
import type { PortalSessionUser, SessionUser } from '@/lib/auth/session-repository'
import { assertDepartmentAccess } from '@/lib/authorization/department'
import { examBaremOptions, type BaremCategory } from '@/features/calendar/barem'
import { examDateLabel, examDayName } from '@/features/calendar/exam-date'
import type { ApplyBaremResult, ExamBaremOffer } from '@/features/calendar/types'
import { loadExamViews } from '@/features/calendar/server/exam-view'
import { lockExamRow } from '@/features/calendar/server/exam-lock'
import { linkedExamId, linkedExamTasksWhere } from '@/features/calendar/server/exam-task'
import { sameDayExamDuties } from '@/features/calendar/server/supervision'
import { applyPointCorrection, assertTaskPeriodOpen, deleteTaskRow } from '@/features/tasks/server/task-service'
import { TaskServiceError } from '@/features/tasks/server/errors'

// An exam and its supervision duties change together here (spec 2026-12-01, ADR-0008): every path that writes an exam or
// its supervisors runs in one transaction that first locks the exam row, so capacity and copied duty fields stay consistent.

type Tx = Prisma.TransactionClient
export type LockedExam = Prisma.ExamGetPayload<{ include: { supervisors: true } }>

// Locks the exam row until the transaction ends, then reads it with its supervisor rows; null when there is no such exam.
export async function lockExam(tx: Tx, examId: string): Promise<LockedExam | null> {
  await lockExamRow(tx, examId)
  return tx.exam.findUnique({ where: { id: examId }, include: { supervisors: true } })
}

export async function lockExamWithDepartmentAccess(tx: Tx, examId: string, user: SessionUser) {
  const exam = await lockExam(tx, examId)
  if (exam) assertDepartmentAccess(user, exam.department as SessionUser['department'])
  return exam
}

async function lockExamFor(tx: Tx, examId: string, user: SessionUser, expectedUpdatedAt: Date) {
  const exam = await lockExamWithDepartmentAccess(tx, examId, user)
  if (!exam) throw new TaskServiceError('NOT_FOUND', 'Sınav bulunamadı')
  if (exam.updatedAt.getTime() !== expectedUpdatedAt.getTime()) throw staleExam()
  return exam
}

export const supervisorCandidateWhere = (department: string) => ({ department, isActive: true, role: { in: ['user', 'admin'] } })
const supervisorSelect = { id: true, name: true, email: true } as const

export async function findNewExamSupervisor(tx: Tx, exam: LockedExam, assistantId: string) {
  const assistant = await tx.researchAssistant.findUnique({
    where: { ...supervisorCandidateWhere(exam.department), id: assistantId },
    select: supervisorSelect,
  })
  if (!assistant) {
    throw new TaskServiceError('BAD_REQUEST', 'Bu kişi bu sınava gözetmen olarak eklenemez')
  }
  if (exam.supervisors.some((supervisor) => supervisor.assistantId === assistant.id)) {
    throw new TaskServiceError('CONFLICT', `${assistant.name} zaten bu sınavın gözetmeni`)
  }
  return assistant
}

export async function findAutomaticSupervisorCandidates(tx: Tx, exam: LockedExam) {
  const assistants = await tx.researchAssistant.findMany({
    where: supervisorCandidateWhere(exam.department),
    orderBy: { totalPoints: 'asc' },
    select: supervisorSelect,
  })
  const declined = await tx.task.findMany({
    where: { ...linkedExamTasksWhere([exam.id]), status: 'rejected' },
    select: { assistantId: true },
  })
  const unavailable = new Set([...exam.supervisors, ...declined].map((row) => row.assistantId))
  return assistants.filter((assistant) => !unavailable.has(assistant.id))
}

const staleExam = () => new TaskServiceError('CONFLICT', 'Sınav bu arada değişmiş; sayfayı yenileyin')

const dutySelect = {
  id: true,
  assistantId: true,
  status: true,
  points: true,
  updatedAt: true,
  source: true,
  notes: true,
  description: true,
  categoryId: true,
  category: { select: { name: true } },
  assistant: { select: { id: true, name: true, email: true, department: true } },
} satisfies Prisma.TaskSelect
export type ExamDuty = Prisma.TaskGetPayload<{ select: typeof dutySelect }>

// Live (not rejected) supervision duties of an exam: written by addSupervisor and carrying exactly this exam's marker.
export async function findActiveExamDuties(tx: Tx, examId: string, assistantId?: string): Promise<ExamDuty[]> {
  const tasks = await tx.task.findMany({
    where: { ...linkedExamTasksWhere([examId]), status: { not: 'rejected' }, ...(assistantId ? { assistantId } : {}) },
    select: dutySelect,
  })
  return tasks.filter((task) => linkedExamId(task) === examId)
}

export async function assertNoActiveExamDuty(tx: Tx, examId: string, assistantId: string) {
  if ((await findActiveExamDuties(tx, examId, assistantId)).length) {
    throw new TaskServiceError('CONFLICT', 'Bu kişinin bu sınavda zaten gözetmenlik görevi var')
  }
}

// Takes a person off an exam (spec 3.3). Their one live duty is deleted like deleteTask does (an accepted one takes its
// points back, conditionally on what was read); without a duty only the old supervisor row goes. More than one live
// duty for the same person is a data error: 409 and nothing changes. The caller has locked the exam.
export async function removeSupervisor(tx: Tx, input: { exam: Pick<Exam, 'id' | 'courseCode' | 'courseName'>; assistantId: string }) {
  const { exam, assistantId } = input
  const duties = await findActiveExamDuties(tx, exam.id, assistantId)
  if (duties.length > 1) {
    throw new TaskServiceError('CONFLICT', 'Bu kişinin bu sınavda birden fazla aktif gözetmenlik görevi var; Görevler ekranından düzeltin')
  }
  const [duty] = duties
  let pointsRemoved = 0
  if (duty) {
    await assertTaskPeriodOpen(duty.id, tx)
    pointsRemoved = (await deleteTaskRow(tx, duty)).pointsRemoved
  } else {
    const removed = await tx.examSupervisor.deleteMany({ where: { examId: exam.id, assistantId } })
    if (removed.count === 0) throw new TaskServiceError('NOT_FOUND', 'Bu kişi bu sınavın gözetmeni değil')
  }
  const notice = {
    title: 'Gözetmenlik Kaldırıldı',
    message: `${exam.courseCode} - ${exam.courseName} sınavındaki gözetmenliğiniz temsilci tarafından kaldırıldı.${pointsRemoved > 0 ? ` ${pointsRemoved} puan düşürüldü.` : ''}`,
    type: 'warning',
    assistantId,
    relatedId: null,
  }
  await tx.notification.create({ data: notice })
  return { taskId: duty?.id ?? null, pointsRemoved, notice }
}

export type ExamPatch = {
  courseCode?: string
  courseName?: string
  instructor?: string
  date?: Date
  timeSlot?: string
  classroom?: string | null
  requiredSupervisors?: number
  notes?: string | null
}

// Edits an exam (spec 3.1): checks the version, the supervisor count and the duties' periods before the first write, then
// copies the new course, time and date onto the live duties and tells supervisors when the day, time or room changed.
// Points and barem are not touched; `barem` offers the new suggestion when it changed. Mails run after the commit.
export async function editExam(tx: Tx, input: { examId: string; user: SessionUser; patch: ExamPatch; expectedUpdatedAt: Date }) {
  if (!Object.values(input.patch).some((value) => value !== undefined)) throw new TaskServiceError('BAD_REQUEST', 'Değiştirilecek bir bilgi yok')
  const exam = await lockExamFor(tx, input.examId, input.user, input.expectedUpdatedAt)
  const patch: ExamPatch = { ...input.patch }
  if ('classroom' in patch) patch.classroom = patch.classroom || null
  if ('notes' in patch) patch.notes = patch.notes || null
  if (patch.requiredSupervisors !== undefined && patch.requiredSupervisors < exam.supervisors.length) {
    throw new TaskServiceError('BAD_REQUEST', `Önce ${exam.supervisors.length - patch.requiredSupervisors} gözetmeni çıkarın`)
  }
  const data = { ...patch, ...(patch.date ? { day: examDayName(patch.date) } : {}) }
  const next = { ...exam, ...data }

  const duties = await findActiveExamDuties(tx, exam.id)
  for (const duty of duties) {
    try {
      await assertTaskPeriodOpen(duty.id, tx)
    } catch (error) {
      if (error instanceof TaskServiceError) throw new TaskServiceError('CONFLICT', 'Kapalı dönemdeki gözetmenlik etkilenir; düzenleme yapılamaz')
      throw error
    }
  }

  const updated = await tx.exam.updateMany({ where: { id: exam.id, updatedAt: input.expectedUpdatedAt }, data })
  if (updated.count !== 1) throw staleExam()

  if (duties.length) {
    await tx.task.updateMany({
      where: { id: { in: duties.map((duty) => duty.id) }, status: { not: 'rejected' } },
      data: { description: `Gözetmenlik: ${next.courseCode} - ${next.courseName}`, hoursWorked: next.timeSlot, date: next.date },
    })
  }

  const dayChanged = next.date.getTime() !== exam.date.getTime()
  const message = changeMessage(exam, next)
  const linkedPeople = new Map(duties.map((duty) => [duty.assistantId, { person: duty.assistant, taskId: duty.id }]))
  const mails: Array<() => Promise<void>> = []
  if (message) {
    const unlinkedIds = exam.supervisors.filter(({ assistantId }) => !linkedPeople.has(assistantId)).map(({ assistantId }) => assistantId)
    const legacy = await findLegacySupervisors(tx, exam, unlinkedIds)
    const recipients = [...linkedPeople.values(), ...legacy.map((person) => ({ person, taskId: null }))]
    if (recipients.length) {
      const title = 'Sınav Bilgisi Değişti'
      const department = asDepartment(exam.department)
      await tx.notification.createMany({
        data: recipients.map(({ person }) => ({ title, message, type: 'warning', assistantId: person.id, relatedId: exam.id })),
      })
      for (const { person, taskId } of recipients) {
        mails.push(() => sendEmail(
          person.email,
          title,
          `Merhaba ${person.name},\n\n${message}\n\nGüncel bilgiyi portalda ${taskId ? 'Görevler' : 'Takvim'} ekranında görebilirsiniz.`,
          { link: taskId ? recordHref('task', taskId, department) : recordHref('exam', exam.id, department) },
        ))
      }
    }
  }

  const [savedExam] = await loadExamViews({ id: exam.id }, input.user, tx)
  return {
    exam: savedExam,
    notified: mails.length,
    mails,
    barem: await baremOffer(tx, exam, next, duties),
    // For sameDaySupervisors, after the commit: who already has another exam on the new day.
    sameDayCheck: dayChanged && linkedPeople.size ? { exam: next, people: Array.from(linkedPeople.values(), ({ person }) => person) } : null,
  }
}

async function findLegacySupervisors(tx: Tx, exam: LockedExam, assistantIds: string[]) {
  if (!assistantIds.length) return []
  const tasks = await tx.task.findMany({
    where: { ...linkedExamTasksWhere([exam.id]), assistantId: { in: assistantIds }, status: 'rejected' },
    select: { assistantId: true, source: true, notes: true },
  })
  const declined = new Set(tasks.filter((task) => linkedExamId(task) === exam.id).map(({ assistantId }) => assistantId))
  const legacyIds = assistantIds.filter((id) => !declined.has(id))
  if (!legacyIds.length) return []
  return tx.researchAssistant.findMany({ where: { id: { in: legacyIds }, department: exam.department }, select: supervisorSelect })
}

export type ExamEdit = Awaited<ReturnType<typeof editExam>>

// Names of the edited exam's supervisors who have another exam duty on its new day (not blocking; shown to the manager).
export async function sameDaySupervisors(check: ExamEdit['sameDayCheck']) {
  if (!check) return []
  const duties = await sameDayExamDuties(db, check.exam, check.people.map((person) => person.id), { excludeExamId: check.exam.id })
  return check.people.filter((person) => duties.some((duty) => duty.assistantId === person.id)).map((person) => person.name)
}

async function baremOffer(tx: Tx, before: LockedExam, after: LockedExam, duties: ExamDuty[]): Promise<ExamBaremOffer | null> {
  const own = duties.filter((duty) => duty.assistant.department === before.department)
  if (!own.length) return null
  const categories = await tx.pointCategory.findMany({ where: { isActive: true }, select: { id: true, name: true, points: true } })
  const was = examBaremOptions(categories, before).suggestedId
  const suggested = categories.find((category) => category.id === examBaremOptions(categories, after).suggestedId)
  if (!suggested || suggested.id === was) return null
  const tasks = own.filter((duty) => duty.categoryId !== suggested.id)
  if (!tasks.length) return null
  return describeBaremImpact(before.id, suggested, tasks)
}

function describeBaremImpact(examId: string, category: BaremCategory, duties: ExamDuty[]): ExamBaremOffer {
  const impact = duties.map((duty) => ({
    taskId: duty.id,
    assistantId: duty.assistantId,
    assistantName: duty.assistant.name,
    status: duty.status,
    fromCategoryId: duty.categoryId,
    fromCategoryName: duty.category?.name ?? null,
    fromPoints: duty.points,
  }))
  const sortedImpact = [...impact].sort((a, b) => a.taskId.localeCompare(b.taskId))
  return {
    impactToken: createHash('sha256').update(JSON.stringify([examId, category.id, category.name, category.points, sortedImpact])).digest('base64url'),
    toId: category.id,
    toName: category.name,
    toPoints: category.points,
    tasks: impact.map(({ fromCategoryId: _fromCategoryId, ...task }) => task),
  }
}

// Applies a barem to the exam's live duties of its own department that have another one (spec 3.2), with the fix plan's
// point correction: an accepted duty moves the person's total by the difference. A closed-period duty is skipped.
// Calling it again finds nothing to change, so it writes nothing.
export async function applyExamBarem(tx: Tx, input: { examId: string; user: PortalSessionUser; categoryId: string; expectedUpdatedAt: Date; impactToken: string }) {
  const exam = await lockExamFor(tx, input.examId, input.user, input.expectedUpdatedAt)
  await tx.$queryRaw`SELECT id FROM "PointCategory" WHERE id = ${input.categoryId} FOR SHARE`
  const categories = await tx.pointCategory.findMany({ where: { isActive: true }, select: { id: true, name: true, points: true } })
  const category = categories.find((item) => item.id === input.categoryId)
  if (!category) throw new TaskServiceError('BAD_REQUEST', 'Seçilen barem bulunamadı')

  const duties = (await findActiveExamDuties(tx, exam.id))
    .filter((duty) => duty.assistant.department === exam.department && duty.categoryId !== category.id)
  const applicable: ExamDuty[] = []
  const skipped: ApplyBaremResult['skipped'] = []
  for (const duty of duties) {
    try {
      await assertTaskPeriodOpen(duty.id, tx)
    } catch (error) {
      if (!(error instanceof TaskServiceError)) throw error
      skipped.push({ taskId: duty.id, assistantName: duty.assistant.name, reason: error.message })
      continue
    }
    applicable.push(duty)
  }
  const barem = describeBaremImpact(exam.id, category, applicable)
  if (applicable.length && barem.impactToken !== input.impactToken) return { barem }

  const applied: string[] = []
  for (const duty of applicable) {
    await applyPointCorrection(tx, duty, {
      expectedPoints: duty.points,
      points: category.points,
      categoryId: category.id,
      categoryName: category.name,
      requesterName: input.user.name,
    })
    applied.push(duty.id)
  }
  return { applied, skipped }
}

// Turkish case suffix of a time slot, read from its last spoken number ("17:00" → on yedi → 'den / 'ye).
const SUFFIXES: Record<number, [ablative: string, dative: string]> = {
  0: ['dan', 'a'], 1: ['den', 'e'], 2: ['den', 'ye'], 3: ['ten', 'e'], 4: ['ten', 'e'], 5: ['ten', 'e'], 6: ['dan', 'ya'],
  7: ['den', 'ye'], 8: ['den', 'e'], 9: ['dan', 'a'], 10: ['dan', 'a'], 20: ['den', 'ye'], 30: ['dan', 'a'], 40: ['tan', 'a'], 50: ['den', 'ye'],
}
function timeSuffix(timeSlot: string, kind: 0 | 1) {
  const match = timeSlot.match(/(\d{1,2}):(\d{2})\s*$/)
  if (!match) return ''
  const spoken = Number(match[2]) || Number(match[1])
  return `'${SUFFIXES[spoken % 10 || spoken % 60]?.[kind] ?? ''}`
}

// The notice for a new day, time or room; null when only the course name, instructor or notes changed (ADR-0008 madde 5).
function changeMessage(before: LockedExam, after: LockedExam) {
  const name = `${after.courseCode} ${after.courseName}`
  const moved = before.date.getTime() !== after.date.getTime() || before.timeSlot !== after.timeSlot
  const roomChanged = (before.classroom ?? '') !== (after.classroom ?? '')
  const room = `${before.classroom || 'belirtilmemiş'} → ${after.classroom || 'belirtilmemiş'}`
  if (moved) {
    const from = `${examDateLabel(before.date)} ${before.timeSlot}`
    const to = `${examDateLabel(after.date)} ${after.timeSlot}`
    return `${name} sınavı ${from}${timeSuffix(before.timeSlot, 0)} ${to}${timeSuffix(after.timeSlot, 1)} taşındı.${roomChanged ? ` Sınıf: ${room}.` : ''}`
  }
  return roomChanged ? `${name} sınavının sınıfı değişti: ${room}.` : null
}
