'use client'

import { useQuery } from '@tanstack/react-query'
import { CalendarExamsBody, type CalendarExamsFaceProps } from '@/features/calendar/components/personal-calendar-face'
import { useExamCalendar } from '@/features/calendar/queries/use-calendar'
import { pointsKeys } from '@/features/points/queries/point-keys'
import type { PersonSummary } from '@/features/points/types'
import { apiFetch } from '@/lib/api-client'
import { FRESH } from '@/lib/query-freshness'

// Kişi yüzü (E5-01, ADR-0002 madde 1b): yöneticinin seçtiği ya da "Takvimini gör" ile açtığı kişinin takvimi ve ay özeti.
export function PersonCalendarFace(props: CalendarExamsFaceProps & { person: string; desktop: boolean }) {
  const { department, person, askedDay, exams, desktop } = props
  const calendar = useExamCalendar(department, person, askedDay, !exams.isError ? exams.data : undefined)

  return (
    <div data-face="kisi">
      <div className={desktop ? 'mb-6' : '-mt-4 mb-6'}>
        <PersonMonthSummary
          department={department}
          person={person}
          supervisions={calendar?.supervisions}
          taskCount={calendar?.taskCount}
        />
      </div>
      <CalendarExamsBody {...props} person={person} calendar={calendar} />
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
