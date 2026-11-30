'use client'

import { useQuery } from '@tanstack/react-query'
import { calendarKeys } from './calendar-keys'
import { apiFetch } from '@/lib/api-client'
import type { CalendarExam, WeeklyScheduleEntry } from '@/features/calendar/types'

export function useCalendarExams(department: string) {
  return useQuery({
    queryKey: calendarKeys.exams(department),
    queryFn: async () => apiFetch<CalendarExam[]>(`/api/exams?department=${department}`),
  })
}

export function useWeeklySchedule(department: string) {
  return useQuery({
    queryKey: calendarKeys.schedule(department),
    queryFn: async () => apiFetch<WeeklyScheduleEntry[]>(`/api/weekly-schedule?department=${department}`),
  })
}
