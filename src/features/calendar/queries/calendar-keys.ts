import type { CalendarDomain } from '@/features/calendar/types'

export const calendarKeys = {
  all: ['calendar'] as const,
  department: (department: string) => [...calendarKeys.all, department] as const,
  domain: (department: string, domain: CalendarDomain) => [...calendarKeys.department(department), domain] as const,
  exams: (department: string) => calendarKeys.domain(department, 'exams'),
  schedule: (department: string) => calendarKeys.domain(department, 'schedule'),
  // One exam (Peek) sits under the exam list, so whatever makes the list stale makes it stale too.
  exam: (department: string, id: string) => [...calendarKeys.exams(department), 'record', id] as const,
}
