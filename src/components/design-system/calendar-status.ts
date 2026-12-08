// The calendar's one status vocabulary (ADR-0042 icons). Same meanings as the app's statuses (src/lib/format.ts), in the
// calendar's lower-case third-person words: an assigned task or supervision waits for its assignee's answer ("pending"),
// a task someone reported waits for a manager's approval ("awaiting-approval"). calendar-status.test.ts keeps them in step.
export type CalendarStatus = 'accepted' | 'pending' | 'awaiting-approval' | 'rejected'

export const CALENDAR_STATUS_LABEL: Record<CalendarStatus, string> = {
  accepted: 'kabul etti',
  pending: 'yanıt bekliyor',
  'awaiting-approval': 'onay bekliyor',
  rejected: 'reddetti',
}

// Both waits share the clock icon; the legend names it once.
export const CALENDAR_WAITING_LEGEND = 'yanıt ya da onay bekliyor'
