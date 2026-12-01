'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { EmptyLine, ErrorBlock, ListSkeleton, PageHeader } from '@/components/design-system'
import { usePortalContext } from '@/components/app-shell/portal-context'
import { Button } from '@/components/ui/button'
import { CalendarMonth } from '@/features/calendar/components/calendar-month'
import { ExamForm } from '@/features/calendar/components/exam-form'
import { ScheduleForm, WeeklySchedule } from '@/features/calendar/components/weekly-schedule'
import { useCalendarExams, useWeeklySchedule } from '@/features/calendar/queries/use-calendar'

// Takvim: the exams (a month, a week or a list, MonthGrid) and the weekly programme. Opening an exam goes to its record
// (`/calendar/exams/<id>`, or the Peek on a desktop mouse), where a manager assigns supervisors.
export function CalendarScreen() {
  const { department, user } = usePortalContext()
  const router = useRouter()
  const searchParams = useSearchParams()
  const canManage = user.role !== 'user'
  const domain = searchParams.get('domain') === 'schedule' ? 'schedule' : 'exams'
  const exams = useCalendarExams(department)
  const schedule = useWeeklySchedule(department)
  const [examDialog, setExamDialog] = useState(false)
  const [scheduleDialog, setScheduleDialog] = useState(false)

  function replaceParams(changes: Record<string, string | null>) {
    const next = new URLSearchParams(searchParams.toString())
    Object.entries(changes).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)))
    router.replace(`/calendar?${next.toString()}`)
  }

  const actions = canManage && (
    <>
      <Button type="button" onClick={() => setExamDialog(true)}>Sınav ekle</Button>
      <Button type="button" variant="secondary" onClick={() => setScheduleDialog(true)}>Program ekle</Button>
      <ExamForm department={department} open={examDialog} onOpenChange={setExamDialog} />
      <ScheduleForm department={department} open={scheduleDialog} onOpenChange={setScheduleDialog} />
    </>
  )

  return (
    <div>
      <PageHeader title="Takvim" actions={actions} />

      <div role="group" aria-label="Takvim veri alanı" className="mb-6 inline-flex gap-1 rounded-control bg-surface-sunken p-1">
        {([['exams', 'Sınavlar'], ['schedule', 'Haftalık program']] as const).map(([key, label]) => (
          <button
            key={key}
            type="button"
            aria-pressed={domain === key}
            onClick={() => replaceParams({ domain: key === 'exams' ? null : 'schedule' })}
            className="pressable min-h-11 rounded-tag border border-transparent px-3 text-meta font-medium text-ink-muted hover:text-ink disabled:cursor-not-allowed disabled:opacity-50 aria-pressed:border-hairline aria-pressed:bg-surface aria-pressed:text-ink lg:not-any-pointer-coarse:min-h-9"
          >
            {label}
          </button>
        ))}
      </div>

      {domain === 'exams' ? (
        exams.isPending ? (
          <div role="status" aria-label="Sınavlar yükleniyor"><ListSkeleton /></div>
        ) : exams.isError ? (
          <ErrorBlock message={`Sınavlar yüklenemedi. ${exams.error.message}`} onRetry={() => exams.refetch()} />
        ) : exams.data.length === 0 ? (
          // K23: an Ar.Gör cannot add exams, so their empty calendar does not suggest it.
          <EmptyLine text={canManage ? 'Henüz sınav yok. Sınav ekle ile ilk sınavı ekleyin.' : 'Size atanmış bir sınav gözetmenliği yok.'} />
        ) : (
          <>
            <CalendarMonth exams={exams.data} viewerId={user.id} manager={canManage} linkDepartment={user.role === 'dekan' ? department : undefined} onReplace={replaceParams} />
            {schedule.isError && <p role="alert" className="mt-6 text-meta text-ink-muted">Haftalık program alınamadığı için sınav çakışmaları gösterilemiyor.</p>}
          </>
        )
      ) : (
        <WeeklySchedule department={department} manager={canManage} />
      )}
    </div>
  )
}
