// One place for the words and dates the portal shows (spec C4a). Screens never call Intl or toLocale* themselves.
//
// Two kinds of time:
// - A day (exam date, task date) is stored as midnight UTC and means a calendar day, so it is read in UTC and never shifts.
// - A moment (createdAt, updatedAt) is a real instant and is shown in Istanbul time; the server runs in UTC.

const ISTANBUL = 'Europe/Istanbul'

const dayLong = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', weekday: 'long', timeZone: 'UTC' })
const dayShort = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'short', timeZone: 'UTC' })
const dayWeekday = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', weekday: 'long', timeZone: 'UTC' })
const dayList = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
const daySpoken = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
const dayMonth = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', timeZone: 'UTC' })

// short "11 Ara", long "11 Aralık 2026 Cuma", weekday "11 Aralık Cuma" (the focus card's big value, brief §9.4),
// dayMonth "11 Aralık" (calendar menu heading, ADR-0043), list "11 Ara 2026" (DESIGN.md list date),
// spoken "11 Aralık 2026" (a screen reader's words for a list date).
export function formatDay(day: string | Date, length: 'short' | 'long' | 'weekday' | 'list' | 'spoken' | 'dayMonth'): string {
  const date = new Date(day)
  const format = { short: dayShort, long: dayLong, weekday: dayWeekday, list: dayList, spoken: daySpoken, dayMonth }[length]
  return format.format(date)
}

const monthYear = new Intl.DateTimeFormat('tr-TR', { month: 'long', year: 'numeric', timeZone: 'UTC' })
const weekdayShort = new Intl.DateTimeFormat('tr-TR', { weekday: 'short', timeZone: 'UTC' })
const dayOnly = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', timeZone: 'UTC' })

// The calendar header (canvas AyIzgara): "Aralık 2026"; month is 1 to 12.
export function formatMonth(year: number, month: number): string {
  return monthYear.format(new Date(Date.UTC(year, month - 1, 1)))
}

// A weekday head: "Pzt" to "Paz".
export function formatWeekdayShort(day: string | Date): string {
  return weekdayShort.format(new Date(day))
}

// A date range (week or 28-day month, ADR-0043 madde 4):
// same month "7–13 Aralık 2026", cross-month "30 Kasım – 6 Aralık 2026", cross-year "28 Aralık 2026 – 3 Ocak 2027".
// With style='spoken': "7 ile 13 Aralık 2026", "30 Kasım ile 6 Aralık 2026", "28 Aralık 2026 ile 3 Ocak 2027".
export function formatWeekRange(start: string | Date, end: string | Date, style: 'range' | 'spoken' = 'range'): string {
  const from = new Date(start)
  const to = new Date(end)
  const fromYear = from.getUTCFullYear()
  const toYear = to.getUTCFullYear()
  const sameYear = fromYear === toYear
  const sameMonth = sameYear && from.getUTCMonth() === to.getUTCMonth()
  if (style === 'spoken') {
    const left = sameMonth
      ? dayOnly.format(from)
      : sameYear
        ? dayMonth.format(from)
        : `${dayMonth.format(from)} ${fromYear}`
    return `${left} ile ${dayMonth.format(to)} ${toYear}`
  }
  if (sameMonth) {
    return `${dayOnly.format(from)}\u2013${dayMonth.format(to)} ${toYear}`
  }
  const left = sameYear ? dayMonth.format(from) : `${dayMonth.format(from)} ${fromYear}`
  return `${left} \u2013 ${dayMonth.format(to)} ${toYear}`
}

const istanbulDate = new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit', timeZone: ISTANBUL })

// Today in Istanbul as 'YYYY-MM-DD', the calendar's "today" whatever the device's or server's zone.
export function istanbulDay(now: Date = new Date()): string {
  return istanbulDate.format(now)
}

const TIME_RANGE_RE = /^(\d{1,2}[:.]\d{2})\s*[-–]\s*(\d{1,2}[:.]\d{2})$/
const TIME_START_ONLY_RE = /^(\d{1,2}[:.]\d{2})(?:\s*[-–]\s*)?$/

// A time slot ("17:30-19:30") as a range with U+2013 ("17:30–19:30", ADR-0043 madde 4), or spoken ("17:30 ile 19:30 arası").
// A start-only slot ("09:30" or "09:30-") returns the start time; any other shape is shown as written.
export function formatTimeSlot(slot: string, style: 'range' | 'spoken' = 'range'): string {
  const trimmed = slot.trim()
  const match = trimmed.match(TIME_RANGE_RE)
  if (match) {
    return style === 'spoken' ? `${match[1]} ile ${match[2]} arası` : `${match[1]}\u2013${match[2]}`
  }
  const startOnly = trimmed.match(TIME_START_ONLY_RE)
  if (startOnly) return startOnly[1]
  return slot
}

// Missing supervisor count across calendar views and records (ADR-0043 madde 4): "{n} eksik" or empty when none.
export function formatMissing(count: number): string {
  return count > 0 ? `${count} eksik` : ''
}

const momentDayShort = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'short', timeZone: ISTANBUL })
const momentDayLong = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', weekday: 'long', timeZone: ISTANBUL })
const momentTime = new Intl.DateTimeFormat('tr-TR', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: ISTANBUL })
const relative = new Intl.RelativeTimeFormat('tr-TR', { numeric: 'always' })

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

// "12 Ara 00:30", "12 Aralık 2026 Cumartesi 00:30"; relative: "az önce", "5 dakika önce", "3 saat önce", "2 gün önce",
// and after a week the short form. `now` is for tests and for callers that tick.
export function formatDateTime(moment: string | Date, length: 'short' | 'long' | 'relative', now: Date = new Date()): string {
  const date = new Date(moment)
  if (length === 'relative') {
    const ago = now.getTime() - date.getTime()
    // A moment up to a minute ahead is clock skew (the server's clock ahead of this device), not the future.
    if (ago > -MINUTE && ago < MINUTE) return 'az önce'
    if (ago >= 0 && ago < HOUR) return relative.format(-Math.floor(ago / MINUTE), 'minute')
    if (ago >= 0 && ago < DAY) return relative.format(-Math.floor(ago / HOUR), 'hour')
    if (ago >= 0 && ago < 7 * DAY) return relative.format(-Math.floor(ago / DAY), 'day')
  }
  const day = (length === 'long' ? momentDayLong : momentDayShort).format(date)
  return `${day} ${momentTime.format(date)}`
}

// The calendar day of a moment, in Istanbul time ("28 Kas", "28 Kasım 2026 Cumartesi"): when something was published.
export function formatMomentDay(moment: string | Date, length: 'short' | 'long'): string {
  return (length === 'long' ? momentDayLong : momentDayShort).format(new Date(moment))
}

export function formatPoints(points: number): string {
  return `${formatDecimal(points)} puan`
}

// One decimal at most, Turkish comma; a whole number has none ("12", "12,5"). Equal share and deviation (ADR-0025).
export function formatDecimal(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(1).replace('.', ',')
}

// A deviation from the equal share as a signed number: "+5,2", "−3,8" (minus sign), "0".
export function formatDeviation(points: number): string {
  if (points === 0) return '0'
  return `${points > 0 ? '+' : '−'}${formatDecimal(Math.abs(points))}`
}

// The same deviation as words, for screen readers ("eşit payın 5,2 puan üstünde") and, as a sentence, for the
// reader's own place ("Eşit payın 5,2 puan üstünde").
export function deviationLabel(points: number, sentence = false): string {
  const words = points === 0 ? 'eşit payda' : `eşit payın ${formatDecimal(Math.abs(points))} puan ${points > 0 ? 'üstünde' : 'altında'}`
  return sentence ? words.charAt(0).toLocaleUpperCase('tr-TR') + words.slice(1) : words
}

// The word a number ends on when read aloud decides its ending: üç → 3'ten, 3'e; dokuz → 9'dan, 9'a.
const UNITS = ['sıfır', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz']
const TENS = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan']

function lastSpokenWord(n: number): string {
  const whole = Math.abs(Math.trunc(n))
  if (whole === 0) return UNITS[0]
  if (whole % 10) return UNITS[whole % 10]
  if (whole % 100) return TENS[(whole % 100) / 10]
  if (whole % 1000) return 'yüz'
  return 'bin'
}

export function numberWithCase(n: number, grammaticalCase: 'from' | 'to'): string {
  const word = lastSpokenWord(n)
  const back = /[aıou][^aeıioöuü]*$/.test(word)
  const endsInVowel = /[aeıioöuü]$/.test(word)
  if (grammaticalCase === 'to') return `${n}'${endsInVowel ? 'y' : ''}${back ? 'a' : 'e'}`
  const hard = /[çfhkpsştş]$/.test(word)
  return `${n}'${hard ? 't' : 'd'}${back ? 'a' : 'e'}n`
}

// A name's possessive by its last vowel ("Ayşe Yıldırım'ın görevleri", "Ayşe'nin"); a final vowel takes the buffer n.
export function nameWithGenitive(name: string): string {
  const word = name.trim().toLocaleLowerCase('tr')
  const vowel = word.match(/[aeıioöuü](?=[^aeıioöuü]*$)/)?.[0] ?? 'e'
  const ending = ({ a: 'ın', ı: 'ın', e: 'in', i: 'in', o: 'un', u: 'un', ö: 'ün', ü: 'ün' } as Record<string, string>)[vowel]
  return `${name.trim()}'${/[aeıioöuü]$/.test(word) ? 'n' : ''}${ending}`
}

export type Role = 'user' | 'admin' | 'baskan' | 'dekan'

// The one dekan account is also DUİM's Bölüm Başkanı (AGENTS.md roles).
export function roleLabel(role: Role, department: 'GMIM' | 'DUIM'): string {
  if (role === 'admin') return 'Temsilci'
  if (role === 'baskan') return 'Bölüm Başkanı'
  if (role === 'dekan') return department === 'DUIM' ? 'Dekan & Bölüm Bşk.' : 'Dekan'
  return 'Ar.Gör.'
}

export type Status = 'assigned' | 'pending' | 'approved' | 'rejected' | 'completed'
// Who reads the status: the person the task belongs to, or a manager looking at someone else's task.
export type Perspective = 'self' | 'manager'
// How the task reached its status: a manager assigned it and the person answered (accept -> approved,
// reject -> rejected), or the person reported it and a reviewer decided (task-service.ts).
export type TaskOrigin = 'assignment' | 'report'

// Task.source values the app writes: 'temsilci_assigned' (a manager assigned it, task-service.ts),
// 'auto_assigned' (exam supervision, supervision.ts), 'external' (the person or a manager reported it),
// 'import' (Excel sync, workbook-sync.ts), 'absence_compensation' (abroad compensation, absence-compensation.ts).
// Only the first two are answered by the person.
export function taskOrigin(source: string): TaskOrigin {
  return source === 'temsilci_assigned' || source === 'auto_assigned' ? 'assignment' : 'report'
}

// Waiting statuses ask someone to act and are drawn as a small tag; the rest are finished and drawn as coloured text.
export function isWaiting(status: Status): boolean {
  return status === 'assigned' || status === 'pending'
}

export function statusLabel(status: Status, perspective: Perspective, origin: TaskOrigin = 'report'): string {
  const own = perspective === 'self' && origin === 'assignment'
  switch (status) {
    case 'assigned': return perspective === 'self' ? 'Yanıtınızı bekliyor' : 'Yanıt bekliyor'
    case 'pending': return 'Onay bekliyor'
    case 'approved': return own ? 'Kabul ettiniz' : 'Onaylandı'
    case 'rejected': return own ? 'Reddettiniz' : 'Reddedildi'
    case 'completed': return 'Tamamlandı'
  }
}
