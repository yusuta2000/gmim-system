'use client'

import { EmptyLine, ErrorBlock, ListSkeleton } from '@/components/design-system'
import type { CalendarView } from '@/features/calendar/calendar-address'
import { CalendarMonth } from '@/features/calendar/components/calendar-month'
import { useExamCalendar, type ExamCalendar } from '@/features/calendar/queries/use-calendar'
import type { CalendarExam, WeeklyScheduleEntry } from '@/features/calendar/types'

export type CalendarExamsFaceProps = {
  department: string
  askedDay: string | null
  view: CalendarView
  viewerId: string
  canManage: boolean
  exams: {
    data: CalendarExam[] | undefined
    isPending: boolean
    isError: boolean
    error: Error | null
    refetch: () => unknown
  }
  schedule: {
    data: WeeklyScheduleEntry[] | undefined
    isError: boolean
  }
  viewSlot: HTMLElement | null
  onReplace: (changes: Record<string, string | null>) => void
  onEmptySlotClick?: (day: string, hour: number) => void
}

// Benim yüzü (E5-01, E5-10): olay odaklı kişisel takvim; yöneticide yalnız kendi gözetmenlik/görev/derslerini süzer.
export function PersonalCalendarFace(props: CalendarExamsFaceProps) {
  const selfPerson = props.canManage ? props.viewerId : null
  const calendar = useExamCalendar(props.department, selfPerson, props.askedDay, !props.exams.isError ? props.exams.data : undefined)
  return (
    <div data-face="benim">
      <CalendarExamsBody {...props} person={selfPerson} calendar={calendar} />
    </div>
  )
}

export function CalendarExamsBody({
  department,
  person,
  calendar,
  view,
  viewerId,
  canManage,
  exams,
  schedule,
  viewSlot,
  onReplace,
  onEmptySlotClick,
}: CalendarExamsFaceProps & { person: string | null; calendar: ExamCalendar | null }) {

  if (exams.isPending) {
    return <div role="status" aria-label="Sınavlar yükleniyor"><ListSkeleton /></div>
  }
  if (exams.isError) {
    return <ErrorBlock message={`Sınavlar alınamadı. ${exams.error?.message ?? ''}`} onRetry={() => exams.refetch()} />
  }

  return (
    <>
      {/* K23: an Ar.Gör cannot add exams, so their empty calendar does not suggest it. Tasks still show below. */}
      {exams.data && exams.data.length === 0 && (
        <div className="mb-4">
          <EmptyLine text={canManage ? 'Henüz sınav yok. Sınav ekle ile ilk sınavı ekleyin.' : 'Size atanmış bir sınav gözetmenliği yok.'} />
        </div>
      )}
      {calendar && (
        <CalendarMonth
          department={department}
          calendar={calendar}
          schedule={schedule.data ?? []}
          person={person}
          view={view}
          viewerId={viewerId}
          manager={canManage}
          viewSlot={viewSlot}
          onReplace={onReplace}
          onEmptySlotClick={onEmptySlotClick}
        />
      )}
      {schedule.isError && <p role="alert" className="mt-6 text-meta">Haftalık program alınamadığı için sınav çakışmaları gösterilemiyor.</p>}
    </>
  )
}
