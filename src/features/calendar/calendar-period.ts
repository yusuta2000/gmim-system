import { nearestEvent } from '@/features/calendar/nearest-event'

const DAY = /^\d{4}-\d{2}-\d{2}$/
const DAY_MS = 86_400_000
const addDays = (day: string, count: number) => new Date(Date.parse(day) + count * DAY_MS).toISOString().slice(0, 10)

function isRealDay(value: string) {
  if (!DAY.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value)
}

export function calendarPeriod(askedDay: string | null, examDays: string[], today: string) {
  const selectedDay = askedDay && isRealDay(askedDay) ? askedDay : nearestEvent(examDays, today)?.day ?? today
  const month = { year: Number(selectedDay.slice(0, 4)), month: Number(selectedDay.slice(5, 7)) }
  const first = `${selectedDay.slice(0, 7)}-01`
  const last = new Date(new Date(first).setUTCMonth(month.month, 0)).toISOString().slice(0, 10)
  const monthDays = Array.from({ length: Number(last.slice(8)) }, (_, index) => addDays(first, index))

  // Include the adjacent days shown by the month and week views.
  return { selectedDay, today, month, monthDays, from: addDays(first, -7), to: addDays(last, 7) }
}
