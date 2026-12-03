'use client'

import { useId, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { EmptyLine, ErrorBlock, ListSkeleton, PageHeader } from '@/components/design-system'
import { usePortalContext } from '@/components/app-shell/portal-context'
import { Button } from '@/components/ui/button'
import { CalendarMonth } from '@/features/calendar/components/calendar-month'
import { ExamForm } from '@/features/calendar/components/exam-form'
import { ScheduleForm, WeeklySchedule } from '@/features/calendar/components/weekly-schedule'
import { usePersonOptions } from '@/features/calendar/components/supervisor-actions'
import { useCalendarExams, useCalendarTasks, useWeeklySchedule } from '@/features/calendar/queries/use-calendar'
import { pointsKeys } from '@/features/points/queries/point-keys'
import type { PersonSummary } from '@/features/points/types'
import { apiFetch } from '@/lib/api-client'
import { istanbulDay } from '@/lib/format'
import { FRESH } from '@/lib/query-freshness'

// Takvim: the exams and tasks (a month, a week or a list, MonthGrid) and the weekly programme. An event opens its card
// in place; the card leads to the record (`/calendar/exams/<id>`, or the Peek on a desktop mouse), where a manager
// assigns supervisors. A manager can open one person's calendar (`?person=<id>`, spec 2026-12-03 §3).
export function CalendarScreen() {
  const { department, user } = usePortalContext()
  const router = useRouter()
  const searchParams = useSearchParams()
  const canManage = user.role !== 'user'
  const domain = searchParams.get('domain') === 'schedule' ? 'schedule' : 'exams'
  // ADR-0002 madde 1b: only a manager has a person calendar; an Ar.Gör's address cannot ask for one.
  const person = canManage ? searchParams.get('person') : null
  const people = usePersonOptions(department, canManage)
  const personField = useId()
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

      {domain === 'exams' && canManage && (
        <div className="mb-6 flex flex-col gap-2">
          <div className="flex max-w-90 flex-col gap-1.5">
            <label htmlFor={personField} className="text-meta text-ink-muted">Kimin takvimi</label>
            <select
              id={personField}
              value={person ?? ''}
              // The summary counts the month on screen, so a person calendar always names its day.
              onChange={(event) => replaceParams({ person: event.target.value || null, date: searchParams.get('date') ?? istanbulDay() })}
              className="h-11 rounded-control border border-hairline bg-surface px-3 text-body text-ink lg:not-any-pointer-coarse:h-9"
            >
              <option value="">Herkes</option>
              {(people.data ?? []).filter((option) => option.isActive && ['user', 'admin'].includes(option.role)).map((option) => (
                <option key={option.id} value={option.id}>{option.name}</option>
              ))}
            </select>
          </div>
          {person && <PersonMonthSummary department={department} person={person} exams={exams.data ?? []} />}
        </div>
      )}

      {domain === 'exams' ? (
        exams.isPending ? (
          <div role="status" aria-label="Sınavlar yükleniyor"><ListSkeleton /></div>
        ) : exams.isError ? (
          <ErrorBlock message={`Sınavlar yüklenemedi. ${exams.error.message}`} onRetry={() => exams.refetch()} />
        ) : (
          <>
            {/* K23: an Ar.Gör cannot add exams, so their empty calendar does not suggest it. Tasks still show below. */}
            {exams.data.length === 0 && <div className="mb-4"><EmptyLine text={canManage ? 'Henüz sınav yok. Sınav ekle ile ilk sınavı ekleyin.' : 'Size atanmış bir sınav gözetmenliği yok.'} /></div>}
            <CalendarMonth department={department} exams={exams.data} schedule={schedule.data ?? []} person={person} viewerId={user.id} manager={canManage} linkDepartment={user.role === 'dekan' ? department : undefined} onReplace={replaceParams} />
            {schedule.isError && <p role="alert" className="mt-6 text-meta text-ink-muted">Haftalık program alınamadığı için sınav çakışmaları gösterilemiyor.</p>}
          </>
        )
      ) : (
        <WeeklySchedule department={department} manager={canManage} />
      )}
    </div>
  )
}

// What a manager needs to decide on one person (spec 2026-12-03 §3): this month's supervisions and tasks, and the total
// points the fair order is built on. The month is the one the calendar shows.
function PersonMonthSummary({ department, person, exams }: { department: string; person: string; exams: { date: string; supervisors: { assistantId: string }[] }[] }) {
  const searchParams = useSearchParams()
  const asked = searchParams.get('date')
  const month = asked && /^\d{4}-\d{2}/.test(asked) ? asked.slice(0, 7) : new Date().toISOString().slice(0, 7)
  const [year, monthNumber] = month.split('-').map(Number)
  const last = new Date(Date.UTC(year, monthNumber, 0)).toISOString().slice(0, 10)
  const tasks = useCalendarTasks(department, `${month}-01`, last, person)
  const summary = useQuery({
    queryKey: pointsKeys.person(department, person),
    queryFn: () => apiFetch<PersonSummary>(`/api/people/${encodeURIComponent(person)}/summary`),
    staleTime: FRESH.short,
  })
  const supervisions = exams.filter((exam) => exam.date.startsWith(month) && exam.supervisors.some((row) => row.assistantId === person)).length
  const parts = [
    supervisions ? `bu ay ${supervisions} gözetmenlik` : 'bu ay gözetmenlik yok',
    tasks.data ? (tasks.data.length ? `${tasks.data.length} görev` : 'görev yok') : null,
    summary.data?.totalPoints !== undefined ? `toplam ${summary.data.totalPoints} puan` : null,
  ].filter(Boolean)
  return <p aria-live="polite" className="text-body text-ink">{summary.data?.name ?? 'Seçilen kişi'}: {parts.join(', ')}.</p>
}
