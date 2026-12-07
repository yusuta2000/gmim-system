import type { Exam, PointCategory, Prisma, Task } from '@prisma/client'
import { db } from '@/lib/db'
import { sendEmail } from '@/lib/email'
import { queueRecordHref } from '@/components/entity/queue-address'
import { asDepartment, QUEUE_PATH, recordHref } from '@/lib/record-links'
import { examIdInNotes, linkedExamId } from '@/features/calendar/server/exam-task'
import { isExamRelated } from '@/features/calendar/barem'
import { lockExamRow } from '@/features/calendar/server/exam-lock'
import type { SessionUser } from '@/lib/auth/session-repository'
import { assertDepartmentAccess } from '@/lib/authorization/department'
import { isManager } from '@/lib/authorization/roles'
import { TaskServiceError } from './errors'
import type { CreateTaskInput } from '@/features/tasks/schemas'
import { appendAcceptanceNote, appendRejectionReason } from '@/features/tasks/task-notes'
import { reviewerSetsPoints } from '@/features/tasks/task-review'
import { formatDay, istanbulDay } from '@/lib/format'

type TaskWithAssistant = Prisma.TaskGetPayload<{ include: { assistant: true; category: true } }>
type TaskTransaction = Prisma.TransactionClient
export type TaskVersion = Pick<Task, 'status' | 'points' | 'categoryId' | 'notes' | 'updatedAt'>
export type ReportTaskVersion = TaskVersion & Pick<Task, 'id' | 'assistantId' | 'date' | 'description' | 'source'> & { categoryName: string | null }
type ExamVersion = Pick<Exam, 'id' | 'updatedAt'>
// Task rows returned to the client carry only what the mails and checks below need; never password columns (ADR-0002).
const responseAssistantSelect = { id: true, name: true, email: true, role: true, department: true } as const

// Mail links carry only the task id and its department (decision 16); no names or points in the URL.
function taskMailLink(task: { id: string; assistant: { department: string } }) {
  return recordHref('task', task.id, asDepartment(task.assistant.department))
}

// The temsilci's mail opens Onaylar on this notification (E1, ADR-0024), still only the id and the department.
function approvalMailLink(task: { id: string; assistant: { department: string } }) {
  const department = asDepartment(task.assistant.department)
  return queueRecordHref(QUEUE_PATH, department ? `department=${department}` : '', task.id)
}

async function getTaskForMutation(client: Pick<TaskTransaction, 'task'>, taskId: string) {
  const task = await client.task.findUnique({
    where: { id: taskId },
    include: { assistant: true, category: true },
  })
  if (!task) {
    throw new TaskServiceError('NOT_FOUND', 'Görev bulunamadı')
  }
  return task
}

function assertTaskDepartment(user: SessionUser, task: TaskWithAssistant) {
  assertDepartmentAccess(user, task.assistant.department as SessionUser['department'])
}

const staleTask = () => new TaskServiceError('CONFLICT', 'Görev bu arada değişmiş; liste yenilenmeli')

function assertTaskVersion(task: TaskVersion, expected: TaskVersion) {
  if (task.status !== expected.status || task.points !== expected.points || task.categoryId !== expected.categoryId ||
      task.notes !== expected.notes || task.updatedAt.getTime() !== expected.updatedAt.getTime()) {
    throw staleTask()
  }
}

async function assertExamVersion(tx: TaskTransaction, examId: string, expectedExam: ExamVersion) {
  const exam = await tx.exam.findUnique({ where: { id: examId }, select: { updatedAt: true } })
  if (expectedExam.id !== examId || !exam || exam.updatedAt.getTime() !== expectedExam.updatedAt.getTime()) throw staleTask()
}

async function readTaskUnderExamLock(tx: TaskTransaction, task: TaskWithAssistant, expectedExam?: ExamVersion) {
  const linkedId = linkedExamId(task)
  const examId = linkedId ?? expectedExam?.id
  if (!examId) return task
  await lockExamRow(tx, examId)
  if (expectedExam) await assertExamVersion(tx, examId, expectedExam)
  const current = await getTaskForMutation(tx, task.id)
  if (linkedExamId(current) !== linkedId || current.assistantId !== task.assistantId ||
      current.assistant.department !== task.assistant.department) throw staleTask()
  assertTaskVersion(current, task)
  return current
}

function approvedPoints(task: Pick<Task, 'status' | 'points'>) {
  return task.status === 'approved' && task.points > 0 ? task.points : 0
}

export async function assertTaskPeriodOpen(taskId: string, tx: TaskTransaction) {
  const hasPeriodColumn = await tx.$queryRaw<Array<{ exists: boolean }>>`
    SELECT EXISTS (
      SELECT 1
      FROM information_schema.columns
      WHERE table_name = 'Task' AND column_name = 'periodId'
    ) AS "exists"
  `
  if (!hasPeriodColumn[0]?.exists) return

  const rows = await tx.$queryRaw<Array<{ status: string | null }>>`
    SELECT p.status
    FROM "Task" t
    LEFT JOIN "AcademicPeriod" p ON p.id = t."periodId"
    WHERE t.id = ${taskId}
    LIMIT 1
  `
  if (rows[0]?.status === 'closed') {
    throw new TaskServiceError('CONFLICT', 'Kapalı dönemde görev değişikliği yapılamaz')
  }
}

type TaskActor = SessionUser & { name?: string }

async function actorDisplayName(tx: Pick<TaskTransaction, 'researchAssistant'>, actor: TaskActor) {
  if (actor.name?.trim()) return actor.name.trim()
  const row = await tx.researchAssistant.findUnique({ where: { id: actor.id }, select: { name: true } })
  return row?.name?.trim() || 'Temsilci'
}

export async function createTask(input: { actor: TaskActor; data: CreateTaskInput }) {
  const created = await db.$transaction(async (tx) => {
    const assistant = await tx.researchAssistant.findUnique({ where: { id: input.data.assistantId } })
    if (!assistant) throw new TaskServiceError('NOT_FOUND', 'Kullanıcı bulunamadı')

    assertDepartmentAccess(input.actor, assistant.department as SessionUser['department'])
    const manager = isManager(input.actor)
    const directAccept = input.data.kind === 'accepted'
    if (!manager && assistant.id !== input.actor.id) {
      throw new TaskServiceError('FORBIDDEN', 'Başka bir kullanıcı adına görev bildirilemez')
    }
    if (!manager && directAccept) {
      throw new TaskServiceError('FORBIDDEN', 'Görevi doğrudan onaylama yetkiniz yok')
    }
    if (manager && directAccept && assistant.id === input.actor.id) {
      throw new TaskServiceError('FORBIDDEN', 'Kendi göreviniz doğrudan onaylanamaz; onaya göndermelisiniz')
    }

    const category = input.data.categoryId
      ? await tx.pointCategory.findUnique({ where: { id: input.data.categoryId } })
      : null
    if (input.data.categoryId && (!category || !category.isActive)) {
      throw new TaskServiceError('BAD_REQUEST', 'Geçerli ve aktif bir kategori seçin')
    }

    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${assistant.id}))`
    const maxTask = await tx.task.findFirst({
      where: { assistantId: assistant.id },
      orderBy: { number: 'desc' },
      select: { number: true },
    })

    const assigning = manager && input.data.kind !== 'report' && !directAccept
    const status = directAccept ? 'approved' : assigning ? 'assigned' : 'pending'
    const points = category?.points ?? input.data.points
    const actorName = directAccept ? await actorDisplayName(tx, input.actor) : null
    const notes = directAccept
      ? appendAcceptanceNote(input.data.notes || null, actorName!, formatDay(istanbulDay(), 'list'))
      : (input.data.notes || null)
    const task = await tx.task.create({
      data: {
        number: (maxTask?.number || 0) + 1,
        description: input.data.description,
        hoursWorked: input.data.hoursWorked || null,
        date: new Date(`${input.data.date}T00:00:00.000Z`),
        points,
        status,
        source: directAccept || assigning ? 'temsilci_assigned' : 'external',
        notes,
        assignedBy: manager ? input.actor.id : null,
        assistantId: assistant.id,
        categoryId: category?.id || null,
      },
      include: { assistant: { select: responseAssistantSelect }, category: true },
    })

    if (directAccept) {
      if (points > 0) {
        await tx.researchAssistant.update({
          where: { id: assistant.id },
          data: { totalPoints: { increment: points } },
        })
      }
      await tx.notification.create({
        data: {
          title: 'Görev Kabul Edildi',
          message: `${actorName} "${task.description}" görevini kabul edildi olarak kaydetti.${points > 0 ? ` +${points} puan eklendi.` : ''}`,
          type: 'success',
          assistantId: assistant.id,
          relatedId: task.id,
        },
      })
    } else if (status === 'pending') {
      const managers = await tx.researchAssistant.findMany({
        where: {
          isActive: true,
          OR: [
            { role: { in: ['admin', 'baskan'] }, department: assistant.department },
            { role: 'dekan' },
          ],
        },
        select: { id: true },
      })
      await Promise.all(managers.map((recipient) => tx.notification.create({
        data: {
          title: 'Onay Bekleyen Görev',
          message: `${assistant.name} yeni görev gönderdi: "${task.description}". Puan: ${points || 'Belirsiz'}`,
          type: 'task_pending',
          assistantId: recipient.id,
          relatedId: task.id,
        },
      })))
      await tx.notification.create({
        data: {
          title: 'Görev Gönderildi',
          message: `"${task.description}" göreviniz temsilci onayına gönderildi.`,
          type: 'info',
          assistantId: assistant.id,
          relatedId: task.id,
        },
      })
    } else {
      await tx.notification.create({
        data: {
          title: 'Yeni Görev Atandı - Yanıt Bekleniyor',
          message: `"${task.description}" görevi size atandı. Puan: ${points}.`,
          type: 'task_assigned',
          assistantId: assistant.id,
          relatedId: task.id,
        },
      })
    }

    return task
  })

  // Hocalar (başkan/dekan) are not mailed.
  if (created.status === 'assigned' && !['baskan', 'dekan'].includes(created.assistant.role)) {
    await sendEmail(
      created.assistant.email,
      'Size yeni görev atandı',
      `Merhaba ${created.assistant.name},\n\n"${created.description}" görevi size atandı (${created.points} puan). Portala girip Görevler ekranından kabul edebilir veya reddedebilirsiniz.`,
      { link: taskMailLink(created) },
    )
  }
  if (created.status === 'pending') {
    const temsilciler = await db.researchAssistant.findMany({
      where: { isActive: true, role: 'admin', department: created.assistant.department },
      select: { email: true },
    })
    const points = created.points === 0 && !created.categoryId ? 'Puanı temsilci belirleyecek' : `${created.points} puan`
    await sendEmail(
      temsilciler.map((temsilci) => temsilci.email),
      `Onay bekleyen görev: ${created.assistant.name}`,
      `${created.assistant.name} onayınıza bir görev gönderdi.\n\nGörev: ${created.description}${created.hoursWorked ? `\nÇalışma süresi: ${created.hoursWorked}` : ''}\nPuan: ${points}\n\nPortalda Onaylar ekranından onaylayabilir veya reddedebilirsiniz.`,
      { link: approvalMailLink(created) },
    )
  }
  return created
}

export async function approveTask(input: {
  taskId: string
  action: 'approve' | 'reject'
  points?: number // reviewer may set or correct the points when approving
  rejectionReason?: string
  reviewer: SessionUser
}) {
  const [reviewed] = await reviewTasks({
    taskIds: [input.taskId],
    action: input.action,
    points: input.points === undefined ? undefined : { [input.taskId]: input.points },
    rejectionReason: input.rejectionReason,
    reviewer: input.reviewer,
  })
  return reviewed
}

// Onaylar's decision on one or more pending tasks (D4). All or nothing: every task is read and checked (department,
// open period, still pending, required points) before the first write, and the writes run in one transaction, so one bad id leaves
// every task as it was. A reject keeps its reason in the task notes (decision 15) and tells the person why.
export async function reviewTasks(input: {
  taskIds: string[]
  action: 'approve' | 'reject'
  points?: Record<string, number> // reviewer may set or correct the points when approving, per task
  rejectionReason?: string
  reviewer: SessionUser
}) {
  if (!isManager(input.reviewer)) {
    throw new TaskServiceError('FORBIDDEN', 'FORBIDDEN')
  }
  if (!['approve', 'reject'].includes(input.action)) {
    throw new TaskServiceError('BAD_REQUEST', 'Geçersiz işlem')
  }
  const reason = input.rejectionReason?.trim()
  if (input.action === 'reject' && !reason) {
    throw new TaskServiceError('BAD_REQUEST', 'Reddetmek için bir gerekçe yazın')
  }
  const taskIds = [...new Set(input.taskIds)]

  const reviewed = await db.$transaction(async (tx) => {
    const tasks: { task: TaskWithAssistant; reviewerPoints?: number }[] = []
    for (const taskId of taskIds) {
      const task = await getTaskForMutation(tx, taskId)
      assertTaskDepartment(input.reviewer, task)
      await assertTaskPeriodOpen(taskId, tx)
      if (task.status !== 'pending') throw new TaskServiceError('CONFLICT', 'Bu görev zaten işlenmiş')
      const reviewerPoints = input.action === 'approve' && input.points && Object.hasOwn(input.points, task.id)
        ? input.points[task.id]
        : undefined
      if (input.action === 'approve' && reviewerPoints === undefined && reviewerSetsPoints(task)) {
        throw new TaskServiceError('BAD_REQUEST', 'Bu görevi onaylamak için puan girin')
      }
      tasks.push({ task, reviewerPoints })
    }

    const results: Prisma.TaskGetPayload<{ include: { assistant: { select: typeof responseAssistantSelect }; category: true } }>[] = []
    for (const { task, reviewerPoints } of tasks) {
      const newStatus = input.action === 'approve' ? 'approved' : 'rejected'
      // Keep a concurrent correction if it still allows approval as-is. An explicit override must use the score and category read above.
      const approvalPointsCondition: Prisma.TaskWhereInput = reviewerPoints === undefined
        ? { OR: [{ points: { not: 0 } }, { categoryId: { not: null } }] }
        : { points: task.points, categoryId: task.categoryId }
      const updated = await tx.task.updateMany({
        where: { id: task.id, status: 'pending', ...(input.action === 'approve' ? approvalPointsCondition : {}) },
        data: {
          status: newStatus,
          assignedBy: input.reviewer.id,
          ...(reviewerPoints !== undefined ? { points: reviewerPoints } : {}),
          ...(input.action === 'reject' ? { notes: appendRejectionReason(task.notes, reason!) } : {}),
        },
      })
      // A concurrent review or correction can make the update miss; the transaction rolls every write back.
      if (updated.count !== 1) {
        if (input.action === 'approve') throw staleTask()
        throw new TaskServiceError('CONFLICT', 'Bu görev zaten işlenmiş')
      }

      // A pending task correction may have committed before the update locked this row.
      const reviewedTask = await tx.task.findUniqueOrThrow({
        where: { id: task.id },
        include: { assistant: { select: responseAssistantSelect }, category: true },
      })
      const points = reviewedTask.points
      if (input.action === 'approve' && points > 0) {
        await tx.researchAssistant.update({
          where: { id: task.assistantId },
          data: { totalPoints: { increment: points } },
        })
      }

      await tx.notification.create({
        data: {
          title: input.action === 'approve' ? 'Görev Onaylandı' : 'Görev Reddedildi',
          message: input.action === 'approve'
            ? `"${task.description}" göreviniz onaylandı. +${points} puan eklendi.`
            : `"${task.description}" göreviniz reddedildi. Gerekçe: ${reason}`,
          type: input.action === 'approve' ? 'success' : 'warning',
          assistantId: task.assistantId,
          relatedId: task.id,
        },
      })

      results.push(reviewedTask)
    }
    return results
  // About six queries per task: a full batch (25) needs more than Prisma's default five seconds on the remote database.
  }, { maxWait: 5000, timeout: 20000 })

  // Mails go one after another after the commit (B3): a failed mail never undoes an approval.
  if (input.action === 'approve') {
    for (const task of reviewed) {
      if (['baskan', 'dekan'].includes(task.assistant.role)) continue
      await sendEmail(
        task.assistant.email,
        'Göreviniz onaylandı',
        `Merhaba ${task.assistant.name},\n\n"${task.description}" göreviniz onaylandı. +${task.points} puan eklendi.`,
        { link: taskMailLink(task) },
      )
    }
  }
  return reviewed
}

export async function respondToTask(input: {
  taskId: string
  action: 'accept' | 'reject'
  rejectionReason?: string
  responder: TaskActor
}) {
  if (!['accept', 'reject'].includes(input.action)) {
    throw new TaskServiceError('BAD_REQUEST', 'Geçersiz işlem')
  }
  const rejectionReason = input.rejectionReason?.trim()
  if (input.action === 'reject' && !rejectionReason) {
    throw new TaskServiceError('BAD_REQUEST', 'Görevi reddetmek için bir sebep yazın')
  }
  if (rejectionReason && rejectionReason.length > 500) {
    throw new TaskServiceError('BAD_REQUEST', 'Ret sebebi en fazla 500 karakter olabilir')
  }

  const { responded, mail } = await db.$transaction(async (tx) => {
    const before = await getTaskForMutation(tx, input.taskId)
    const own = before.assistantId === input.responder.id
    const onBehalf = !own && isManager(input.responder)
    if (!own && !onBehalf) {
      throw new TaskServiceError('FORBIDDEN', 'Bu göreve yanıt verme yetkiniz yok')
    }
    if (onBehalf) {
      assertTaskDepartment(input.responder, before)
    }
    const task = await readTaskUnderExamLock(tx, before)
    const examId = linkedExamId(task)
    await assertTaskPeriodOpen(input.taskId, tx)

    const actorName = onBehalf ? await actorDisplayName(tx, input.responder) : null
    const today = onBehalf ? formatDay(istanbulDay(), 'list') : null
    const nextNotes = input.action === 'reject'
      ? appendRejectionReason(task.notes, onBehalf ? `${rejectionReason!} (Kaydeden: ${actorName!}, ${today!})` : rejectionReason!)
      : onBehalf
        ? appendAcceptanceNote(task.notes, actorName!, today!)
        : undefined

    const newStatus = input.action === 'accept' ? 'approved' : 'rejected'
    const updated = await tx.task.updateMany({
      where: { id: input.taskId, assistantId: task.assistantId, status: 'assigned', points: task.points },
      data: {
        status: newStatus,
        ...(nextNotes !== undefined ? { notes: nextNotes } : {}),
      },
    })
    if (updated.count !== 1) {
      throw new TaskServiceError('CONFLICT', 'Bu görev zaten yanıtlanmış')
    }
    if (input.action === 'reject' && examId) {
      await tx.examSupervisor.deleteMany({ where: { examId, assistantId: task.assistantId } })
    }

    if (input.action === 'accept' && task.points > 0) {
      await tx.researchAssistant.update({
        where: { id: task.assistantId },
        data: { totalPoints: { increment: task.points } },
      })
    }

    const responded = await tx.task.findUniqueOrThrow({
      where: { id: input.taskId },
      select: { id: true, points: true, assistant: { select: { department: true } } },
    })

    if (onBehalf) {
      await tx.notification.create({
        data: {
          title: input.action === 'accept' ? 'Görev Kabul Edildi' : 'Görev Reddedildi',
          message: input.action === 'accept'
            ? `${actorName} "${task.description}" görevini kabul edildi olarak kaydetti.${task.points > 0 ? ` +${task.points} puan eklendi.` : ''}`
            : `${actorName} "${task.description}" görevinizi reddedildi olarak kaydetti. Sebep: ${rejectionReason}.`,
          type: input.action === 'accept' ? 'success' : 'warning',
          assistantId: task.assistantId,
          relatedId: task.id,
        },
      })
      return { responded, mail: null }
    }

    const managers = await tx.researchAssistant.findMany({
      where: {
        isActive: true,
        OR: [
          { role: { in: ['admin', 'baskan'] }, department: task.assistant.department },
          { role: 'dekan' },
        ],
      },
    })
    const title = input.action === 'accept' ? 'Görev Kabul Edildi' : 'Görev Reddedildi'
    const message = input.action === 'accept'
      ? `${task.assistant.name} "${task.description}" görevini kabul etti. ${task.points} puan eklendi.`
      : `${task.assistant.name} "${task.description}" görevini reddetti. Sebep: ${rejectionReason}. Başka bir araştırma görevlisine atanabilir.`
    await Promise.all(managers.map((manager) => tx.notification.create({
      data: {
        title,
        message,
        type: input.action === 'accept' ? 'task_accepted' : 'task_rejected',
        assistantId: manager.id,
        relatedId: task.id,
      },
    })))
    return {
      responded,
      mail: {
        to: managers.filter((manager) => manager.role === 'admin').map((manager) => manager.email),
        subject: title,
        text: message,
      },
    }
  })

  if (mail) {
    await sendEmail(mail.to, mail.subject, mail.text, { link: taskMailLink(responded) })
  }
  return responded
}

function assertReportTaskIdentity(task: TaskWithAssistant, expected: ReportTaskVersion, requester: SessionUser) {
  if (task.id !== expected.id || task.assistantId !== expected.assistantId || task.assistant.department !== requester.department ||
      task.source !== expected.source || task.description !== expected.description || task.date.getTime() !== expected.date.getTime()) throw staleTask()
}

function lockReportCategories(tx: TaskTransaction, firstId: string | null, secondId: string | null) {
  return tx.$queryRaw<Pick<PointCategory, 'id' | 'name' | 'points' | 'isActive'>[]>`
    SELECT id, name, points, "isActive" FROM "PointCategory"
    WHERE id IN (${firstId}, ${secondId}) ORDER BY id FOR SHARE
  `
}

type ReportDuplicate = { task: ReportTaskVersion; keptTask: ReportTaskVersion; exams: ExamVersion[] }

async function readReportDuplicate(tx: TaskTransaction, duplicate: ReportDuplicate, requester: SessionUser) {
  for (const exam of duplicate.exams.toSorted((a, b) => a.id.localeCompare(b.id))) {
    await lockExamRow(tx, exam.id)
    await assertExamVersion(tx, exam.id, exam)
  }
  // The retained task must keep matching until the deletion commits, including when either task is manually edited.
  const { task: expected, keptTask } = duplicate
  const categories = await lockReportCategories(tx, expected.categoryId, keptTask.categoryId)
  await tx.$queryRaw`SELECT id FROM "Task" WHERE id IN (${expected.id}, ${keptTask.id}) ORDER BY id FOR UPDATE`
  const task = await getTaskForMutation(tx, expected.id)
  const kept = await tx.task.findUnique({ where: { id: keptTask.id }, include: { assistant: true, category: true } })
  if (!kept) throw new TaskServiceError('CONFLICT', 'Kalacak görev artık bulunamıyor')

  for (const [current, version] of [[task, expected], [kept, keptTask]] as const) {
    assertReportTaskIdentity(current, version, requester)
    assertTaskVersion(current, version)
    const categoryName = categories.find((category) => category.id === current.categoryId)?.name ?? null
    if (categoryName !== version.categoryName ||
        !(examIdInNotes(current.notes) || isExamRelated(current.description) || isExamRelated(categoryName))) throw staleTask()
  }
  if (kept.assistantId !== task.assistantId) throw staleTask()
  return { task, kept }
}

export async function deleteTask(input: { taskId: string; requester: SessionUser; reportDuplicate?: ReportDuplicate }) {
  if (!isManager(input.requester)) {
    throw new TaskServiceError('FORBIDDEN', 'FORBIDDEN')
  }

  await db.$transaction(async (tx) => {
    const report = input.reportDuplicate ? await readReportDuplicate(tx, input.reportDuplicate, input.requester) : null
    const before = report?.task ?? await getTaskForMutation(tx, input.taskId)
    assertTaskDepartment(input.requester, before)
    const task = report ? before : await readTaskUnderExamLock(tx, before)
    await assertTaskPeriodOpen(task.id, tx)

    const { pointsRemoved } = await deleteTaskRow(tx, task, report ? linkedExamId(report.kept) : null)

    await tx.notification.create({
      data: {
        title: 'Görev Silindi',
        message: `"${task.description}" göreviniz temsilci tarafından silindi. ${pointsRemoved > 0 ? `${pointsRemoved} puan düşürüldü.` : ''}`,
        type: 'warning',
        assistantId: task.assistantId,
        relatedId: null,
      },
    })
  })
}

// Deletes a task read earlier in this transaction (department and period already checked by the caller). The delete is
// conditional on the status and points that were read, so a concurrent accept cannot leave the total wrong (spec 3.0).
// A live supervision duty also frees its exam slot; an old rejected one does not, since the person may have been re-added.
export async function deleteTaskRow(tx: TaskTransaction, task: Pick<Task, 'id' | 'assistantId' | 'status' | 'points' | 'source' | 'notes'>, keptExamId: string | null = null) {
  const deleted = await tx.task.deleteMany({ where: { id: task.id, status: task.status, points: task.points } })
  if (deleted.count !== 1) {
    throw new TaskServiceError('CONFLICT', 'Görev bu arada değişmiş; liste yenilenmeli')
  }
  const pointsRemoved = approvedPoints(task)
  if (pointsRemoved > 0) {
    await tx.researchAssistant.update({
      where: { id: task.assistantId },
      data: { totalPoints: { decrement: pointsRemoved } },
    })
  }
  const examId = linkedExamId(task)
  if (examId && examId !== keptExamId && task.status !== 'rejected') {
    await tx.examSupervisor.deleteMany({ where: { examId, assistantId: task.assistantId } })
  }
  return { pointsRemoved }
}

// Corrects the points/barem of a supervision task found wrong by the fix plan. Approved tasks move the person's total by the difference.
export async function correctTaskPoints(input: {
  taskId: string
  expectedTask: ReportTaskVersion
  expectedExam: ExamVersion
  expectedPoints: number
  points: number
  categoryId: string
  categoryName: string
  requester: SessionUser & { name: string }
}) {
  if (!isManager(input.requester)) {
    throw new TaskServiceError('FORBIDDEN', 'FORBIDDEN')
  }

  await db.$transaction(async (tx) => {
    const before = await getTaskForMutation(tx, input.taskId)
    assertReportTaskIdentity(before, input.expectedTask, input.requester)
    assertTaskVersion(before, input.expectedTask)
    const task = await readTaskUnderExamLock(tx, before, input.expectedExam)
    assertReportTaskIdentity(task, input.expectedTask, input.requester)
    await assertTaskPeriodOpen(input.taskId, tx)

    const categories = await lockReportCategories(tx, input.categoryId, task.categoryId)
    const category = categories.find((item) => item.id === input.categoryId)
    const previousName = categories.find((item) => item.id === task.categoryId)?.name ?? null
    if (!category?.isActive || category.name !== input.categoryName || category.points !== input.points ||
        previousName !== input.expectedTask.categoryName) {
      throw new TaskServiceError('CONFLICT', 'Barem bu arada değişmiş, düzeltmeyi yeniden onaylayın')
    }
    await applyPointCorrection(tx, task, { expectedPoints: input.expectedPoints, points: category.points, categoryId: category.id, categoryName: category.name, requesterName: input.requester.name })
  })
}

// The write half of correctTaskPoints, for a task read in this transaction (department and period already checked by the
// caller): conditional on the task version read, it moves an approved task's total by the difference and tells the person.
export async function applyPointCorrection(
  tx: TaskTransaction,
  task: TaskVersion & Pick<Task, 'id' | 'assistantId' | 'description'>,
  input: { expectedPoints: number; points: number; categoryId: string | null; categoryName: string; requesterName: string },
) {
  if (!['approved', 'assigned', 'pending'].includes(task.status) || task.points !== input.expectedPoints) {
    throw new TaskServiceError('CONFLICT', 'Görev bu arada değişmiş; liste yenilenmeli')
  }

  const today = formatDay(istanbulDay(), 'list')
  const note = `Puan düzeltmesi (${today}, ${input.requesterName}): ${task.points} → ${input.points} puan, barem: ${input.categoryName}`
  const updated = await tx.task.updateMany({
    where: { id: task.id, points: input.expectedPoints, status: task.status, categoryId: task.categoryId, notes: task.notes, updatedAt: task.updatedAt },
    data: { points: input.points, categoryId: input.categoryId, notes: task.notes ? `${task.notes}\n\n${note}` : note },
  })
  if (updated.count !== 1) {
    throw new TaskServiceError('CONFLICT', 'Görev bu arada değişmiş; liste yenilenmeli')
  }

  const difference = input.points - task.points
  if (task.status === 'approved' && difference !== 0) {
    await tx.researchAssistant.update({
      where: { id: task.assistantId },
      data: { totalPoints: { increment: difference } },
    })
  }

  await tx.notification.create({
    data: {
      title: 'Puan Düzeltildi',
      message: `"${task.description}" görevinizin puanı baremine göre ${task.points} puandan ${input.points} puana düzeltildi (${input.categoryName}).${task.status === 'approved' ? '' : ' Görevi kabul ettiğinizde bu puan eklenecek.'}`,
      type: 'warning',
      assistantId: task.assistantId,
      relatedId: task.id,
    },
  })
}
