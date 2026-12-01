export type CalendarSupervisor = {
  id: string
  assistantId: string
  assistant: { id: string; name: string }
  status: 'pending' | 'accepted'
}

export type CalendarExam = {
  id: string
  courseCode: string
  courseName: string
  instructor: string
  date: string
  day: string
  timeSlot: string
  classroom: string | null
  requiredSupervisors: number
  notes: string | null
  supervisors: CalendarSupervisor[]
  declined: { id: string; name: string }[]
  categoryId: string | null
  // Sent to managers only: the people list of the exam's own department (a dekan can open the other department's exam).
  department?: 'GMIM' | 'DUIM'
}

export type WeeklyScheduleEntry = {
  id: string
  assistantId: string
  dayOfWeek: number
  timeSlot: string
  description: string
  assistant: { id: string; name: string }
}

export type CalendarView = 'month' | 'week' | 'agenda'
export type CalendarDomain = 'exams' | 'schedule'
