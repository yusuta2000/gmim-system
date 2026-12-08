'use client'

import { DecisionDialog } from '@/components/design-system'
import { useDeleteWeeklySchedule } from '@/features/calendar/queries/use-calendar'

export type LessonDeleteTarget = {
  id: string
  title: string
  detail?: string
}

// Program dersini takvimden silme onayı (E5-12, pencere kalıbı).
export function LessonDeleteDialog({
  department,
  lesson,
  onClose,
}: {
  department: string
  lesson: LessonDeleteTarget | null
  onClose: () => void
}) {
  const remove = useDeleteWeeklySchedule(department)

  return (
    <DecisionDialog
      open={Boolean(lesson)}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
      title="Bu ders programdan silinsin mi?"
      description={lesson?.detail ?? lesson?.title}
      actions={{
        danger: true,
        primary: {
          label: 'Sil',
          onClick: () =>
            lesson
              ? remove.mutateAsync(lesson.id).then(() => onClose()).catch(() => undefined)
              : undefined,
          pending: remove.isPending,
        },
      }}
    />
  )
}
