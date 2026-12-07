'use client'

import { useId, useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { MoreHorizontal } from 'lucide-react'
import { EmptyLine, ErrorBlock, ListSkeleton, Menu, PageHeader, recordHeadButton, SegmentedSwitch, useDesktopPointer } from '@/components/design-system'
import { usePortalContext } from '@/components/app-shell/portal-context'
import { ScreenReturn } from '@/components/entity/record-navigation'
import { useRecordNavigationSession } from '@/components/entity/record-navigation-context'
import { Button } from '@/components/ui/button'
import { CalendarMonth } from '@/features/calendar/components/calendar-month'
import { ExamForm } from '@/features/calendar/components/exam-form'
import { ScheduleForm, WeeklySchedule } from '@/features/calendar/components/weekly-schedule'
import { usePersonOptions } from '@/features/calendar/components/supervisor-actions'
import { useCalendarExams, useExamCalendar, useWeeklySchedule } from '@/features/calendar/queries/use-calendar'
import { pointsKeys } from '@/features/points/queries/point-keys'
import type { PersonSummary } from '@/features/points/types'
import { apiFetch } from '@/lib/api-client'
import { istanbulDay } from '@/lib/format'
import { FRESH } from '@/lib/query-freshness'

const DOMAINS = [{ key: 'exams', label: 'Sınavlar' }, { key: 'schedule', label: 'Haftalık program' }] as const

// Takvim: the exams and tasks (a month, a week or a list, MonthGrid) and the weekly programme. An event opens its card
// in place; the card leads to the record (`/calendar/exams/<id>`, or the Peek on a desktop mouse), where a manager
// assigns supervisors. A manager can open one person's calendar (`?person=<id>`, spec 2026-12-03 §3).
export function CalendarScreen() {
  const { department, user } = usePortalContext()
  const router = useRouter()
  const pathname = usePathname()
  const navigation = useRecordNavigationSession()
  const searchParams = useSearchParams()
  const canManage = user.role !== 'user'
  const domain = searchParams.get('domain') === 'schedule' ? 'schedule' : 'exams'
  // ADR-0002 madde 1b: only a manager has a person calendar; an Ar.Gör's address cannot ask for one.
  const person = canManage ? searchParams.get('person') : null
  const people = usePersonOptions(department, canManage)
  const personField = useId()
  const exams = useCalendarExams(department)
  const schedule = useWeeklySchedule(department)
  const calendar = useExamCalendar(department, person, searchParams.get('date'), domain === 'exams' && !exams.isError ? exams.data : undefined)
  const [examDialog, setExamDialog] = useState(false)
  const [scheduleDialog, setScheduleDialog] = useState(false)
  const [viewSlot, setViewSlot] = useState<HTMLElement | null>(null)
  const desktop = useDesktopPointer() === true

  function replaceParams(changes: Record<string, string | null>) {
    const next = new URLSearchParams(searchParams.toString())
    Object.entries(changes).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)))
    const to = `/calendar?${next.toString()}`
    // Reached by a command ("Takvimini gör"), the view changes in place and keeps its way back.
    if (!navigation?.replaceAddress(to)) router.replace(to)
  }

  const actions = canManage && (
    <>
      {/* One main action in the page head; the second one is in its "⋯" menu (ADR-0031 madde 4). The main action is read
          first (Fatih, 2026-12-07); the "⋯" keeps its place left of it on the screen by flex order. */}
      <Button type="button" onClick={() => setExamDialog(true)}>Sınav ekle</Button>
      <Menu
        trigger={(
          <button type="button" aria-label="Takvim işlemleri" className={`${recordHeadButton} order-first`}>
            <MoreHorizontal aria-hidden="true" className="size-[18px]" strokeWidth={1.75} />
          </button>
        )}
        items={[{ label: 'Program ekle', onSelect: () => setScheduleDialog(true) }]}
      />
      <ExamForm department={department} open={examDialog} onOpenChange={setExamDialog} />
      <ScheduleForm department={department} open={scheduleDialog} onOpenChange={setScheduleDialog} />
    </>
  )

  // A desktop mouse (as on Görevler): the tabs, the person and the view switch are the header's view row, so the Peek opens
  // under them; elsewhere they stay at the top of the page.
  const toolbar = (
    <div data-part="calendar-toolbar" className={desktop ? 'flex min-w-0 flex-1 items-center gap-4' : 'mb-6 flex flex-col items-start gap-6 lg:flex-row lg:items-center lg:gap-4'}>
      <SegmentedSwitch
        label="Takvim veri alanı"
        options={DOMAINS}
        value={domain}
        onChange={(key) => replaceParams({ domain: key === 'exams' ? null : 'schedule' })}
        className="inline-flex"
      />
      {domain === 'exams' && canManage && (
        <div className="flex max-w-90 flex-col gap-1.5 lg:flex-row lg:items-center lg:gap-2">
          <label htmlFor={personField} className="text-label whitespace-nowrap">Kimin takvimi</label>
          <select
            id={personField}
            value={person ?? ''}
            onChange={(event) => replaceParams({ person: event.target.value || null, date: searchParams.get('date') ?? istanbulDay() })}
            className="h-11 rounded-control border border-hairline bg-surface px-3 text-body text-ink lg:not-any-pointer-coarse:h-9"
          >
            <option value="">Herkes</option>
            {(people.data ?? []).filter((option) => option.isActive && ['user', 'admin'].includes(option.role)).map((option) => (
              <option key={option.id} value={option.id}>{option.name}</option>
            ))}
          </select>
        </div>
      )}
      {/* The month grid draws its view switch here on a desktop, so the tabs, the person and the view are one row. */}
      {domain === 'exams' && <div ref={setViewSlot} className="hidden lg:ml-auto lg:block" />}
    </div>
  )

  return (
    <div>
      {/* Under an exam's own page (/calendar/exams/<id>) the record names the way back, not the calendar. */}
      <PageHeader title="Takvim" back={pathname === '/calendar' && <ScreenReturn />} actions={actions} view={desktop ? toolbar : undefined} />

      {!desktop && toolbar}

      {domain === 'exams' && canManage && person && (
        <div className={desktop ? 'mb-6' : '-mt-4 mb-6'}><PersonMonthSummary department={department} person={person} supervisions={calendar?.supervisions} taskCount={calendar?.taskCount} /></div>
      )}

      {domain === 'exams' ? (
        exams.isPending ? (
          <div role="status" aria-label="Sınavlar yükleniyor"><ListSkeleton /></div>
        ) : exams.isError ? (
          <ErrorBlock message={`Sınavlar alınamadı. ${exams.error.message}`} onRetry={() => exams.refetch()} />
        ) : (
          <>
            {/* K23: an Ar.Gör cannot add exams, so their empty calendar does not suggest it. Tasks still show below. */}
            {exams.data.length === 0 && <div className="mb-4"><EmptyLine text={canManage ? 'Henüz sınav yok. Sınav ekle ile ilk sınavı ekleyin.' : 'Size atanmış bir sınav gözetmenliği yok.'} /></div>}
            {calendar && <CalendarMonth calendar={calendar} schedule={schedule.data ?? []} person={person} viewerId={user.id} manager={canManage} viewSlot={viewSlot} onReplace={replaceParams} />}
            {schedule.isError && <p role="alert" className="mt-6 text-meta">Haftalık program alınamadığı için sınav çakışmaları gösterilemiyor.</p>}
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
function PersonMonthSummary({ department, person, supervisions, taskCount }: { department: string; person: string; supervisions?: number; taskCount?: number }) {
  const summary = useQuery({
    queryKey: pointsKeys.person(department, person),
    queryFn: () => apiFetch<PersonSummary>(`/api/people/${encodeURIComponent(person)}/summary`),
    staleTime: FRESH.short,
  })
  const parts = [
    supervisions !== undefined ? (supervisions ? `bu ay ${supervisions} gözetmenlik` : 'bu ay gözetmenlik yok') : null,
    taskCount !== undefined ? (taskCount ? `${taskCount} görev` : 'görev yok') : null,
    summary.data?.totalPoints !== undefined ? `toplam ${summary.data.totalPoints} puan` : null,
  ].filter(Boolean)
  return parts.length > 0
    ? <p aria-live="polite" className="text-body">{summary.data?.name ?? 'Seçilen kişi'}: {parts.join(', ')}.</p>
    : null
}
