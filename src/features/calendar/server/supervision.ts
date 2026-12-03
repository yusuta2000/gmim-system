import type { Prisma } from '@prisma/client'
import { sendEmail } from '@/lib/email'
import { asDepartment, recordHref } from '@/lib/record-links'
import { courseCodes, examBaremOptions, isExamRelated, normalizeTr, type BaremCategory, type BaremExam } from '@/features/calendar/barem'

// A supervision duty is an ExamSupervisor row plus an assigned task whose notes carry this marker.
// Points are added only when the assistant accepts the task; rejecting or deleting it frees the slot.
const EXAM_MARKER = '[SINAV] '

export function examMarker(examId: string) {
  return `${EXAM_MARKER}${examId}`
}

export function linkedExamId(notes: string | null) {
  return notes?.match(/\[SINAV\] (\S+)/)?.[1] ?? null
}

type SupervisionExam = { id: string; courseCode: string; courseName: string; date: Date; day: string; timeSlot: string }
type SupervisionAssistant = { id: string; name: string; email: string }

// The barem category the manager chose; without a choice, the best fit for the exam's day/time (never just the first match).
export async function resolveExamCategory(client: Pick<Prisma.TransactionClient, 'pointCategory'>, exam: BaremExam, categoryId?: string | null): Promise<BaremCategory | null> {
  const categories = await client.pointCategory.findMany({ where: { isActive: true }, select: { id: true, name: true, points: true } })
  if (categoryId) return categories.find((category) => category.id === categoryId) ?? null
  return examBaremOptions(categories, exam).options[0] ?? null
}

export type SameDayDuty = { assistantId: string; description: string; hoursWorked: string | null; sameCourse: boolean }

// Exam duties the given people already have on the exam's date (pending or accepted), so a manager can be warned.
// `excludeExamId`: an edited exam's own duties are not "another exam that day".
export async function sameDayExamDuties(client: Pick<Prisma.TransactionClient, 'task'>, exam: { date: Date; courseCode: string }, assistantIds: string[], options: { excludeExamId?: string } = {}): Promise<SameDayDuty[]> {
  if (!assistantIds.length) return []
  const dayStart = new Date(exam.date)
  dayStart.setUTCHours(0, 0, 0, 0)
  const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000)
  const tasks = await client.task.findMany({
    where: { assistantId: { in: assistantIds }, status: { not: 'rejected' }, date: { gte: dayStart, lt: dayEnd } },
    select: { assistantId: true, description: true, hoursWorked: true, notes: true, category: { select: { name: true } } },
  })
  const code = normalizeTr(exam.courseCode).replace(/\s+/g, '')
  return (tasks ?? [])
    .filter((task) => !options.excludeExamId || linkedExamId(task.notes) !== options.excludeExamId)
    .filter((task) => linkedExamId(task.notes) || isExamRelated(task.description) || isExamRelated(task.category?.name))
    .map((task) => ({
      assistantId: task.assistantId,
      description: task.description,
      hoursWorked: task.hoursWorked,
      sameCourse: code.length >= 3 && (courseCodes(task.description).includes(code) || normalizeTr(task.description).replace(/\s+/g, '').includes(code)),
    }))
}

// The confirmation a manager sees before giving someone a second (or third) exam on the same day; null when there is none to give.
// Same course twice is likely a double entry.
export async function sameDayWarning(client: Pick<Prisma.TransactionClient, 'task'>, exam: { date: Date; courseCode: string }, assistant: { id: string; name: string }, options: { excludeExamId?: string } = {}) {
  const duties = await sameDayExamDuties(client, exam, [assistant.id], options)
  if (!duties.length) return null
  const sameCourse = duties.find((duty) => duty.sameCourse)
  const list = duties.map((duty) => `"${duty.description}"${duty.hoursWorked ? ` (${duty.hoursWorked})` : ''}`).join(', ')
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
      source: 'auto_assigned',
      assignedBy: input.actorId,
      notes: examMarker(exam.id),
      assistantId: assistant.id,
      categoryId: category?.id || null,
    },
  })

  const message = `${exam.courseCode} - ${exam.courseName} sınavına gözetmen olarak atandınız. Tarih: ${new Date(exam.date).toLocaleDateString('tr-TR')}, Saat: ${exam.timeSlot}`
  const notification = {
    title: 'Gözetmenlik Ataması - Yanıt Bekleniyor',
    message: `${message}. Görevler ekranından kabul edin veya reddedin.`,
    type: 'exam_assigned',
    assistantId: assistant.id,
    relatedId: exam.id,
  }
  if (!input.deferNotification) await client.notification.create({ data: notification })
  return { message, taskId: task.id, notification }
}

export function mailSupervisor(assistant: SupervisionAssistant, message: string, taskId: string, department: string) {
  return sendEmail(
    assistant.email,
    'Gözetmenlik Ataması',
    `Merhaba ${assistant.name},\n\n${message}\n\nPortalda Görevler ekranından kabul edin veya reddedin. Kabul ettiğinizde puanınız eklenir.`,
    { link: recordHref('task', taskId, asDepartment(department)) },
  )
}
