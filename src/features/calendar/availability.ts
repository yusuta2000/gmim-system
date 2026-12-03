import type { CalendarExam, WeeklyScheduleEntry } from '@/features/calendar/types'

// Free or busy for one exam slot (spec 2026-12-03 §4), from what a manager's calendar already has: every exam of the
// department with its supervisors and everyone's weekly programme. Pure, so the picker and its tests share it.

export const DAY_NUMBERS: Record<string, number> = { Pazartesi: 1, Salı: 2, Çarşamba: 3, Perşembe: 4, Cuma: 5, Cumartesi: 6, Pazar: 7 }

function parseSlot(value: string): [number, number] | null {
  const match = value.match(/(\d{1,2}):(\d{2})\s*[-–]\s*(\d{1,2}):(\d{2})/)
  if (!match) return null
  return [Number(match[1]) * 60 + Number(match[2]), Number(match[3]) * 60 + Number(match[4])]
}

export function slotsOverlap(first: string, second: string) {
  const a = parseSlot(first)
  const b = parseSlot(second)
  return Boolean(a && b && a[0] < b[1] && a[1] > b[0])
}

// Worst first: another exam at the same time, a lesson at the same time, another exam the same day, free.
export type AvailabilityState = 'exam-overlap' | 'lesson' | 'exam-same-day' | 'free'
export type Availability = { state: AvailabilityState; monthCount: number }

const ORDER: AvailabilityState[] = ['free', 'exam-same-day', 'lesson', 'exam-overlap']
const WORDS: Record<AvailabilityState, string> = {
  free: 'boş',
  'exam-same-day': 'aynı gün başka sınavı var',
  lesson: 'o saatte dersi var',
  'exam-overlap': 'o saatte başka sınavı var',
}

const day = (exam: Pick<CalendarExam, 'date'>) => exam.date.slice(0, 10)

export function availability(exam: CalendarExam, personId: string, exams: CalendarExam[], schedules: WeeklyScheduleEntry[]): Availability {
  const theirs = exams.filter((other) => other.id !== exam.id && other.supervisors.some((row) => row.assistantId === personId))
  const sameDay = theirs.filter((other) => day(other) === day(exam))
  const weekday = DAY_NUMBERS[exam.day]
  const lesson = schedules.some((entry) => entry.assistantId === personId && entry.dayOfWeek === weekday && slotsOverlap(exam.timeSlot, entry.timeSlot))
  const state: AvailabilityState = sameDay.some((other) => slotsOverlap(other.timeSlot, exam.timeSlot))
    ? 'exam-overlap'
    : lesson ? 'lesson' : sameDay.length ? 'exam-same-day' : 'free'
  return { state, monthCount: theirs.filter((other) => day(other).slice(0, 7) === day(exam).slice(0, 7)).length }
}

export function availabilityLabel({ state, monthCount }: Availability) {
  return `${WORDS[state]}, ${monthCount ? `bu ay ${monthCount} gözetmenlik` : 'bu ay gözetmenlik yok'}`
}

// Free people first, then the ones with fewer supervisions this month (the fair choice), then by name.
export function rankCandidates<P extends { id: string; name: string }>(people: P[], exam: CalendarExam, exams: CalendarExam[], schedules: WeeklyScheduleEntry[]) {
  return people
    .map((person) => ({ person, availability: availability(exam, person.id, exams, schedules) }))
    .sort((a, b) =>
      ORDER.indexOf(a.availability.state) - ORDER.indexOf(b.availability.state)
      || a.availability.monthCount - b.availability.monthCount
      || a.person.name.localeCompare(b.person.name, 'tr'))
}
