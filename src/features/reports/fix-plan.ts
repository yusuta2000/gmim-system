import { createHash } from 'node:crypto'
import type { FixReport, FixReportTask } from '@/features/reports/exam-supervision-report'

// Turns the check list into concrete, plain-language fix steps. Nothing is applied automatically.

export const FIX_PLAN_SINCE = '2026-09-01'
export type ConfirmedFix = { taskId: string; impactToken: string }
type SetPoints = { type: 'setPoints'; expectedPoints: number; points: number; categoryId: string; categoryName: string }

export type FixAction = ConfirmedFix & {
  assistantName: string
  day: string
  kind: 'duplicate' | 'duplicateDifferentDate' | 'wrongPoints' | 'wrongPointsPending'
  // Not certain enough to apply without a person checking it; the button leaves it unselected.
  needsReview: boolean
  problem: string
  steps: string[]
  // Change to the person's total if the steps are followed and re-added duties are accepted.
  pointChange: number
  // What the "apply" button does for this row.
  fix: { type: 'delete' } | SetPoints
}
export type FixPlan = {
  since: string
  actions: FixAction[]
  people: { assistantName: string; pointChange: number; actions: number }[]
}
type PlannedFixAction = Omit<FixAction, 'fix'> & { fix: { type: 'delete'; keptTaskId: string } | SetPoints }
type PlannedFixes = Omit<FixPlan, 'actions'> & { actions: PlannedFixAction[] }

const label = (task: FixReportTask) => `"${task.description}"`
const longDate = (day: string) => new Date(`${day}T00:00:00Z`).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', timeZone: 'UTC' })
const impactToken = (effect: unknown[]) => createHash('sha256').update(JSON.stringify(effect)).digest('base64url')
const taskImpact = ({ id, assistantId, examId, date, description, status, points, categoryId, categoryName }: FixReportTask) =>
  [id, assistantId, examId, date, description, status, points, categoryId, categoryName]

export function buildFixPlan(report: FixReport, since: string): PlannedFixes {
  const actions: PlannedFixAction[] = []
  const removed = new Set<string>()

  for (const group of report.duplicates.filter((item) => item.day >= since)) {
    const tasks = new Map(group.tasks.map((task) => [task.id, task]))
    for (const { extraTaskId, keptTaskId, courseCode } of group.matches) {
      const task = tasks.get(extraTaskId)
      const kept = tasks.get(keptTaskId)
      if (!task || !kept) continue
      removed.add(task.id)
      const approved = task.status === 'approved'
      const pointChange = approved ? -task.points : 0
      const kind = group.crossDate ? 'duplicateDifferentDate' : 'duplicate'
      actions.push({
        taskId: task.id,
        impactToken: impactToken([kind, group.assistantName, taskImpact(task), kept.id, kept.examId, kept.description, kept.date, courseCode, pointChange]),
        assistantName: group.assistantName,
        day: group.day,
        kind,
        needsReview: group.crossDate,
        problem: group.crossDate
          ? `Aynı sınav iki kez girilmiş olabilir: Görevler ekranından ${label(task)} ${longDate(task.date)} tarihiyle, Takvim'den ${label(kept)} ${longDate(group.day)} tarihiyle girilmiş. Tarihler farklı olduğu için kontrol edin; aynı sınavsa Görevler ekranından girilen fazladır.`
          : `Aynı sınav iki kez girilmiş: ${label(task)}, ${label(kept)} ile aynı sınav.`,
        steps: [
          `Görevler ekranında ${group.assistantName} kişisinin ${label(task)} görevini silin.${approved ? ` ${task.points} puan düşer.` : ' Bu görev henüz onaylanmadığı için puan düşmez; onaylansaydı aynı sınav için ikinci kez puan verilmiş olurdu.'}`,
          `${label(kept)} görevi kalır.`,
        ],
        pointChange,
        fix: { type: 'delete', keptTaskId },
      })
    }
  }

  for (const row of report.mismatches.filter((item) => item.day >= since && !removed.has(item.task.id))) {
    const exam = `${row.exam.courseName || row.exam.courseCode} sınavı`
    const pending = row.task.status !== 'approved'
    const difference = row.suggested.points - row.task.points
    const direction = difference > 0 ? `${difference} puan eksik` : `${-difference} puan fazla`
    const pointChange = pending ? 0 : difference
    const kind = pending ? 'wrongPointsPending' : 'wrongPoints'
    actions.push({
      taskId: row.task.id,
      impactToken: impactToken([kind, row.assistantName, taskImpact(row.task), row.exam, row.suggested, pointChange]),
      assistantName: row.assistantName,
      day: row.day,
      kind,
      problem: `${exam} için ${row.task.points} puan yazılmış; "${row.suggested.name}" baremine göre ${row.suggested.points} puan olmalı (${direction}).`,
      steps: pending
        ? [
            `Görevler ekranında ${row.assistantName} kişisinin ${label(row.task)} görevini silin. Kişi henüz kabul etmediği için puan düşmez.`,
            `Takvim'de ${exam}na tıklayın, "Puan baremi"nden "${row.suggested.name}" seçin ve ${row.assistantName} kişisini yeniden ekleyin. Kabul edince ${row.suggested.points} puan eklenir.`,
          ]
        : [
            `Görevler ekranında ${row.assistantName} kişisinin ${label(row.task)} görevini silin. ${row.task.points} puan düşer.`,
            `Takvim'de ${exam}na tıklayın, "Puan baremi"nden "${row.suggested.name}" seçin ve ${row.assistantName} kişisini yeniden ekleyin. Kabul edince ${row.suggested.points} puan eklenir.`,
          ],
      pointChange,
      needsReview: false,
      fix: { type: 'setPoints', expectedPoints: row.task.points, points: row.suggested.points, categoryId: row.suggested.id, categoryName: row.suggested.name },
    })
  }

  actions.sort((a, b) => a.assistantName.localeCompare(b.assistantName, 'tr') || a.day.localeCompare(b.day))
  const people = new Map<string, { assistantName: string; pointChange: number; actions: number }>()
  for (const action of actions) {
    const entry = people.get(action.assistantName) ?? { assistantName: action.assistantName, pointChange: 0, actions: 0 }
    entry.pointChange += action.pointChange
    entry.actions += 1
    people.set(action.assistantName, entry)
  }
  return { since, actions, people: [...people.values()] }
}
