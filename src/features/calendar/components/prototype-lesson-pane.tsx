'use client'

// Prototype only: a lesson in the pane is a record like the others (title, kind, when, who); a manager deletes it from
// the ⋯ in the pane's head row, as an exam or a task.

import { RecordGrid, timeRange } from '@/components/design-system/record-grid'
import { EntityLink } from '@/components/entity/entity-link'
import { RecordActions, RecordMenu } from '@/components/design-system/record-container'
import type { LessonDeleteTarget } from '@/features/calendar/components/lesson-delete-dialog'
import { useWeeklySchedule } from '@/features/calendar/queries/use-calendar'

const LESSON_DAYS = ['', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar']

export function LessonPaneBody({ id, department, onDelete }: { id: string; department: string; onDelete?: (lesson: LessonDeleteTarget) => void }) {
  const schedule = useWeeklySchedule(department)
  const entry = schedule.data?.find((row) => row.id === id)
  if (!entry) return null
  return (
    <div className="flex flex-col gap-6">
      <RecordGrid
        title={entry.description}
        fullTitle
        kind="Ders"
        keyRows={[{ label: 'Ne zaman', value: `Her hafta, ${LESSON_DAYS[entry.dayOfWeek]}`, detail: timeRange(entry.timeSlot) }]}
        rows={[{ label: 'Kişi', value: <EntityLink kind="person" id={entry.assistant.id}>{entry.assistant.name}</EntityLink> }]}
      />
      {onDelete && (
        <RecordActions>
          <RecordMenu
            label="Ders işlemleri"
            items={[{ label: 'Dersi sil', danger: true, onSelect: () => onDelete({ id: entry.id, title: entry.description, detail: `${entry.assistant.name}, ${timeRange(entry.timeSlot)}: ${entry.description}` }) }]}
          />
        </RecordActions>
      )}
    </div>
  )
}
