'use client'

import { ChevronLeft } from 'lucide-react'
import { EmptyLine, RosterGrid, SectionLabel } from '@/components/design-system'
import { EntityLink } from '@/components/entity/entity-link'
import type { BoardDayDetail, BoardItemStatus } from '@/features/calendar/calendar-board'
import { formatDay } from '@/lib/format'

const STATUS_TEXT: Record<BoardItemStatus, string> = {
  accepted: 'kabul etti',
  pending: 'yanıt bekliyor',
  rejected: 'reddetti',
}

export type DepartmentDayPanelProps = {
  detail: BoardDayDetail
  onBack?: () => void
}

// Bölüm · Hafta seçili gün paneli (E5-05): o günün işleri ve görevlendirme sırası.
export function DepartmentDayPanel({ detail, onBack }: DepartmentDayPanelProps) {
  const heading = formatDay(detail.day, 'weekday')

  return (
    <RosterGrid.Panel label={heading}>
      <div className="flex min-w-0 flex-col gap-5">
        <div className="flex min-w-0 flex-col gap-1">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="-ml-1 inline-flex min-h-11 items-center gap-0.5 self-start pr-2 text-list-title text-ink underline-offset-3 hover:underline focus-visible:outline-2 focus-visible:outline-ring lg:not-any-pointer-coarse:min-h-8"
            >
              <ChevronLeft aria-hidden="true" className="size-4 shrink-0" strokeWidth={1.75} />
              <span>Hafta</span>
            </button>
          )}
          <h3 className="text-focus-title text-ink">{heading}</h3>
          {detail.summary.label && <p className="text-meta">{detail.summary.label}</p>}
        </div>

        <section aria-label="İşler" className="flex min-w-0 flex-col gap-2">
          <SectionLabel>İşler</SectionLabel>
          {detail.items.length === 0 ? (
            <EmptyLine text={detail.emptyLabel} />
          ) : (
            <ul data-slot="day-panel-work" className="divide-y divide-hairline">
              {detail.items.map((item) => (
                <li key={item.id} className="flex min-w-0 flex-col gap-1.5 py-2.5 first:pt-0 last:pb-0">
                  {item.kind === 'exam' ? (
                    <>
                      <div className="flex min-w-0 flex-wrap items-center gap-2">
                        <span
                          data-numeric="true"
                          className="inline-flex shrink-0 items-center rounded-control bg-kind-exam-bg px-1.5 py-0.5 text-label text-kind-exam-ink tabular-nums"
                        >
                          {item.timeSlot}
                        </span>
                        {item.classroom && <span className="min-w-0 truncate text-meta">{item.classroom}</span>}
                      </div>
                      <div className="min-w-0 text-list-title">
                        <EntityLink kind="exam" id={item.recordId}>{item.title}</EntityLink>
                      </div>
                      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-meta">
                        <span data-numeric="true" className="tabular-nums">{item.countLabel}</span>
                        {item.missingLabel && <span className="text-status-pending-ink">{item.missingLabel}</span>}
                      </div>
                      {item.supervisors.length > 0 && (
                        <ul className="flex flex-col gap-1 pt-0.5">
                          {item.supervisors.map((sup) => (
                            <li key={`${sup.id}-${sup.status}`} className="flex min-w-0 items-center gap-1.5 text-meta">
                              <RosterGrid.StatusIcon status={sup.status} />
                              <span className="min-w-0 truncate">
                                <EntityLink kind="person" id={sup.id}>{sup.name}</EntityLink>
                              </span>
                              <span className="sr-only">{`, ${STATUS_TEXT[sup.status]}`}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </>
                  ) : (
                    <>
                      <div className="flex items-center gap-2">
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-control bg-kind-task-bg px-1.5 py-0.5 text-label text-kind-task-ink">
                          <RosterGrid.StatusIcon status={item.status} />
                          <span>{item.allDayLabel}</span>
                        </span>
                      </div>
                      <div className="min-w-0 text-list-title">
                        <EntityLink kind="task" id={item.recordId}>{item.title}</EntityLink>
                      </div>
                      <div className="min-w-0 truncate text-meta">
                        <EntityLink kind="person" id={item.assistantId}>{item.assistantName}</EntityLink>
                      </div>
                    </>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-label="Görevlendirme sırası" className="flex min-w-0 flex-col gap-2">
          <SectionLabel>Görevlendirme sırası</SectionLabel>
          <ol data-slot="day-panel-people" className="divide-y divide-hairline">
            {detail.people.map((entry) => (
              <li key={entry.person.id} className="flex min-w-0 flex-col gap-1 py-2 first:pt-0 last:pb-0">
                <div className="flex min-w-0 items-baseline justify-between gap-2">
                  <span className="min-w-0 truncate text-list-title">
                    <EntityLink kind="person" id={entry.person.id}>{entry.person.name}</EntityLink>
                  </span>
                  {entry.isFree && <span className="shrink-0 text-meta">Boş</span>}
                </div>
                {!entry.isFree && (
                  <ul className="flex flex-col gap-0.5">
                    {entry.items.map((item, index) => {
                      const text = entry.statusEntries[index]
                      const linkable = item.kind === 'exam' || item.kind === 'task'
                      return (
                        <li key={item.id} className="flex min-w-0 items-center gap-1.5 text-meta">
                          {item.status && <RosterGrid.StatusIcon status={item.status} />}
                          <span className="min-w-0 truncate">
                            {linkable ? (
                              <EntityLink kind={item.kind} id={item.recordId}>{text}</EntityLink>
                            ) : (
                              text
                            )}
                          </span>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </li>
            ))}
          </ol>
        </section>
      </div>
    </RosterGrid.Panel>
  )
}
