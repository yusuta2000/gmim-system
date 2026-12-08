'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { useSearchParams } from 'next/navigation'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { EmptyLine, ErrorBlock, ListSkeleton, RosterGrid, SegmentedSwitch, useQueueSplit, useWideLayout } from '@/components/design-system'
import { EntityLink } from '@/components/entity/entity-link'
import { openRecordOf } from '@/components/entity/open-record-address'
import { useRecordLink } from '@/components/entity/record-navigation-context'
import { Button } from '@/components/ui/button'
import type { CalendarView } from '@/features/calendar/calendar-address'
import { buildBoardDayHours } from '@/features/calendar/calendar-board'
import { CellAddMenu } from '@/features/calendar/components/cell-add-menu'
import { DepartmentDayPanel } from '@/features/calendar/components/department-day-panel'
import { ExamForm, type ExamFormInitial } from '@/features/calendar/components/exam-form'
import { LessonDeleteDialog, type LessonDeleteTarget } from '@/features/calendar/components/lesson-delete-dialog'
import { SupervisorAssignDialog } from '@/features/calendar/components/supervisor-form'
import { useCalendarBoard } from '@/features/calendar/queries/use-calendar-board'
import type { CalendarExam } from '@/features/calendar/types'
import { TaskCompose, type TaskComposeInitial } from '@/features/tasks/components/task-compose'
import { formatDay, formatWeekdayShort, formatWeekRange, istanbulDay } from '@/lib/format'

const DAY_MS = 86_400_000
const ISO_DAY_RE = /^(\d{4})-(\d{2})-(\d{2})$/
const DEPARTMENT_VIEWS = [
  { key: 'day', label: 'Gün' },
  { key: 'week', label: 'Hafta' },
  { key: 'month', label: 'Ay' },
] as const
const EMPTY_EXAMS: readonly CalendarExam[] = []

function validDay(value: string | null): string | null {
  if (!value) return null
  const match = value.match(ISO_DAY_RE)
  if (!match) return null
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(Date.UTC(year, month - 1, day))
  if (
    date.getUTCFullYear() !== year
    || date.getUTCMonth() + 1 !== month
    || date.getUTCDate() !== day
  ) {
    return null
  }
  return value
}

function shiftDay(day: string, offset: number): string {
  return new Date(Date.parse(`${day}T00:00:00.000Z`) + offset * DAY_MS).toISOString().slice(0, 10)
}

export type DepartmentCalendarFaceProps = {
  department: string
  askedDay: string | null
  view: CalendarView
  canManage: boolean
  periodSlot?: HTMLElement | null
  viewSlot: HTMLElement | null
  onReplace: (changes: Record<string, string | null>) => void
}

// Bölüm yüzü (E5-04, E5-05, E5-07, E5-08, E5-09): kişi × gün çizelgesi (gün saatler, hafta 7 gün, ay 28 gün) ve seçili gün paneli.
export function DepartmentCalendarFace({
  department,
  askedDay,
  view,
  canManage,
  periodSlot,
  viewSlot,
  onReplace,
}: DepartmentCalendarFaceProps) {
  const today = istanbulDay()
  const selectedDay = validDay(askedDay) ?? today
  const wideLayout = useWideLayout()
  const isCompact = wideLayout === false
  const activeView: CalendarView = isCompact ? 'week' : view
  const isDay = activeView === 'day'
  const isMonth = activeView === 'month'
  const split = useQueueSplit()
  const [panelOpen, setPanelOpen] = useState(false)
  const recordLink = useRecordLink()
  const opened = openRecordOf(useSearchParams().toString())

  const { board, examsByDay, range, isLoading, isError, refetch } = useCalendarBoard({
    department,
    selectedDay,
    view: activeView,
    enabled: canManage,
    today,
  })

  const daySchedule = useMemo(
    () => (isDay && board ? buildBoardDayHours(board, selectedDay) : null),
    [isDay, board, selectedDay],
  )

  const [taskOpen, setTaskOpen] = useState(false)
  const [taskMounted, setTaskMounted] = useState(false)
  const [taskInitial, setTaskInitial] = useState<TaskComposeInitial | undefined>(undefined)

  const [supervisorOpen, setSupervisorOpen] = useState(false)
  const [supervisorTarget, setSupervisorTarget] = useState<{ exam: CalendarExam; initialAssigneeId: string } | null>(null)

  const [examOpen, setExamOpen] = useState(false)
  const [examInitial, setExamInitial] = useState<ExamFormInitial | undefined>(undefined)
  const [deletingLesson, setDeletingLesson] = useState<LessonDeleteTarget | null>(null)

  const openTaskCompose = useCallback((assigneeId: string, day: string) => {
    setTaskInitial({ assigneeId, date: day })
    setTaskMounted(true)
    setTaskOpen(true)
  }, [])

  const openSupervisorDialog = useCallback((exam: CalendarExam, assigneeId: string) => {
    setSupervisorTarget({ exam, initialAssigneeId: assigneeId })
    setSupervisorOpen(true)
  }, [])

  const openExamForm = useCallback((initial: ExamFormInitial) => {
    setExamInitial(initial)
    setExamOpen(true)
  }, [])

  const selectDay = useCallback((day: string) => {
    onReplace({ date: day })
    if (isMonth || split === false) setPanelOpen(true)
  }, [isMonth, onReplace, split])

  const closePanel = useCallback(() => setPanelOpen(false), [])

  const handleViewChange = useCallback((next: CalendarView) => {
    setPanelOpen(false)
    onReplace({ view: next })
  }, [onReplace])

  const canClosePanel = !isDay && (isMonth || split === false)

  // Escape closes the day panel in month view or at 1024–1279 px when no record or dialog handles it first.
  useEffect(() => {
    if (!canClosePanel || !panelOpen || opened || taskOpen || supervisorOpen || examOpen || deletingLesson) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return
      const target = event.target as HTMLElement | null
      if (target?.closest?.('input, textarea, select, [contenteditable="true"]')) return
      event.preventDefault()
      setPanelOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [canClosePanel, panelOpen, opened, taskOpen, supervisorOpen, examOpen, deletingLesson])

  const rangeTitle = isDay ? formatDay(selectedDay, 'weekday') : formatWeekRange(range.from, range.to)
  const stepDays = isDay ? 1 : isMonth ? 28 : 7
  const prevLabel = isDay ? 'Önceki gün' : isMonth ? 'Önceki ay' : 'Önceki hafta'
  const nextLabel = isDay ? 'Sonraki gün' : isMonth ? 'Sonraki ay' : 'Sonraki hafta'

  const viewSwitch = (
    <SegmentedSwitch
      label="Görünüm"
      options={DEPARTMENT_VIEWS}
      value={activeView}
      onChange={handleViewChange}
      compact
      className="inline-flex shrink-0"
    />
  )

  const desktopPeriodControls = (
    <div data-part="calendar-period" className="flex shrink-0 items-center gap-1">
      <Button
        type="button"
        variant="secondary"
        onClick={() => onReplace({ date: today })}
      >
        Bugün
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={prevLabel}
        onClick={() => onReplace({ date: shiftDay(selectedDay, -stepDays) })}
      >
        <ChevronLeft aria-hidden="true" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={nextLabel}
        onClick={() => onReplace({ date: shiftDay(selectedDay, stepDays) })}
      >
        <ChevronRight aria-hidden="true" />
      </Button>
      <h2 aria-live="polite" className="ml-1 whitespace-nowrap text-list-title tabular-nums">
        {rangeTitle}
      </h2>
    </div>
  )

  const dayStripItems = useMemo(() => {
    if (!isCompact || !board) return []
    return board.days.map((col, colIndex) => ({
      day: col.day,
      weekday: formatWeekdayShort(col.day),
      dayNumber: Number(col.day.slice(8)),
      isToday: col.isToday,
      isSelected: col.isSelected,
      hasWork: board.rows.some((row) => !row.cells[colIndex]?.isEmpty),
      ariaLabel: formatDay(col.day, 'weekday'),
    }))
  }, [isCompact, board])

  const showPanel = isCompact ? true : isDay ? false : isMonth ? panelOpen : (split === true || (split === false && panelOpen))
  const showGrid = !isCompact && (isDay || split !== false || !showPanel)
  const selectedDayShort = formatDay(selectedDay, 'short')
  const selectedDayExams = examsByDay.get(selectedDay) ?? EMPTY_EXAMS

  return (
    <div data-face="bolum" className="flex min-w-0 flex-col gap-3">
      {isCompact ? (
        <div className="flex flex-wrap items-center gap-2">
          <h2 aria-live="polite" className="mr-2 min-w-0 text-list-title tabular-nums">{rangeTitle}</h2>
          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={prevLabel}
              onClick={() => onReplace({ date: shiftDay(selectedDay, -stepDays) })}
            >
              <ChevronLeft aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={nextLabel}
              onClick={() => onReplace({ date: shiftDay(selectedDay, stepDays) })}
            >
              <ChevronRight aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => onReplace({ date: today })}
            >
              Bugün
            </Button>
          </div>
        </div>
      ) : (
        <>
          {periodSlot && createPortal(desktopPeriodControls, periodSlot)}
          {viewSlot && createPortal(viewSwitch, viewSlot)}
          {(!periodSlot || !viewSlot) && (
            <div className="flex flex-wrap items-center gap-2">
              {!periodSlot && desktopPeriodControls}
              {!viewSlot && <div className="ml-auto">{viewSwitch}</div>}
            </div>
          )}
        </>
      )}

      {isLoading ? (
        isCompact ? <div role="status" aria-label="Takvim yükleniyor"><ListSkeleton /></div> : <RosterGrid.Skeleton rows={6} columns={7} />
      ) : isError ? (
        <ErrorBlock message="Takvim yüklenemedi." onRetry={refetch} />
      ) : board && board.rows.length > 0 ? (
        isCompact ? (
          <div className="flex min-w-0 flex-col gap-3">
            <RosterGrid.DayStrip
              label={rangeTitle}
              days={dayStripItems}
              onSelect={(day) => onReplace({ date: day })}
            />
            <DepartmentDayPanel
              detail={board.selectedDay}
              exams={examsByDay.get(board.selectedDay.day) ?? EMPTY_EXAMS}
              onCreateTask={openTaskCompose}
              onAssignSupervisor={openSupervisorDialog}
              onCreateExam={openExamForm}
              onDeleteLesson={canManage ? setDeletingLesson : undefined}
            />
          </div>
        ) : (
        <RosterGrid>
          <RosterGrid.Layout>
            {showGrid && (
              <RosterGrid.Main>
                <div className="flex min-w-0 flex-col gap-3">
                  <RosterGrid.Viewport range={activeView} label={rangeTitle}>
                    {isDay && daySchedule ? (
                      <>
                        <RosterGrid.Header corner="Görevlendirme sırası">
                          <RosterGrid.ColumnHeader
                            label={<span data-slot="day-all-day-header" className="text-meta whitespace-nowrap">Tüm gün</span>}
                          />
                          {daySchedule.hours.map((col) => (
                            <RosterGrid.ColumnHeader
                              key={col.hour}
                              label={
                                <span data-numeric="true" className="text-meta tabular-nums whitespace-nowrap">
                                  {col.label}
                                </span>
                              }
                            />
                          ))}
                        </RosterGrid.Header>
                        <RosterGrid.Body>
                          {daySchedule.rows.map((row) => {
                            const allDayEmpty = row.allDayItems.length === 0
                            const allDayAddLabel = `${row.person.name} için ${selectedDayShort} tarihine ekle`
                            return (
                              <RosterGrid.Row
                                key={row.person.id}
                                person={
                                  <RosterGrid.PersonCell
                                    name={<EntityLink kind="person" id={row.person.id}>{row.person.name}</EntityLink>}
                                    pointsLabel={row.person.pointsLabel}
                                    lastTaskLabel={row.person.lastTaskLabel}
                                  />
                                }
                              >
                                <RosterGrid.Cell
                                  isEmpty={allDayEmpty}
                                  overlay={allDayEmpty ? undefined : (
                                    <CellAddMenu
                                      personId={row.person.id}
                                      personName={row.person.name}
                                      day={selectedDay}
                                      exams={selectedDayExams}
                                      onCreateTask={openTaskCompose}
                                      onAssignSupervisor={openSupervisorDialog}
                                      onCreateExam={openExamForm}
                                      trigger={(
                                        <button
                                          type="button"
                                          aria-label={allDayAddLabel}
                                          className="absolute inset-0 z-0 cursor-pointer bg-transparent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring data-[state=open]:bg-surface-hover"
                                        />
                                      )}
                                    />
                                  )}
                                >
                                  {allDayEmpty ? (
                                    <CellAddMenu
                                      personId={row.person.id}
                                      personName={row.person.name}
                                      day={selectedDay}
                                      exams={selectedDayExams}
                                      onCreateTask={openTaskCompose}
                                      onAssignSupervisor={openSupervisorDialog}
                                      onCreateExam={openExamForm}
                                      trigger={<RosterGrid.EmptyCellButton label={allDayAddLabel} />}
                                    />
                                  ) : (
                                    row.allDayItems.map((item) => {
                                      const link = recordLink(
                                        { kind: item.kind === 'exam' ? 'exam' : 'task', id: item.recordId },
                                        `roster:${item.kind}:${item.recordId}:${row.person.id}:allday`,
                                      )
                                      const isOpen = opened?.kind === item.kind && opened.id === item.recordId
                                      return (
                                        <RosterGrid.Item
                                          key={item.id}
                                          kind={item.kind}
                                          status={item.status}
                                          label={item.label}
                                          title={item.title}
                                          href={link.href}
                                          focusKey={link['data-record-focus']}
                                          onLinkClick={link.onClick}
                                          selected={isOpen}
                                        />
                                      )
                                    })
                                  )}
                                </RosterGrid.Cell>
                                {row.slots.map((slot) => {
                                  const hourAddLabel = `${row.person.name} için ${selectedDayShort} ${slot.startTime} saatine ekle`
                                  return (
                                    <RosterGrid.Cell
                                      key={slot.hour}
                                      isEmpty={slot.isEmpty}
                                      overlay={slot.isEmpty ? undefined : (
                                        <CellAddMenu
                                          personId={row.person.id}
                                          personName={row.person.name}
                                          day={selectedDay}
                                          startTime={slot.startTime}
                                          endTime={slot.endTime}
                                          exams={selectedDayExams}
                                          onCreateTask={openTaskCompose}
                                          onAssignSupervisor={openSupervisorDialog}
                                          onCreateExam={openExamForm}
                                          trigger={(
                                            <button
                                              type="button"
                                              aria-label={hourAddLabel}
                                              className="absolute inset-0 z-0 cursor-pointer bg-transparent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring data-[state=open]:bg-surface-hover"
                                            />
                                          )}
                                        />
                                      )}
                                    >
                                      {slot.isEmpty ? (
                                        <CellAddMenu
                                          personId={row.person.id}
                                          personName={row.person.name}
                                          day={selectedDay}
                                          startTime={slot.startTime}
                                          endTime={slot.endTime}
                                          exams={selectedDayExams}
                                          onCreateTask={openTaskCompose}
                                          onAssignSupervisor={openSupervisorDialog}
                                          onCreateExam={openExamForm}
                                          trigger={<RosterGrid.EmptyCellButton label={hourAddLabel} />}
                                        />
                                      ) : (
                                        slot.items.map((item) => {
                                          if (item.kind === 'exam' || item.kind === 'task') {
                                            const link = recordLink(
                                              { kind: item.kind, id: item.recordId },
                                              `roster:${item.kind}:${item.recordId}:${row.person.id}:${slot.hour}`,
                                            )
                                            const isOpen = opened?.kind === item.kind && opened.id === item.recordId
                                            return (
                                              <RosterGrid.Item
                                                key={item.id}
                                                kind={item.kind}
                                                status={item.status}
                                                span={item.span}
                                                label={item.label}
                                                title={item.title}
                                                href={link.href}
                                                focusKey={link['data-record-focus']}
                                                onLinkClick={link.onClick}
                                                selected={isOpen}
                                              />
                                            )
                                          }
                                          return (
                                            <RosterGrid.Item
                                              key={item.id}
                                              kind={item.kind}
                                              status={item.status}
                                              span={item.span}
                                              label={item.label}
                                              title={item.title}
                                            />
                                          )
                                        })
                                      )}
                                    </RosterGrid.Cell>
                                  )
                                })}
                              </RosterGrid.Row>
                            )
                          })}
                        </RosterGrid.Body>
                      </>
                    ) : (
                      <>
                        <RosterGrid.Header corner="Görevlendirme sırası">
                          {board.days.map((col) => (
                            <RosterGrid.ColumnHeader
                              key={col.day}
                              day={col.day}
                              weekday={formatWeekdayShort(col.day)}
                              dayNumber={Number(col.day.slice(8))}
                              isToday={col.isToday}
                              isSelected={col.isSelected}
                              isWeekend={col.isWeekend}
                              compact={isMonth}
                              ariaLabel={formatDay(col.day, 'weekday')}
                              onSelect={() => selectDay(col.day)}
                            />
                          ))}
                        </RosterGrid.Header>
                        <RosterGrid.Body>
                          {board.rows.map((row) => (
                            <RosterGrid.Row
                              key={row.person.id}
                              person={
                                <RosterGrid.PersonCell
                                  name={<EntityLink kind="person" id={row.person.id}>{row.person.name}</EntityLink>}
                                  pointsLabel={row.person.pointsLabel}
                                  lastTaskLabel={row.person.lastTaskLabel}
                                />
                              }
                            >
                              {row.cells.map((cell, index) => {
                                const col = board.days[index]
                                const dayShort = formatDay(cell.day, 'short')
                                const dayExams = examsByDay.get(cell.day) ?? EMPTY_EXAMS
                                const addLabel = `${row.person.name} için ${dayShort} tarihine ekle`
                                return (
                                  <RosterGrid.Cell
                                    key={cell.day}
                                    isToday={col.isToday}
                                    isSelected={col.isSelected}
                                    isWeekend={col.isWeekend}
                                    isEmpty={cell.isEmpty}
                                    overlay={cell.isEmpty ? undefined : (
                                      <CellAddMenu
                                        personId={row.person.id}
                                        personName={row.person.name}
                                        day={cell.day}
                                        exams={dayExams}
                                        onCreateTask={openTaskCompose}
                                        onAssignSupervisor={openSupervisorDialog}
                                        onCreateExam={openExamForm}
                                        trigger={(
                                          <button
                                            type="button"
                                            aria-label={addLabel}
                                            className="absolute inset-0 z-0 cursor-pointer bg-transparent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring data-[state=open]:bg-surface-hover"
                                          />
                                        )}
                                      />
                                    )}
                                  >
                                    {cell.isEmpty ? (
                                      <CellAddMenu
                                        personId={row.person.id}
                                        personName={row.person.name}
                                        day={cell.day}
                                        exams={dayExams}
                                        onCreateTask={openTaskCompose}
                                        onAssignSupervisor={openSupervisorDialog}
                                        onCreateExam={openExamForm}
                                        trigger={<RosterGrid.EmptyCellButton label={addLabel} />}
                                      />
                                    ) : (
                                      <>
                                        {cell.visibleItems.map((item) => {
                                          if (item.kind === 'exam' || item.kind === 'task') {
                                            const link = recordLink(
                                              { kind: item.kind, id: item.recordId },
                                              `roster:${item.kind}:${item.recordId}:${row.person.id}`,
                                            )
                                            const isOpen = opened?.kind === item.kind && opened.id === item.recordId
                                            return (
                                              <RosterGrid.Item
                                                key={item.id}
                                                kind={item.kind}
                                                status={item.status}
                                                letter={isMonth ? item.letter : undefined}
                                                label={item.label}
                                                title={item.title}
                                                href={link.href}
                                                focusKey={link['data-record-focus']}
                                                onLinkClick={link.onClick}
                                                selected={isOpen}
                                              />
                                            )
                                          }
                                          return (
                                            <RosterGrid.Item
                                              key={item.id}
                                              kind={item.kind}
                                              status={item.status}
                                              letter={isMonth ? item.letter : undefined}
                                              label={item.label}
                                              title={item.title}
                                              onClick={() => selectDay(cell.day)}
                                            />
                                          )
                                        })}
                                        {cell.overflowLabel && (
                                          <RosterGrid.Overflow
                                            label={cell.overflowLabel}
                                            onClick={() => selectDay(cell.day)}
                                          />
                                        )}
                                      </>
                                    )}
                                  </RosterGrid.Cell>
                                )
                              })}
                            </RosterGrid.Row>
                          ))}
                        </RosterGrid.Body>
                      </>
                    )}
                  </RosterGrid.Viewport>
                  <RosterGrid.Legend range={activeView} />
                </div>
              </RosterGrid.Main>
            )}
            {showPanel && (
              <DepartmentDayPanel
                detail={board.selectedDay}
                exams={examsByDay.get(board.selectedDay.day) ?? EMPTY_EXAMS}
                backLabel={isMonth ? 'Ay' : 'Hafta'}
                onBack={split === false ? closePanel : undefined}
                onClose={isMonth && split === true ? closePanel : undefined}
                onCreateTask={openTaskCompose}
                onAssignSupervisor={openSupervisorDialog}
                onCreateExam={openExamForm}
                onDeleteLesson={canManage ? setDeletingLesson : undefined}
              />
            )}
          </RosterGrid.Layout>
        </RosterGrid>
        )
      ) : (
        <EmptyLine text="Bu gün iş yok" />
      )}

      {taskMounted && <TaskCompose open={taskOpen} onOpenChange={setTaskOpen} initial={taskInitial} />}
      {supervisorTarget && (
        <SupervisorAssignDialog
          exam={supervisorTarget.exam}
          open={supervisorOpen}
          onOpenChange={setSupervisorOpen}
          initialAssigneeId={supervisorTarget.initialAssigneeId}
        />
      )}
      <ExamForm department={department} open={examOpen} onOpenChange={setExamOpen} initial={examInitial} />
      {canManage && (
        <LessonDeleteDialog
          department={department}
          lesson={deletingLesson}
          onClose={() => setDeletingLesson(null)}
        />
      )}
    </div>
  )
}
