'use client'

import { cloneElement, useState, type ReactElement } from 'react'
import { DecisionDialog, Menu, useDesktopPointer, type MenuItem } from '@/components/design-system'
import type { ExamFormInitial } from '@/features/calendar/components/exam-form'
import type { CalendarExam } from '@/features/calendar/types'
import { formatDay } from '@/lib/format'

export type CellAddMenuProps = {
  personId: string
  personName: string
  day: string
  startTime?: string
  endTime?: string
  exams: readonly CalendarExam[]
  trigger: ReactElement<{ onClick?: () => void }>
  align?: 'start' | 'end'
  onCreateTask: (assigneeId: string, day: string) => void
  onAssignSupervisor: (exam: CalendarExam, assigneeId: string) => void
  onCreateExam: (initial: ExamFormInitial) => void
}

type CellAction = {
  key: string
  label: string
  onSelect: () => void
}

// Hücreden ekleme menüsü (E5-07): masaüstünde açılır menü (`Menu`), telefonda/dokunmatikte alttan sayfa (`DecisionDialog`).
export function CellAddMenu({
  personId,
  personName,
  day,
  startTime,
  endTime,
  exams,
  trigger,
  align = 'start',
  onCreateTask,
  onAssignSupervisor,
  onCreateExam,
}: CellAddMenuProps) {
  const [sheetOpen, setSheetOpen] = useState(false)
  const desktop = useDesktopPointer() === true
  const heading = `${personName}, ${formatDay(day, 'dayMonth')}`
  const examInitial: ExamFormInitial = startTime && endTime
    ? { date: day, startTime, endTime }
    : { date: day }

  const actions: CellAction[] = [
    { key: 'task', label: 'Görev oluştur', onSelect: () => onCreateTask(personId, day) },
    ...exams.map((exam) => ({
      key: `supervisor:${exam.id}`,
      label: `Gözetmen ata: ${exam.courseCode}`,
      onSelect: () => onAssignSupervisor(exam, personId),
    })),
    { key: 'exam', label: 'Sınav ekle', onSelect: () => onCreateExam(examInitial) },
  ]

  if (desktop) {
    const items: MenuItem[] = actions.map((action) => ({
      key: action.key,
      label: action.label,
      onSelect: action.onSelect,
    }))
    return <Menu title={heading} align={align} trigger={trigger} items={items} />
  }

  return (
    <>
      {cloneElement(trigger, {
        onClick: () => setSheetOpen(true),
      })}
      <DecisionDialog open={sheetOpen} onOpenChange={setSheetOpen} title={heading}>
        <div role="group" aria-label={heading} className="flex flex-col divide-y divide-hairline">
          {actions.map((action) => (
            <button
              key={action.key}
              type="button"
              onClick={() => {
                setSheetOpen(false)
                action.onSelect()
              }}
              className="flex min-h-(--control-h) w-full items-center rounded-control px-2 text-left text-body text-ink hover-instant hover:bg-surface-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
            >
              {action.label}
            </button>
          ))}
        </div>
      </DecisionDialog>
    </>
  )
}
