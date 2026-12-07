'use client'

import { createPortal } from 'react-dom'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { EmptyLine, ErrorBlock, RosterGrid, SegmentedSwitch } from '@/components/design-system'
import { Button } from '@/components/ui/button'
import type { CalendarView } from '@/features/calendar/calendar-address'
import { useCalendarBoard } from '@/features/calendar/queries/use-calendar-board'
import { formatDay, formatWeekdayShort, formatWeekRange, istanbulDay } from '@/lib/format'

const DAY_MS = 86_400_000
const ISO_DAY_RE = /^(\d{4})-(\d{2})-(\d{2})$/
// Gün and Ay are hidden in the Bölüm view switcher until tickets 08 and 09 implement them.
const DEPARTMENT_VIEWS = [{ key: 'week', label: 'Hafta' }] as const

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
  viewSlot: HTMLElement | null
  onReplace: (changes: Record<string, string | null>) => void
}

// Bölüm · Hafta yüzü (E5-04): kişi × gün çizelgesi.
export function DepartmentCalendarFace({
  department,
  askedDay,
  view,
  canManage,
  viewSlot,
  onReplace,
}: DepartmentCalendarFaceProps) {
  const today = istanbulDay()
  const selectedDay = validDay(askedDay) ?? today
  // Only week is active in ticket 04; tickets 08 and 09 open month and day views.
  const activeView: CalendarView = view === 'week' ? 'week' : 'week'

  const { board, range, isLoading, isError, refetch } = useCalendarBoard({
    department,
    selectedDay,
    view: activeView,
    enabled: canManage,
    today,
  })

  const rangeTitle = formatWeekRange(range.from, range.to)

  const viewSwitch = (
    <SegmentedSwitch
      label="Görünüm"
      options={DEPARTMENT_VIEWS}
      value="week"
      onChange={() => onReplace({ view: 'week' })}
      compact
      className={viewSlot === undefined ? 'ml-auto' : undefined}
    />
  )

  return (
    <div data-face="bolum" className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <h2 aria-live="polite" className="mr-2 text-figure">{rangeTitle}</h2>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Önceki hafta"
          onClick={() => onReplace({ date: shiftDay(selectedDay, -7) })}
        >
          <ChevronLeft aria-hidden="true" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Sonraki hafta"
          onClick={() => onReplace({ date: shiftDay(selectedDay, 7) })}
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
        {viewSlot ? createPortal(viewSwitch, viewSlot) : <div className="ml-auto">{viewSwitch}</div>}
      </div>

      {isLoading ? (
        <RosterGrid.Skeleton rows={6} columns={7} />
      ) : isError ? (
        <ErrorBlock message="Takvim yüklenemedi." onRetry={refetch} />
      ) : board && board.rows.length > 0 ? (
        <RosterGrid>
          <RosterGrid.Viewport label={rangeTitle}>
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
                  ariaLabel={formatDay(col.day, 'weekday')}
                  onSelect={() => onReplace({ date: col.day })}
                />
              ))}
            </RosterGrid.Header>
            <RosterGrid.Body>
              {board.rows.map((row) => (
                <RosterGrid.Row
                  key={row.person.id}
                  person={
                    <RosterGrid.PersonCell
                      name={row.person.name}
                      pointsLabel={row.person.pointsLabel}
                      lastTaskLabel={row.person.lastTaskLabel}
                    />
                  }
                >
                  {row.cells.map((cell, index) => {
                    const col = board.days[index]
                    const dayShort = formatDay(cell.day, 'short')
                    return (
                      <RosterGrid.Cell
                        key={cell.day}
                        isToday={col.isToday}
                        isSelected={col.isSelected}
                        isWeekend={col.isWeekend}
                        isEmpty={cell.isEmpty}
                      >
                        {cell.isEmpty ? (
                          <RosterGrid.EmptyCellButton
                            label={`${row.person.name} için ${dayShort} tarihine ekle`}
                            onClick={() => onReplace({ date: cell.day })}
                          />
                        ) : (
                          <>
                            {cell.visibleItems.map((item) => (
                              <RosterGrid.Item
                                key={item.id}
                                kind={item.kind}
                                status={item.status}
                                label={item.label}
                                title={item.title}
                              />
                            ))}
                            {cell.overflowLabel && <RosterGrid.Overflow label={cell.overflowLabel} />}
                          </>
                        )}
                      </RosterGrid.Cell>
                    )
                  })}
                </RosterGrid.Row>
              ))}
            </RosterGrid.Body>
          </RosterGrid.Viewport>
          <RosterGrid.Legend />
        </RosterGrid>
      ) : (
        <EmptyLine text="Bu gün iş yok" />
      )}
    </div>
  )
}
