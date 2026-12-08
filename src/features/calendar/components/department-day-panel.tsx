'use client'

import { useSearchParams } from 'next/navigation'
import { ChevronLeft, MoreHorizontal, X } from 'lucide-react'
import { EmptyLine, Menu, RosterGrid, SectionLabel } from '@/components/design-system'
import { EntityLink } from '@/components/entity/entity-link'
import { openRecordOf } from '@/components/entity/open-record-address'
import { useRecordLink } from '@/components/entity/record-navigation-context'
import type { BoardDayDetail, BoardItemStatus } from '@/features/calendar/calendar-board'
import { CellAddMenu } from '@/features/calendar/components/cell-add-menu'
import type { ExamFormInitial } from '@/features/calendar/components/exam-form'
import type { LessonDeleteTarget } from '@/features/calendar/components/lesson-delete-dialog'
import type { CalendarExam } from '@/features/calendar/types'
import { formatDay, formatTimeSlot } from '@/lib/format'

const STATUS_TEXT: Record<BoardItemStatus, string> = {
  accepted: 'kabul etti',
  pending: 'yanıt bekliyor',
  rejected: 'reddetti',
}

export type DepartmentDayPanelProps = {
  detail: BoardDayDetail
  exams: readonly CalendarExam[]
  backLabel?: string
  onBack?: () => void
  onClose?: () => void
  onCreateTask: (assigneeId: string, day: string) => void
  onAssignSupervisor: (exam: CalendarExam, assigneeId: string) => void
  onCreateExam: (initial: ExamFormInitial) => void
  onDeleteLesson?: (lesson: LessonDeleteTarget) => void
}

// Bölüm seçili gün paneli (E5-05, E5-07, E5-08): o günün işleri ve görevlendirme sırası.
export function DepartmentDayPanel({
  detail,
  exams,
  backLabel = 'Hafta',
  onBack,
  onClose,
  onCreateTask,
  onAssignSupervisor,
  onCreateExam,
  onDeleteLesson,
}: DepartmentDayPanelProps) {
  const heading = formatDay(detail.day, 'weekday')
  const dayShort = formatDay(detail.day, 'short')
  const recordLink = useRecordLink()
  const opened = openRecordOf(useSearchParams().toString())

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
              <span>{backLabel}</span>
            </button>
          )}
          <div className="flex min-w-0 items-start justify-between gap-2">
            <h3 className="text-focus-title text-ink">{heading}</h3>
            {onClose && (
              <button
                type="button"
                aria-label="Kapat"
                onClick={onClose}
                className="inline-flex size-8 shrink-0 items-center justify-center rounded-control text-ink-muted hover-instant hover:bg-surface-hover hover:text-ink focus-visible:outline-2 focus-visible:outline-ring any-pointer-coarse:size-11"
              >
                <X aria-hidden="true" className="size-4" strokeWidth={1.75} />
              </button>
            )}
          </div>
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
                      <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5 text-meta">
                        <span data-numeric="true" className="shrink-0 whitespace-nowrap tabular-nums">
                          {formatTimeSlot(item.timeSlot)}
                        </span>
                        {item.classroom && <span className="min-w-0 truncate">{item.classroom}</span>}
                      </div>
                      <div className="min-w-0 text-list-title text-ink">
                        <EntityLink kind="exam" id={item.recordId}>{item.title}</EntityLink>
                      </div>
                      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-meta">
                        <span data-numeric="true" className="tabular-nums">{item.countLabel}</span>
                        {item.missingLabel && <span className="text-status-pending-ink">{item.missingLabel}</span>}
                      </div>
                      {item.supervisors.length > 0 && (
                        <ul className="flex flex-col gap-1 pt-0.5">
                          {item.supervisors.map((sup) => (
                            <li key={`${sup.id}-${sup.status}`} className="flex min-w-0 items-center justify-between gap-2">
                              <span className="flex min-w-0 items-center gap-1.5">
                                <RosterGrid.StatusIcon status={sup.status} />
                                <span className="min-w-0 truncate text-list-title text-ink">
                                  <EntityLink kind="person" id={sup.id}>{sup.name}</EntityLink>
                                </span>
                              </span>
                              <span className="sr-only">, </span>
                              <span className="shrink-0 text-meta">{STATUS_TEXT[sup.status]}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </>
                  ) : (
                    <>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-meta">
                        <span>{item.allDayLabel}</span>
                        <span className="inline-flex items-center gap-1">
                          <RosterGrid.StatusIcon status={item.status} />
                          <span>{STATUS_TEXT[item.status]}</span>
                        </span>
                      </div>
                      <div className="min-w-0 text-list-title text-ink">
                        <EntityLink kind="task" id={item.recordId}>{item.title}</EntityLink>
                      </div>
                      <div className="min-w-0 truncate text-list-title text-ink">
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
              <li
                key={entry.person.id}
                data-slot="day-panel-person"
                className="relative -mx-2 flex min-h-11 min-w-0 flex-col justify-center gap-1 rounded-control px-2 py-2.5 hover-instant hover:bg-surface-hover lg:not-any-pointer-coarse:min-h-0 lg:not-any-pointer-coarse:py-2"
              >
                <CellAddMenu
                  personId={entry.person.id}
                  personName={entry.person.name}
                  day={detail.day}
                  exams={exams}
                  align="end"
                  onCreateTask={onCreateTask}
                  onAssignSupervisor={onAssignSupervisor}
                  onCreateExam={onCreateExam}
                  trigger={(
                    <button
                      type="button"
                      aria-label={`${entry.person.name} için ${dayShort} tarihine ekle`}
                      className="absolute inset-0 z-0 cursor-pointer rounded-control bg-transparent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring data-[state=open]:bg-surface-hover"
                    />
                  )}
                />
                <div className="pointer-events-none relative z-10 flex min-w-0 items-baseline justify-between gap-2">
                  <span className="pointer-events-auto min-w-0 truncate text-list-title text-ink">
                    <EntityLink kind="person" id={entry.person.id}>{entry.person.name}</EntityLink>
                  </span>
                  {entry.isFree && <span className="shrink-0 text-meta">Boş</span>}
                </div>
                {!entry.isFree && (
                  <ul className="pointer-events-none relative z-10 flex flex-col gap-1">
                    {entry.items.map((item, index) => {
                      const text = entry.statusEntries[index]
                      const timeText = item.allDay ? 'Tüm gün' : (item.timeSlot ? formatTimeSlot(item.timeSlot) : null)
                      const linkKind = item.kind === 'exam' || item.kind === 'task' ? item.kind : null
                      const link = linkKind
                        ? recordLink({ kind: linkKind, id: item.recordId }, `panel:${linkKind}:${item.recordId}:${entry.person.id}`)
                        : null
                      const isOpen = linkKind !== null && opened?.kind === linkKind && opened.id === item.recordId
                      return (
                        <li key={item.id} className="flex min-w-0 items-center gap-1.5">
                          {timeText && (
                            <span
                              data-numeric={!item.allDay ? 'true' : undefined}
                              className="shrink-0 whitespace-nowrap text-meta tabular-nums"
                            >
                              {timeText}
                            </span>
                          )}
                          {timeText && <span className="sr-only"> </span>}
                          <span className="min-w-0 flex-1">
                            <RosterGrid.Item
                              kind={item.kind}
                              status={item.status}
                              label={item.label}
                              title={item.title}
                              href={link?.href}
                              focusKey={link?.['data-record-focus']}
                              onLinkClick={link?.onClick}
                              selected={isOpen}
                              className="w-fit max-w-full"
                            />
                          </span>
                          {item.kind === 'lesson' && onDeleteLesson && (
                            <span className="pointer-events-auto ml-auto shrink-0">
                              <Menu
                                align="end"
                                trigger={(
                                  <button
                                    type="button"
                                    aria-label={`${item.title} ders işlemleri`}
                                    title={`${item.title} ders işlemleri`}
                                    className="inline-flex size-6 items-center justify-center rounded-control text-ink-muted hover-instant hover:bg-surface-hover hover:text-ink focus-visible:outline-2 focus-visible:outline-ring any-pointer-coarse:size-9"
                                  >
                                    <MoreHorizontal aria-hidden="true" className="size-3.5" strokeWidth={1.75} />
                                  </button>
                                )}
                                items={[
                                  {
                                    label: 'Dersi sil',
                                    onSelect: () => onDeleteLesson({
                                      id: item.recordId,
                                      title: item.title,
                                      detail: `${entry.person.name}, ${text}`,
                                    }),
                                  },
                                ]}
                              />
                            </span>
                          )}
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
