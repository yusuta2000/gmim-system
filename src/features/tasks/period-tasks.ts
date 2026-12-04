import { istanbulDay } from '@/lib/format'

// A person's tasks in the period, similar ones first (E1 spec, "Kişinin dönem görevleri"). Pure: the server fetches the
// rows in `periodRange`, this module ranks and pages them.

export type PeriodTask = { id: string; description: string; date: Date; categoryId: string | null; createdAt: Date }

const MS_DAY = 86_400_000
const LOOKBACK_DAYS = 30
const SAME_BAREM_DAYS = 3

const dayNumber = (day: string | Date) => Math.floor((typeof day === 'string' ? Date.parse(`${day}T00:00:00.000Z`) : day.getTime()) / MS_DAY)
const dayOf = (date: Date) => date.toISOString().slice(0, 10)
const shiftDay = (day: string, days: number) => dayOf(new Date((dayNumber(day) + days) * MS_DAY))

// Lowercase (Turkish), accents folded, punctuation dropped; words of three letters or more.
function words(text: string): Set<string> {
  const folded = text.toLocaleLowerCase('tr').normalize('NFD').replace(/\p{M}/gu, '').replace(/ı/g, 'i')
  return new Set(folded.split(/[^\p{L}\p{N}]+/u).filter((word) => word.length >= 3))
}

function similarTo(notice: PeriodTask) {
  const noticeWords = [...words(notice.description)]
  return (task: PeriodTask) => {
    const taskWords = words(task.description)
    const shared = noticeWords.filter((word) => taskWords.has(word)).length
    if (noticeWords.length > 0 && shared * 2 >= noticeWords.length) return true
    return notice.categoryId !== null && notice.categoryId === task.categoryId
      && Math.abs(dayNumber(notice.date) - dayNumber(task.date)) <= SAME_BAREM_DAYS
  }
}

// Calendar days ('YYYY-MM-DD', Istanbul): from the earlier of the open period's start and 30 days before the notice, to today.
export function periodRange(input: { openPeriodStart: Date | null; noticeDay: string; today: string }) {
  const lookback = shiftDay(input.noticeDay, -LOOKBACK_DAYS)
  const periodStart = input.openPeriodStart ? istanbulDay(input.openPeriodStart) : null
  return { from: periodStart && periodStart < lookback ? periodStart : lookback, to: input.today }
}

export function arrangePeriodTasks<T extends PeriodTask>(input: { notice: PeriodTask | null; tasks: T[]; page: number; pageSize: number }) {
  const isSimilar = input.notice ? similarTo(input.notice) : () => false
  const rows = input.tasks
    .filter((task) => task.id !== input.notice?.id)
    .map((task) => ({ ...task, benzer: isSimilar(task) }))
    .sort((a, b) =>
      Number(b.benzer) - Number(a.benzer)
      || b.date.getTime() - a.date.getTime()
      || b.createdAt.getTime() - a.createdAt.getTime()
      || (a.id < b.id ? 1 : a.id > b.id ? -1 : 0))
  const start = (input.page - 1) * input.pageSize
  return { items: rows.slice(start, start + input.pageSize), total: rows.length }
}
