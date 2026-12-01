export type CalendarMonth = { year: number; month: number }

// Where the calendar opens (spec D5a): the nearest day with an event from today on, or, when none is ahead, the latest
// past one. Days are 'YYYY-MM-DD' strings, so they compare as text and never shift with the time zone.
export function nearestEvent(days: string[], today: string): { month: CalendarMonth; day: string } | null {
  const sorted = [...days].sort()
  const day = sorted.find((d) => d >= today) ?? sorted.at(-1)
  if (!day) return null
  return { month: { year: Number(day.slice(0, 4)), month: Number(day.slice(5, 7)) }, day }
}
