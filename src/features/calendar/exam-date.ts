// Pure exam date rules (no db import), shared by the API and the calendar screens (spec 3.0 "Tarih sözleşmesi"):
// an exam date is a calendar day 'YYYY-MM-DD', stored as UTC midnight; its weekday and label are read in UTC.

const DAY_NAMES = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi']

// UTC midnight of a 'YYYY-MM-DD' day, or null when the text is not a real calendar day.
export function parseExamDate(ymd: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(ymd)) return null
  const date = new Date(`${ymd}T00:00:00.000Z`)
  return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== ymd ? null : date
}

export function examDayName(date: Date) {
  return DAY_NAMES[date.getUTCDay()]
}

export function examWeekday(date: Date | string) {
  const weekday = (typeof date === 'string' ? new Date(date) : date).getUTCDay()
  return weekday === 0 ? 7 : weekday
}

export function examDayRange(date: Date) {
  const start = new Date(date)
  start.setUTCHours(0, 0, 0, 0)
  return { gte: start, lt: new Date(start.getTime() + 24 * 60 * 60 * 1000) }
}

// '9 Aralık', as notifications write an exam day.
export function examDateLabel(date: Date) {
  return date.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', timeZone: 'UTC' })
}
