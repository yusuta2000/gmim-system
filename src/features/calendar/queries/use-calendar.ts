'use client'

import { skipToken, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { calendarKeys } from './calendar-keys'
import { apiFetch } from '@/lib/api-client'
import { istanbulDay } from '@/lib/format'
import { FRESH } from '@/lib/query-freshness'
import { invalidateFor } from '@/lib/query-invalidation'
import { taskKeys } from '@/features/tasks/queries/task-keys'
import { calendarPeriod } from '@/features/calendar/calendar-period'
import type { CalendarExam, CalendarTask, WeeklyScheduleEntry } from '@/features/calendar/types'

export function fetchCalendarExams(department: string): Promise<CalendarExam[]> {
  return apiFetch<CalendarExam[]>(`/api/exams?department=${department}`)
}

export function fetchWeeklySchedule(department: string): Promise<WeeklyScheduleEntry[]> {
  return apiFetch<WeeklyScheduleEntry[]>(`/api/weekly-schedule?department=${department}`)
}

export function useCalendarExams(department: string, enabled = true) {
  return useQuery({ queryKey: calendarKeys.exams(department), queryFn: () => fetchCalendarExams(department), staleTime: FRESH.short, enabled })
}

export function useWeeklySchedule(department: string, enabled = true) {
  return useQuery({ queryKey: calendarKeys.schedule(department), queryFn: () => fetchWeeklySchedule(department), enabled })
}

export function useDeleteWeeklySchedule(department: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => apiFetch(`/api/weekly-schedule?id=${id}`, { method: 'DELETE' }),
    onSuccess: async () => {
      await invalidateFor(queryClient, 'scheduleChanged', department)
      toast.success('Program kaydı silindi')
    },
    onError: (error) => toast.error(error.message),
  })
}

export function useExamCalendar(department: string, person: string | null, askedDay: string | null, exams: CalendarExam[] | undefined) {
  const visibleExams = person ? exams?.filter((exam) => exam.supervisors.some((row) => row.assistantId === person)) : exams
  const period = visibleExams && calendarPeriod(askedDay, visibleExams.map((exam) => exam.date.slice(0, 10)), istanbulDay())
  const query = period && new URLSearchParams({
    department, from: period.from, to: period.to, ...(person ? { assistantId: person } : {}),
  })
  const tasks = useQuery({
    // Task changes that refresh the Görevler lists also refresh the calendar.
    queryKey: [...taskKeys.department(department), 'calendar', period?.from, period?.to, person ?? ''],
    queryFn: query ? () => apiFetch<CalendarTask[]>(`/api/calendar/tasks?${query.toString()}`) : skipToken,
    staleTime: FRESH.short,
  })
  if (!period || !visibleExams) return null

  const month = period.selectedDay.slice(0, 7)
  return {
    period,
    exams: visibleExams,
    tasks: tasks.data ?? [],
    tasksError: tasks.isError,
    supervisions: visibleExams.filter((exam) => exam.date.startsWith(month)).length,
    taskCount: tasks.isSuccess && !tasks.isFetching ? tasks.data.filter((task) => task.date.startsWith(month)).length : undefined,
  }
}

export type ExamCalendar = NonNullable<ReturnType<typeof useExamCalendar>>
