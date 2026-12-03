'use client'

import { useQuery } from '@tanstack/react-query'
import { calendarKeys } from './calendar-keys'
import { apiFetch } from '@/lib/api-client'
import { FRESH } from '@/lib/query-freshness'
import { taskKeys } from '@/features/tasks/queries/task-keys'
import type { CalendarExam, CalendarTask, WeeklyScheduleEntry } from '@/features/calendar/types'

export function fetchCalendarExams(department: string): Promise<CalendarExam[]> {
  return apiFetch<CalendarExam[]>(`/api/exams?department=${department}`)
}

export function fetchWeeklySchedule(department: string): Promise<WeeklyScheduleEntry[]> {
  return apiFetch<WeeklyScheduleEntry[]>(`/api/weekly-schedule?department=${department}`)
}

export function useCalendarExams(department: string) {
  return useQuery({ queryKey: calendarKeys.exams(department), queryFn: () => fetchCalendarExams(department), staleTime: FRESH.short })
}

export function useWeeklySchedule(department: string) {
  return useQuery({ queryKey: calendarKeys.schedule(department), queryFn: () => fetchWeeklySchedule(department) })
}

// The tasks between two days (one person's for a manager's person calendar). The key sits under the department's task
// lists, so every task change that refreshes the Görevler lists refreshes the calendar too.
export function useCalendarTasks(department: string, from: string, to: string, person: string | null) {
  const query = new URLSearchParams({ department, from, to, ...(person ? { assistantId: person } : {}) })
  return useQuery({
    queryKey: [...taskKeys.department(department), 'calendar', from, to, person ?? ''],
    queryFn: () => apiFetch<CalendarTask[]>(`/api/calendar/tasks?${query.toString()}`),
    staleTime: FRESH.short,
  })
}
