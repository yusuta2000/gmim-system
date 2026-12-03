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
  // Ar.Gör only (ADR-0002 madde 1a): the other active supervisors of their own exam, by name; managers read supervisors.
  coSupervisors?: { id: string; name: string }[]
  categoryId: string | null
  // Sent to managers only: the people list of the exam's own department (a dekan can open the other department's exam).
  department?: 'GMIM' | 'DUIM'
  // Managers only: the version to send as `expectedUpdatedAt` when editing (ISO).
  updatedAt?: string
}

// PATCH /api/exams/[id]: the exam as saved, how many people got a notification, who has another exam that day, and a
// changed barem suggestion for the manager to decide on.
export type ExamBaremOffer = {
  impactToken: string
  toId: string
  toName: string
  toPoints: number
  tasks: { taskId: string; assistantId: string; assistantName: string; status: string; fromCategoryName: string | null; fromPoints: number }[]
}
export type ExamUpdateResult = { exam: CalendarExam; notified: number; sameDay: string[]; barem: ExamBaremOffer | null }
export type ApplyBaremResult = { applied: string[]; skipped: { taskId: string; assistantName: string; reason: string }[]; message: string }

export type WeeklyScheduleEntry = {
  id: string
  assistantId: string
  dayOfWeek: number
  timeSlot: string
  description: string
  assistant: { id: string; name: string }
}

// GET /api/calendar/tasks: a task on its day (spec 2026-12-03 §1).
export type CalendarTask = {
  id: string
  date: string
  description: string
  status: 'pending' | 'assigned' | 'approved'
  points: number
  source: string
  assistant: { id: string; name: string }
  category: { id: string; name: string } | null
}

export type CalendarView = 'month' | 'week' | 'agenda'
export type CalendarDomain = 'exams' | 'schedule'
