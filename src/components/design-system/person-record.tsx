import { Fragment, type ReactNode } from 'react'
import { EmptyLine } from '@/components/design-system/empty-line'
import { useRecordHeadClose } from '@/components/design-system/record-container'
import { PersonPointsBreakdown, PersonPointsSummary, type PersonBreakdownRow } from '@/components/design-system/person-points'
import { Row, type RowProps } from '@/components/design-system/row'
import { SectionLabel } from '@/components/design-system/section-label'
import { roleLabel } from '@/lib/format'

export type { PersonBreakdownRow } from '@/components/design-system/person-points'
export type PersonTaskRow = Pick<RowProps, 'title' | 'href' | 'scroll' | 'replace' | 'current' | 'linkProps' | 'meta' | 'value' | 'status' | 'perspective' | 'origin'>
export type PersonContactRow = { label: string; value: string }

export type PersonRecordProps = {
  name: string
  headingLevel?: 1 | 2
  // The role as words (roleLabel); an Ar.Gör.'s role is not written.
  role?: string
  // No points: the reader may know only the name (the Dekan to an Ar.Gör.). No rank: the person is not in the order.
  points?: number
  rank?: number | null
  total?: number
  // The Görevlendirme sırası's facts (E3): given only for an active, ranked person.
  deviation?: number
  periodTaskCount?: number
  lastTaskDate?: string | null
  // Each section is drawn only when its data is given: what a viewer may see is decided by the API (ADR-0002),
  // never by this part. An empty array draws the section with one muted line.
  // Hidden data is passed as undefined, never []; the props come only from fields the API returned to this viewer.
  breakdown?: PersonBreakdownRow[]
  recentTasks?: PersonTaskRow[]
  recentTasksAction?: ReactNode
  // This period's tasks (E3): the screen draws the section (it fetches and pages them); undefined is not drawn.
  tasks?: ReactNode
  upcomingSupervisions?: PersonTaskRow[]
  // Managers only (the API sends them to no one else).
  permanentDuties?: { name: string; description: string | null }[]
  contact?: PersonContactRow[]
  // The record's own actions ("⋯", E3 bilet 07), beside the name; a record container moves them into its head row.
  actions?: ReactNode
}

const plainRole = roleLabel('user', 'GMIM')

// Person headings and points share one group (ADR-0019). Managers can also see tasks, upcoming supervisions and contact.
export function PersonRecord({ name, headingLevel = 2, role, points, rank, total, deviation, periodTaskCount, lastTaskDate, breakdown, recentTasks, recentTasksAction, tasks, upcomingSupervisions, permanentDuties, contact, actions }: PersonRecordProps) {
  const Heading = headingLevel === 1 ? 'h1' : 'h2'
  // A pane that closes (the Sıra's) puts its close button after the actions, in the name's row.
  const close = useRecordHeadClose()
  const sectionLevel = headingLevel === 1 ? 2 : 3
  return (
    <div data-part="person-record" className="flex min-w-0 flex-col gap-8 lg:gap-10">
      <div className="flex min-w-0 flex-col gap-1">
        {/* The record container moves focus here when the record opens (for a screen reader); not a control, so no ring,
            as on RecordGrid's heading. */}
        <div className="flex min-w-0 items-start justify-between gap-3">
          <Heading tabIndex={-1} className="text-focus-title text-balance wrap-anywhere focus-visible:outline-none">{name}</Heading>
          {close ? <span className="flex shrink-0 items-center gap-1">{actions}{close}</span> : actions}
        </div>
        {role && role !== plainRole && <span className="text-meta">{role}</span>}
        {points !== undefined && (
          <div className="mt-2"><PersonPointsSummary points={points} rank={rank} total={total} fairness={deviation === undefined ? undefined : { deviation, taskCount: periodTaskCount ?? 0, lastTask: lastTaskDate ?? null }} /></div>
        )}
        {breakdown && <div className="mt-5"><PersonPointsBreakdown rows={breakdown} totalPoints={points} level={sectionLevel} /></div>}
      </div>

      {tasks}
      {recentTasks && <RowSection level={sectionLevel} label="Son görevler" rows={recentTasks.slice(0, 5)} emptyText="Bu dönem görev yok." action={recentTasksAction} />}
      {upcomingSupervisions && <RowSection level={sectionLevel} label="Yaklaşan gözetmenlikler" rows={upcomingSupervisions} emptyText="Yaklaşan gözetmenlik yok." />}
      {permanentDuties && <RowSection level={sectionLevel} label="Daimi görevler" rows={permanentDuties.map((duty) => ({ title: duty.name, meta: duty.description ?? undefined }))} emptyText="Daimi görev yok." />}

      {contact && (
        <section aria-label="İletişim">
          <SectionLabel level={sectionLevel}>İletişim</SectionLabel>
          <dl className="grid grid-cols-[96px_minmax(0,1fr)] items-baseline gap-3 lg:grid-cols-[112px_minmax(0,1fr)]">
            {contact.map((row) => (
              <Fragment key={row.label}>
                <dt className="text-meta">{row.label}</dt>
                <dd className="min-w-0 text-body wrap-anywhere">{row.value}</dd>
              </Fragment>
            ))}
          </dl>
        </section>
      )}
    </div>
  )
}

function RowSection({ level, label, rows, emptyText, action }: { level: 2 | 3; label: string; rows: PersonTaskRow[]; emptyText: string; action?: ReactNode }) {
  return (
    <section aria-label={label}>
      {action ? (
        <div className="mb-2 flex flex-wrap items-center justify-between gap-x-3">
          <SectionLabel level={level} className="">{label}</SectionLabel>
          {action}
        </div>
      ) : <SectionLabel level={level}>{label}</SectionLabel>}
      {rows.length ? (
        <ul>
          {rows.map((row, index) => <Row key={`${index}-${row.title}`} {...row} />)}
        </ul>
      ) : (
        <EmptyLine text={emptyText} />
      )}
    </section>
  )
}
