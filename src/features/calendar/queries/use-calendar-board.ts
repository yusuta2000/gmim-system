'use client'

import { useCallback, useMemo } from 'react'
import { skipToken, useQuery } from '@tanstack/react-query'
import type { CalendarView } from '@/features/calendar/calendar-address'
import {
  buildCalendarBoard,
  calendarBoardRange,
  type BoardRange,
  type CalendarBoard,
} from '@/features/calendar/calendar-board'
import { useCalendarExams, useWeeklySchedule } from '@/features/calendar/queries/use-calendar'
import type { CalendarExam, CalendarTask } from '@/features/calendar/types'
import { usePoints } from '@/features/points/queries/use-points'
import { taskKeys } from '@/features/tasks/queries/task-keys'
import { apiFetch } from '@/lib/api-client'
import { istanbulDay } from '@/lib/format'
import { FRESH } from '@/lib/query-freshness'

export type UseCalendarBoardOptions = {
  department: string
  selectedDay: string
  view: CalendarView
  // Role visibility (ADR-0002): must be false for Ar.Gör so no manager/board queries fire.
  enabled: boolean
  today?: string
  maxVisibleItems?: number
}

export type CalendarBoardQueryResult = {
  board: CalendarBoard | null
  examsByDay: ReadonlyMap<string, readonly CalendarExam[]>
  range: BoardRange
  isLoading: boolean
  isError: boolean
  refetch: () => void
}

export function useCalendarBoard(options: UseCalendarBoardOptions): CalendarBoardQueryResult {
  const { department, selectedDay, view, enabled, maxVisibleItems } = options
  const today = options.today ?? istanbulDay()
  const range = useMemo(() => calendarBoardRange(selectedDay, view), [selectedDay, view])

  const exams = useCalendarExams(department, enabled)
  const schedule = useWeeklySchedule(department, enabled)
  const points = usePoints(department, enabled)
  const tasks = useQuery({
    queryKey: [...taskKeys.department(department), 'calendar', range.from, range.to, ''],
    queryFn: enabled
      ? () => {
          const query = new URLSearchParams({ department, from: range.from, to: range.to })
          return apiFetch<CalendarTask[]>(`/api/calendar/tasks?${query.toString()}`)
        }
      : skipToken,
    staleTime: FRESH.short,
  })

  const refetchExams = exams.refetch
  const refetchSchedule = schedule.refetch
  const refetchPoints = points.refetch
  const refetchTasks = tasks.refetch

  const refetch = useCallback(() => {
    void Promise.all([refetchExams(), refetchSchedule(), refetchPoints(), refetchTasks()])
  }, [refetchExams, refetchSchedule, refetchPoints, refetchTasks])

  const isError = enabled && (exams.isError || schedule.isError || points.isError || tasks.isError)
  const hasAllData = Boolean(points.data && exams.data && tasks.data && schedule.data)
  const isLoading = enabled && !isError && !hasAllData

  const examsByDay = useMemo(() => {
    const map = new Map<string, CalendarExam[]>()
    if (!enabled || !exams.data) return map
    for (const exam of exams.data) {
      const day = exam.date.slice(0, 10)
      const list = map.get(day)
      if (list) list.push(exam)
      else map.set(day, [exam])
    }
    for (const list of map.values()) {
      list.sort((a, b) => a.timeSlot.localeCompare(b.timeSlot) || a.courseCode.localeCompare(b.courseCode, 'tr'))
    }
    return map
  }, [enabled, exams.data])

  const board = useMemo(() => {
    if (!enabled || !points.data || !exams.data || !tasks.data || !schedule.data) return null
    return buildCalendarBoard({
      range,
      selectedDay,
      today,
      people: points.data.people,
      exams: exams.data,
      tasks: tasks.data,
      schedule: schedule.data,
      maxVisibleItems,
    })
  }, [enabled, range, selectedDay, today, points.data, exams.data, tasks.data, schedule.data, maxVisibleItems])

  return { board, examsByDay, range, isLoading, isError, refetch }
}
