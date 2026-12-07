import type { Prisma } from '@prisma/client'
import { sendEmail } from '@/lib/email'
import { formatDay, formatWeekdayShort } from '@/lib/format'
import { asDepartment, recordHref } from '@/lib/record-links'
import { courseCodes, examBaremOptions, isExamRelated, normalizeTr, type BaremCategory, type BaremExam } from '@/features/calendar/barem'
import { examDayRange } from '@/features/calendar/exam-date'
import { EXAM_TASK_SOURCE, linkedExamId, linkedExamTasksWhere, examMarker } from './exam-task'

export { examMarker } from './exam-task'

type SupervisionExam = { id: string; courseCode: string; courseName: string; date: Date; day: string; timeSlot: string }
type SupervisionAssistant = { id: string; name: string; email: string }

// The barem category the manager chose; without a choice, the best fit for the exam's day/time (never just the first match).
export async function resolveExamCategory(client: Pick<Prisma.TransactionClient, 'pointCategory'>, exam: BaremExam, categoryId?: string | null): Promise<BaremCategory | null> {
  const categories = await client.pointCategory.findMany({ where: { isActive: true }, select: { id: true, name: true, points: true } })
  if (categoryId) return categories.find((category) => category.id === categoryId) ?? null
  return examBaremOptions(categories, exam).options[0] ?? null
}

type SameDayDuty = { assistantId: string; description: string; timeSlot: string | null; sameCourse: boolean }
type DutyTarget = Pick<SupervisionExam, 'id' | 'date' | 'courseCode'> & { department: string }
type DutyReader = Pick<Prisma.TransactionClient, 'exam' | 'task'>

// Find same-day supervision using live exam dates and times, with task dates and times for duties without a live exam.
export async function sameDayExamDuties(client: DutyReader, exam: DutyTarget, assistantIds: string[]): Promise<SameDayDuty[]> {
  if (!assistantIds.length) return []
  const date = examDayRange(exam.date)
  const assistantId = { in: assistantIds }
  const exams = await client.exam.findMany({
    where: { department: exam.department, date, id: { not: exam.id } },
    select: { id: true, courseCode: true, courseName: true, timeSlot: true, supervisors: { where: { assistantId }, select: { assistantId: true } } },
  })
  const examsById = new Map(exams.filter((other) => other.id !== exam.id).map((other) => [other.id, other]))
  const examIds = [...examsById.keys()]
  const tasks = await client.task.findMany({
    where: {
      assistantId,
      assistant: { department: exam.department },
      OR: [{ date, status: { not: 'rejected' } }, ...(examIds.length ? [linkedExamTasksWhere(examIds)] : [])],
    },
    select: { assistantId: true, description: true, hoursWorked: true, source: true, status: true, notes: true, category: { select: { name: true } } },
  })
  const otherIds = [...new Set(tasks.flatMap((task) => {
    const id = linkedExamId(task)
    return id && id !== exam.id && !examsById.has(id) ? [id] : []
  }))]
  // A linked exam missing from the day query may still exist on another day or in another department.
  const elsewhere = new Set(otherIds.length
    ? (await client.exam.findMany({ where: { id: { in: otherIds } }, select: { id: true } })).map(({ id }) => id)
    : [])
  const code = normalizeTr(exam.courseCode).replace(/\s+/g, '')
  const duties: SameDayDuty[] = []
  const assigned = new Map<string, SameDayDuty>()
  const rejected = new Set<string>()
  for (const task of tasks) {
    const examId = linkedExamId(task)
    if (examId && (examId === exam.id || elsewhere.has(examId))) continue
    const assignment = examId ? JSON.stringify([task.assistantId, examId]) : null
    if (task.status === 'rejected') {
      if (assignment) rejected.add(assignment)
      continue
    }
    const other = examId ? examsById.get(examId) : undefined
    if (other && assignment) {
      assigned.set(assignment, examDuty(other, task.assistantId, code))
    } else if (examId || isExamRelated(task.description) || isExamRelated(task.category?.name)) {
      const { assistantId, description, hoursWorked } = task
      const duty = {
        assistantId,
        description,
        timeSlot: hoursWorked,
        sameCourse: code.length >= 3 && (courseCodes(description).includes(code) || normalizeTr(description).replace(/\s+/g, '').includes(code)),
      }
      if (assignment) assigned.set(assignment, duty)
      else duties.push(duty)
    }
  }
  for (const other of examsById.values()) {
    for (const { assistantId } of other.supervisors) {
      const assignment = JSON.stringify([assistantId, other.id])
      if (!assigned.has(assignment) && !rejected.has(assignment)) assigned.set(assignment, examDuty(other, assistantId, code))
    }
  }
  return [...duties, ...assigned.values()]
}

function examDuty(exam: Pick<SupervisionExam, 'courseCode' | 'courseName' | 'timeSlot'>, assistantId: string, code: string): SameDayDuty {
  return {
    assistantId,
    description: `Gözetmenlik: ${exam.courseCode} - ${exam.courseName}`,
    timeSlot: exam.timeSlot,
    sameCourse: Boolean(code) && normalizeTr(exam.courseCode).replace(/\s+/g, '') === code,
  }
}

// The confirmation a manager sees before giving someone a second (or third) exam on the same day; null when there is none to give.
// Same course twice is likely a double entry.
export async function sameDayWarning(client: DutyReader, exam: DutyTarget, assistant: { id: string; name: string }) {
  const duties = await sameDayExamDuties(client, exam, [assistant.id])
  if (!duties.length) return null
  const sameCourse = duties.find((duty) => duty.sameCourse)
  const list = duties.map((duty) => `"${duty.description}"${duty.timeSlot ? ` (${duty.timeSlot})` : ''}`).join(', ')
  const message = sameCourse
    ? `${assistant.name} bu gün ${exam.courseCode} için zaten bir görev almış: "${sameCourse.description}". Aynı sınav iki kez puanlanabilir. Yine de atansın mı?`
    : `Bu, ${assistant.name} için bu günün ${duties.length + 1}. sınavı olacak (mevcut: ${list}). Yine de atansın mı?`
  return { message, sameCourse: Boolean(sameCourse) }
}

// `deferNotification`: the caller writes the returned notification itself (one createMany for a whole batch).
export async function addSupervisor(client: Prisma.TransactionClient, input: { exam: SupervisionExam; assistant: SupervisionAssistant; actorId: string; category: BaremCategory | null; deferNotification?: boolean }) {
  const { exam, assistant, category } = input
  await client.examSupervisor.create({ data: { examId: exam.id, assistantId: assistant.id } })
  const maxTask = await client.task.findFirst({
    where: { assistantId: assistant.id },
    orderBy: { number: 'desc' },
    select: { number: true },
  })
  const task = await client.task.create({
    data: {
      number: (maxTask?.number || 0) + 1,
      description: `Gözetmenlik: ${exam.courseCode} - ${exam.courseName}`,
      hoursWorked: exam.timeSlot,
      date: exam.date,
      points: category?.points ?? 4,
      status: 'assigned',
      source: EXAM_TASK_SOURCE,
      assignedBy: input.actorId,
      notes: examMarker(exam.id),
      assistantId: assistant.id,
      categoryId: category?.id || null,
    },
  })

  // The one exam date format (DESIGN.md "Tarih tek biçim"): "11 Ara 2026 Cum". The mail subject names the work and its time.
  const day = `${formatDay(exam.date, 'list')} ${formatWeekdayShort(exam.date)}`
  const message = `${exam.courseCode} - ${exam.courseName} sınavına gözetmen olarak atandınız. Tarih: ${day}, Saat: ${exam.timeSlot}`
  const subject = `Gözetmenlik: ${exam.courseCode}, ${day} ${exam.timeSlot}`
  const notification = {
    title: 'Gözetmenlik Ataması - Yanıt Bekleniyor',
    message: `${message}. Görevler ekranından kabul edin veya reddedin.`,
    type: 'exam_assigned',
    assistantId: assistant.id,
    relatedId: exam.id,
  }
  if (!input.deferNotification) await client.notification.create({ data: notification })
  return { message, subject, taskId: task.id, notification }
}

export function mailSupervisor(assistant: SupervisionAssistant, mail: { subject: string; message: string }, taskId: string, department: string) {
  return sendEmail(
    assistant.email,
    mail.subject,
    `Merhaba ${assistant.name},\n\n${mail.message}\n\nPortalda Görevler ekranından kabul edin veya reddedin. Kabul ettiğinizde puanınız eklenir.`,
    { link: recordHref('task', taskId, asDepartment(department)), linkLabel: 'Görevi aç' },
  )
}
