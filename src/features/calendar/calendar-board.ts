import { supervisorConflicts } from '@/features/calendar/availability'
import type { CalendarView } from '@/features/calendar/calendar-address'
import { examWeekday } from '@/features/calendar/exam-date'
import { supervisorCount } from '@/features/calendar/supervisor-count'
import type { CalendarStatus } from '@/components/design-system/calendar-status'
import type { CalendarExam, CalendarTask, WeeklyScheduleEntry } from '@/features/calendar/types'
import type { PointPerson } from '@/features/points/types'
import { formatMissing, formatPoints, formatTimeSlot } from '@/lib/format'

const DAY_MS = 86_400_000
const DEFAULT_MAX_VISIBLE = 2

export type BoardItemKind = 'exam' | 'task' | 'lesson' | 'absence'
export type BoardItemStatus = CalendarStatus

// A task's calendar status: approved → accepted; assigned → waits for its assignee's answer; reported → waits for approval.
export function taskCalendarStatus(status: CalendarTask['status']): Exclude<CalendarStatus, 'rejected'> {
  if (status === 'approved') return 'accepted'
  return status === 'assigned' ? 'pending' : 'awaiting-approval'
}

export const BOARD_ITEM_LETTER: Record<BoardItemKind, string> = {
  exam: 'S',
  task: 'G',
  lesson: 'D',
  absence: 'Y',
}

export type BoardRange = {
  from: string
  to: string
  days: readonly string[]
}

export type BoardPerson = {
  id: string
  name: string
  role: 'user' | 'admin'
  rank: number
  totalPoints: number
  pointsLabel: string
  lastTaskDate: string | null
  daysSinceLastTask: number | null
  lastTaskLabel: string
}

export type BoardCellItem = {
  id: string
  recordId: string
  kind: BoardItemKind
  letter: string
  label: string
  title: string
  timeSlot: string | null
  startTime: string | null
  endTime: string | null
  allDay: boolean
  status?: Exclude<CalendarStatus, 'rejected'>
}

export type BoardCell = {
  personId: string
  day: string
  items: readonly BoardCellItem[]
  visibleItems: readonly BoardCellItem[]
  overflowCount: number
  overflowLabel: string | null
  allDayItems: readonly BoardCellItem[]
  timedItems: readonly BoardCellItem[]
  isEmpty: boolean
}

export type BoardDaySummary = {
  examCount: number
  taskCount: number
  lessonPersonCount: number
  freePersonCount: number
  label: string
}

export type BoardDayColumn = {
  day: string
  isToday: boolean
  isSelected: boolean
  isWeekend: boolean
  summary: BoardDaySummary
}

export type BoardRow = {
  person: BoardPerson
  cells: readonly BoardCell[]
  cellByDay: Readonly<Record<string, BoardCell>>
}

export type BoardExamSupervisor = {
  id: string
  name: string
  status: BoardItemStatus
}

export type BoardDayExamItem = {
  id: string
  recordId: string
  kind: 'exam'
  courseCode: string
  courseName: string
  title: string
  timeSlot: string
  startTime: string
  endTime: string | null
  classroom: string | null
  assignedCount: number
  requiredCount: number
  missingCount: number
  countLabel: string
  missingLabel: string | null
  supervisors: readonly BoardExamSupervisor[]
}

export type BoardDayTaskItem = {
  id: string
  recordId: string
  kind: 'task'
  title: string
  assistantId: string
  assistantName: string
  status: Exclude<CalendarStatus, 'rejected'>
  allDay: true
  allDayLabel: 'Tüm gün'
  points: number
  categoryName: string | null
}

export type BoardDayWorkItem = BoardDayExamItem | BoardDayTaskItem

export type BoardDayPersonStatus = {
  person: BoardPerson
  isFree: boolean
  items: readonly BoardCellItem[]
  statusEntries: readonly string[]
  statusText: string
}

export type BoardDayDetail = {
  day: string
  summary: BoardDaySummary
  items: readonly BoardDayWorkItem[]
  people: readonly BoardDayPersonStatus[]
  emptyLabel: 'Bu gün iş yok'
}

export type CalendarBoard = {
  range: BoardRange
  days: readonly BoardDayColumn[]
  rows: readonly BoardRow[]
  selectedDay: BoardDayDetail
}

export type CalendarBoardInput = {
  range: { from: string; to: string }
  selectedDay: string
  today: string
  people: readonly PointPerson[]
  exams: readonly CalendarExam[]
  tasks: readonly CalendarTask[]
  schedule: readonly WeeklyScheduleEntry[]
  maxVisibleItems?: number
}

export type BoardSlotAvailability = {
  available: boolean
  overlappingExam: boolean
  lesson: boolean
  sameDayExam: boolean
}

export const BOARD_DAY_FIRST_HOUR = 8
export const BOARD_DAY_LAST_HOUR = 20
export const BOARD_DAY_HOURS: readonly number[] = Array.from(
  { length: BOARD_DAY_LAST_HOUR - BOARD_DAY_FIRST_HOUR },
  (_, index) => BOARD_DAY_FIRST_HOUR + index,
)

export type BoardHourColumn = {
  hour: number
  startTime: string
  endTime: string
  label: string
}

export type BoardHourSpan = 'single' | 'start' | 'middle' | 'end'

export type BoardHourSlotItem = BoardCellItem & {
  span: BoardHourSpan
}

export type BoardHourSlot = {
  hour: number
  startTime: string
  endTime: string
  items: readonly BoardHourSlotItem[]
  isEmpty: boolean
  hasConflict: boolean
}

export type BoardDayHourRow = {
  person: BoardPerson
  allDayItems: readonly BoardCellItem[]
  slots: readonly BoardHourSlot[]
}

export type BoardDayHourSchedule = {
  day: string
  hours: readonly BoardHourColumn[]
  rows: readonly BoardDayHourRow[]
}

function addDays(day: string, offset: number): string {
  return new Date(Date.parse(`${day}T00:00:00.000Z`) + offset * DAY_MS).toISOString().slice(0, 10)
}

function diffDays(laterDay: string, earlierDay: string): number {
  return Math.round((Date.parse(`${laterDay}T00:00:00.000Z`) - Date.parse(`${earlierDay}T00:00:00.000Z`)) / DAY_MS)
}

function enumerateDays(from: string, to: string): string[] {
  if (from > to) return []
  const count = diffDays(to, from) + 1
  return Array.from({ length: count }, (_, index) => addDays(from, index))
}

function normalizeDay(value: string | null | undefined): string | null {
  if (!value) return null
  return value.slice(0, 10)
}

export function calendarBoardRange(selectedDay: string, view: CalendarView): BoardRange {
  if (view === 'day') {
    return { from: selectedDay, to: selectedDay, days: [selectedDay] }
  }
  const weekday = examWeekday(selectedDay) // 1 = Monday .. 7 = Sunday
  const monday = addDays(selectedDay, -(weekday - 1))
  const length = view === 'month' ? 28 : 7
  const to = addDays(monday, length - 1)
  return { from: monday, to, days: enumerateDays(monday, to) }
}

function formatLastTaskLabel(daysSince: number | null): string {
  if (daysSince === null) return 'Görev yok'
  if (daysSince <= 0) return 'Bugün'
  return `${daysSince} gün önce`
}

function buildPerson(person: PointPerson, today: string): BoardPerson {
  const lastTaskDate = normalizeDay(person.lastTaskDate ?? person.details?.lastTaskDate ?? null)
  const daysSinceLastTask = lastTaskDate ? diffDays(today, lastTaskDate) : null
  return {
    id: person.id,
    name: person.name,
    role: person.role,
    rank: person.rank as number,
    totalPoints: person.totalPoints,
    pointsLabel: formatPoints(person.totalPoints),
    lastTaskDate,
    daysSinceLastTask,
    lastTaskLabel: formatLastTaskLabel(daysSinceLastTask),
  }
}

const SLOT_SPLIT = /\s*[-–]\s*/
const TIME_RE = /^(\d{1,2}):(\d{2})$/
const KIND_ORDER: Record<BoardItemKind, number> = { exam: 0, lesson: 1, absence: 2, task: 3 }

function splitTimeSlot(slot: string): { startTime: string; endTime: string | null } {
  const [start, end] = slot.split(SLOT_SPLIT)
  return { startTime: start?.trim() || slot, endTime: end?.trim() || null }
}

function startMinutes(time: string | null): number {
  if (!time) return Number.MAX_SAFE_INTEGER
  const match = time.match(TIME_RE)
  return match ? Number(match[1]) * 60 + Number(match[2]) : Number.MAX_SAFE_INTEGER - 1
}

function compareCellItems(a: BoardCellItem, b: BoardCellItem): number {
  if (a.allDay !== b.allDay) return a.allDay ? 1 : -1
  const timeDiff = startMinutes(a.startTime) - startMinutes(b.startTime)
  if (timeDiff !== 0) return timeDiff
  const kindDiff = KIND_ORDER[a.kind] - KIND_ORDER[b.kind]
  if (kindDiff !== 0) return kindDiff
  return a.label.localeCompare(b.label, 'tr') || a.id.localeCompare(b.id)
}

function pushToMap<K, V>(map: Map<K, V[]>, key: K, value: V) {
  const list = map.get(key)
  if (list) list.push(value)
  else map.set(key, [value])
}

function formatDaySummary(examCount: number, taskCount: number, lessonPersonCount: number, freePersonCount: number): string {
  const work: string[] = []
  if (examCount > 0) work.push(`${examCount} sınav`)
  if (taskCount > 0) work.push(`${taskCount} görev`)
  if (lessonPersonCount > 0) work.push(`${lessonPersonCount} ders`)
  const free = freePersonCount > 0 ? `${freePersonCount} kişi boş` : ''
  if (work.length > 0 && free) return `${work.join(', ')}; ${free}`
  if (work.length > 0) return work.join(', ')
  return free
}

function formatPersonStatusEntry(item: BoardCellItem): string {
  if (item.allDay) return `Tüm gün ${item.label}`
  const time = item.timeSlot ? formatTimeSlot(item.timeSlot) : ''
  return time ? `${time} ${item.label}` : item.label
}

function buildDayExamItem(exam: CalendarExam): BoardDayExamItem {
  const { startTime, endTime } = splitTimeSlot(exam.timeSlot)
  const assignedCount = exam.supervisors.length
  const requiredCount = exam.requiredSupervisors
  const missingCount = Math.max(0, requiredCount - assignedCount)
  const supervisors: BoardExamSupervisor[] = [
    ...exam.supervisors.map((row) => ({
      id: row.assistantId,
      name: row.assistant.name,
      status: row.status,
    })),
    ...(exam.declined ?? []).map((row) => ({
      id: row.id,
      name: row.name,
      status: 'rejected' as const,
    })),
  ]
  return {
    id: `exam:${exam.id}`,
    recordId: exam.id,
    kind: 'exam',
    courseCode: exam.courseCode,
    courseName: exam.courseName,
    title: `${exam.courseCode} ${exam.courseName}`,
    timeSlot: formatTimeSlot(exam.timeSlot),
    startTime,
    endTime,
    classroom: exam.classroom,
    assignedCount,
    requiredCount,
    missingCount,
    countLabel: supervisorCount(assignedCount, requiredCount),
    missingLabel: formatMissing(missingCount) || null,
    supervisors,
  }
}

function buildDayTaskItem(task: CalendarTask): BoardDayTaskItem {
  return {
    id: `task:${task.id}`,
    recordId: task.id,
    kind: 'task',
    title: task.description,
    assistantId: task.assistant.id,
    assistantName: task.assistant.name,
    status: taskCalendarStatus(task.status),
    allDay: true,
    allDayLabel: 'Tüm gün',
    points: task.points,
    categoryName: task.category?.name ?? null,
  }
}

function compareDayWorkItems(a: BoardDayWorkItem, b: BoardDayWorkItem): number {
  if (a.kind !== b.kind) return a.kind === 'exam' ? -1 : 1
  if (a.kind === 'exam' && b.kind === 'exam') {
    const timeDiff = startMinutes(a.startTime) - startMinutes(b.startTime)
    if (timeDiff !== 0) return timeDiff
  }
  return a.title.localeCompare(b.title, 'tr') || a.id.localeCompare(b.id)
}

export function buildCalendarBoard(input: CalendarBoardInput): CalendarBoard {
  const maxVisible = input.maxVisibleItems ?? DEFAULT_MAX_VISIBLE
  const daysList = enumerateDays(input.range.from, input.range.to)
  const daySet = new Set(daysList)

  const rankedPeople = input.people
    .filter((person) => person.isActive && (person.role === 'user' || person.role === 'admin') && person.rank !== null)
    .toSorted((a, b) => (a.rank as number) - (b.rank as number))
    .map((person) => buildPerson(person, input.today))

  // Index cell items and day-level work in one pass over exams, tasks, and schedule.
  const itemsByCell = new Map<string, BoardCellItem[]>()
  const examsByDay = new Map<string, CalendarExam[]>()
  const tasksByDay = new Map<string, CalendarTask[]>()

  for (const exam of input.exams) {
    const day = exam.date.slice(0, 10)
    if (!daySet.has(day)) continue
    pushToMap(examsByDay, day, exam)
    const { startTime, endTime } = splitTimeSlot(exam.timeSlot)
    const formattedSlot = formatTimeSlot(exam.timeSlot)
    for (const supervisor of exam.supervisors) {
      pushToMap(itemsByCell, `${supervisor.assistantId}|${day}`, {
        id: `exam:${exam.id}`,
        recordId: exam.id,
        kind: 'exam',
        letter: BOARD_ITEM_LETTER.exam,
        label: exam.courseCode,
        title: `${exam.courseCode} ${exam.courseName}`,
        timeSlot: formattedSlot,
        startTime,
        endTime,
        allDay: false,
        status: supervisor.status,
      })
    }
  }

  for (const task of input.tasks) {
    const day = task.date.slice(0, 10)
    if (!daySet.has(day)) continue
    pushToMap(tasksByDay, day, task)
    pushToMap(itemsByCell, `${task.assistant.id}|${day}`, {
      id: `task:${task.id}`,
      recordId: task.id,
      kind: 'task',
      letter: BOARD_ITEM_LETTER.task,
      label: task.description,
      title: task.description,
      timeSlot: null,
      startTime: null,
      endTime: null,
      allDay: true,
      status: taskCalendarStatus(task.status),
    })
  }

  const lessonsByPersonWeekday = new Map<string, WeeklyScheduleEntry[]>()
  for (const entry of input.schedule) {
    pushToMap(lessonsByPersonWeekday, `${entry.assistantId}|${entry.dayOfWeek}`, entry)
  }

  const dayWeekdays = daysList.map((day) => examWeekday(day))
  const lessonPeopleByDay = new Map<string, number>()

  for (const person of rankedPeople) {
    for (let i = 0; i < daysList.length; i += 1) {
      const day = daysList[i]
      const lessons = lessonsByPersonWeekday.get(`${person.id}|${dayWeekdays[i]}`)
      if (!lessons) continue
      lessonPeopleByDay.set(day, (lessonPeopleByDay.get(day) ?? 0) + 1)
      for (const entry of lessons) {
        const { startTime, endTime } = splitTimeSlot(entry.timeSlot)
        pushToMap(itemsByCell, `${person.id}|${day}`, {
          id: `lesson:${entry.id}:${day}`,
          recordId: entry.id,
          kind: 'lesson',
          letter: BOARD_ITEM_LETTER.lesson,
          label: entry.description,
          title: entry.description,
          timeSlot: formatTimeSlot(entry.timeSlot),
          startTime,
          endTime,
          allDay: false,
        })
      }
    }
  }

  const freePeopleByDay = new Map<string, number>()

  const rows: BoardRow[] = rankedPeople.map((person) => {
    const cells: BoardCell[] = daysList.map((day) => {
      const items = (itemsByCell.get(`${person.id}|${day}`) ?? []).toSorted(compareCellItems)
      const visibleItems = items.slice(0, maxVisible)
      const overflowCount = Math.max(0, items.length - visibleItems.length)
      const allDayItems: BoardCellItem[] = []
      const timedItems: BoardCellItem[] = []
      for (const item of items) {
        if (item.allDay) allDayItems.push(item)
        else timedItems.push(item)
      }
      const isEmpty = items.length === 0
      if (isEmpty) freePeopleByDay.set(day, (freePeopleByDay.get(day) ?? 0) + 1)
      return {
        personId: person.id,
        day,
        items,
        visibleItems,
        overflowCount,
        overflowLabel: overflowCount > 0 ? `+${overflowCount}` : null,
        allDayItems,
        timedItems,
        isEmpty,
      }
    })
    const cellByDay: Record<string, BoardCell> = {}
    for (const cell of cells) cellByDay[cell.day] = cell
    return { person, cells, cellByDay }
  })

  const summaryByDay = new Map<string, BoardDaySummary>()
  const days: BoardDayColumn[] = daysList.map((day, index) => {
    const examCount = examsByDay.get(day)?.length ?? 0
    const taskCount = tasksByDay.get(day)?.length ?? 0
    const lessonPersonCount = lessonPeopleByDay.get(day) ?? 0
    const freePersonCount = freePeopleByDay.get(day) ?? 0
    const summary: BoardDaySummary = {
      examCount,
      taskCount,
      lessonPersonCount,
      freePersonCount,
      label: formatDaySummary(examCount, taskCount, lessonPersonCount, freePersonCount),
    }
    summaryByDay.set(day, summary)
    return {
      day,
      isToday: day === input.today,
      isSelected: day === input.selectedDay,
      isWeekend: dayWeekdays[index] >= 6,
      summary,
    }
  })

  const selectedSummary = summaryByDay.get(input.selectedDay) ?? {
    examCount: 0,
    taskCount: 0,
    lessonPersonCount: 0,
    freePersonCount: rankedPeople.length,
    label: formatDaySummary(0, 0, 0, rankedPeople.length),
  }

  const selectedWorkItems: BoardDayWorkItem[] = [
    ...(examsByDay.get(input.selectedDay) ?? []).map(buildDayExamItem),
    ...(tasksByDay.get(input.selectedDay) ?? []).map(buildDayTaskItem),
  ].toSorted(compareDayWorkItems)

  const selectedPeople: BoardDayPersonStatus[] = rows.map((row) => {
    const cell = row.cellByDay[input.selectedDay]
    const items = cell?.items ?? []
    const isFree = items.length === 0
    const statusEntries = items.map(formatPersonStatusEntry)
    return {
      person: row.person,
      isFree,
      items,
      statusEntries,
      statusText: isFree ? 'Boş' : statusEntries.join(', '),
    }
  })

  return {
    range: { from: input.range.from, to: input.range.to, days: daysList },
    days,
    rows,
    selectedDay: {
      day: input.selectedDay,
      summary: selectedSummary,
      items: selectedWorkItems,
      people: selectedPeople,
      emptyLabel: 'Bu gün iş yok',
    },
  }
}

export function slotAvailability(
  board: CalendarBoard,
  personId: string,
  day: string,
  timeSlot: string,
  excludeExamId?: string,
): BoardSlotAvailability {
  const row = board.rows.find((candidate) => candidate.person.id === personId)
  const cell = row?.cellByDay[day]
  if (!cell) {
    return { available: true, overlappingExam: false, lesson: false, sameDayExam: false }
  }

  const weekday = examWeekday(day)
  const sameDayDuties = cell.timedItems
    .filter((item) => item.kind === 'exam' && item.recordId !== excludeExamId)
    .map((item) => ({ assistantId: personId, timeSlot: item.timeSlot }))
  const dayLessons = cell.timedItems
    .filter((item) => item.kind === 'lesson' && item.timeSlot)
    .map((item) => ({ assistantId: personId, dayOfWeek: weekday, timeSlot: item.timeSlot as string }))

  const { overlappingExam, lesson, sameDay } = supervisorConflicts(
    { date: `${day}T00:00:00.000Z`, timeSlot },
    personId,
    dayLessons,
    sameDayDuties,
  )
  return {
    available: !overlappingExam && !lesson,
    overlappingExam,
    lesson,
    sameDayExam: sameDay,
  }
}

function formatHour(hour: number): string {
  return `${String(hour).padStart(2, '0')}:00`
}

function itemMinuteRange(item: BoardCellItem): [number, number] | null {
  const start = startMinutes(item.startTime)
  if (start >= Number.MAX_SAFE_INTEGER - 1) return null
  const parsedEnd = item.endTime ? startMinutes(item.endTime) : Number.MAX_SAFE_INTEGER
  const end = parsedEnd < Number.MAX_SAFE_INTEGER - 1 && parsedEnd > start ? parsedEnd : start + 60
  return [start, end]
}

function hasMinuteOverlap(entries: readonly { start: number; end: number }[]): boolean {
  for (let i = 0; i < entries.length; i += 1) {
    for (let j = i + 1; j < entries.length; j += 1) {
      if (entries[i].start < entries[j].end && entries[j].start < entries[i].end) {
        return true
      }
    }
  }
  return false
}

const DAY_HOUR_COLUMNS: readonly BoardHourColumn[] = BOARD_DAY_HOURS.map((hour) => {
  const startTime = formatHour(hour)
  return {
    hour,
    startTime,
    endTime: formatHour(hour + 1),
    label: startTime,
  }
})

function hourSpanPosition(hour: number, firstHour: number, lastHour: number): BoardHourSpan {
  if (firstHour === lastHour) return 'single'
  if (hour === firstHour) return 'start'
  if (hour === lastHour) return 'end'
  return 'middle'
}

export function buildBoardDayHours(board: CalendarBoard, day = board.selectedDay.day): BoardDayHourSchedule {
  const rows: BoardDayHourRow[] = board.rows.map((row) => {
    const cell = row.cellByDay[day]
    const allDayItems = cell?.allDayItems ?? []
    const timedRanges: { item: BoardCellItem; start: number; end: number; firstHour: number; lastHour: number }[] = []
    for (const item of cell?.timedItems ?? []) {
      const range = itemMinuteRange(item)
      if (!range) continue
      const firstHour = Math.max(BOARD_DAY_FIRST_HOUR, Math.floor(range[0] / 60))
      const lastHour = Math.min(BOARD_DAY_LAST_HOUR - 1, Math.floor((range[1] - 1) / 60))
      if (firstHour > lastHour) continue
      timedRanges.push({ item, start: range[0], end: range[1], firstHour, lastHour })
    }

    const slots: BoardHourSlot[] = DAY_HOUR_COLUMNS.map((col) => {
      const matching = timedRanges.filter((entry) => col.hour >= entry.firstHour && col.hour <= entry.lastHour)
      return {
        hour: col.hour,
        startTime: col.startTime,
        endTime: col.endTime,
        items: matching.map((entry) => ({
          ...entry.item,
          span: hourSpanPosition(col.hour, entry.firstHour, entry.lastHour),
        })),
        isEmpty: matching.length === 0,
        hasConflict: matching.length > 1 && hasMinuteOverlap(matching),
      }
    })

    return { person: row.person, allDayItems, slots }
  })

  return { day, hours: DAY_HOUR_COLUMNS, rows }
}
