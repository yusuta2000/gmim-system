'use client'

import { useQuery } from '@tanstack/react-query'
import { calendarKeys } from './calendar-keys'
import { apiFetch } from '@/lib/api-client'
import { FRESH } from '@/lib/query-freshness'
import type { CalendarExam, WeeklyScheduleEntry } from '@/features/calendar/types'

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
