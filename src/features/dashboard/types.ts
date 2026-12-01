import type { Status, TaskOrigin } from '@/lib/format'

// The inbox (Gelen kutusu, spec D1): one focus, how many more wait, and the latest finished updates.

// The job waiting for this Ar.Gör's answer with the nearest date. Time and place come from the exam of a supervision.
export type AssistantFocus = {
  id: string
  description: string
  points: number
  category: string | null
  date: string
  timeSlot: string | null
  place: string | null
}

// What waits for a manager: the nearest exam that misses a supervisor, else the oldest report awaiting approval.
export type ManagerFocus =
  | {
      kind: 'exam'
      id: string
      courseCode: string
      courseName: string
      date: string
      timeSlot: string
      place: string | null
      requiredSupervisors: number
      supervisorCount: number
    }
  | {
      kind: 'approval'
      id: string
      description: string
      points: number
      category: string | null
      date: string
      assistant: { id: string; name: string }
      // A report with no category and no points: the reviewer gives the points on Onaylar (approvals-screen.tsx).
      reviewerSetsPoints: boolean
    }

// A finished task (approved, rejected, completed), newest change first.
export type InboxUpdate = {
  id: string
  description: string
  status: Status
  origin: TaskOrigin
  points: number
  updatedAt: string
  assistantName: string
}

export type DashboardRanking = {
  id: string
  name: string
  totalPoints: number
  // Görevlendirme sırası from rankPeople (1 = lowest points).
  rank: number
}

export type DashboardData =
  | { kind: 'assistant'; focus: AssistantFocus | null; moreCount: number; recent: InboxUpdate[] }
  | { kind: 'manager'; focus: ManagerFocus | null; moreCount: number; recent: InboxUpdate[]; ranking: DashboardRanking[] }
