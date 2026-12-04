import { describe, expect, it } from 'vitest'
import { arrangePeriodTasks, periodRange, type PeriodTask } from '@/features/tasks/period-tasks'

const day = (iso: string) => new Date(`${iso}T00:00:00.000Z`)
const task = (id: string, description: string, date: string, categoryId: string | null = null, createdAt = 0): PeriodTask => ({
  id, description, date: day(date), categoryId, createdAt: new Date(createdAt),
})
const similarIds = (notice: PeriodTask, others: PeriodTask[]) =>
  arrangePeriodTasks({ notice, tasks: others, page: 1, pageSize: 50 }).items.filter((item) => item.benzer).map((item) => item.id)

describe('similarity (spec table)', () => {
  const rows: [string, PeriodTask, PeriodTask, boolean][] = [
    ['same words, 3/3', task('n', 'Malzeme dersi asistesi', '2026-12-01'), task('t', 'Malzeme dersi asistesi', '2026-10-01'), true],
    ['2/3 words, other case and suffix', task('n', 'Malzeme dersi asistesi', '2026-12-01'), task('t', 'MALZEME Dersi Asisteliği', '2026-10-01'), true],
    ['accents folded, 3/3', task('n', 'İTÜ tanıtım günü', '2026-12-01'), task('t', 'itu tanitim gunu (Maslak)', '2026-10-01'), true],
    ['0/2 words', task('n', 'Toplantı tutanağı', '2026-12-01'), task('t', 'Bölüm toplantısı', '2026-10-01'), false],
    ['no category never matches, 1 day apart', task('n', 'Alfa beta', '2026-12-10'), task('t', 'Gama delta', '2026-12-09'), false],
    ['same category, 3 days', task('n', 'Alfa beta', '2026-12-10', 'g'), task('t', 'Gama delta', '2026-12-13', 'g'), true],
    ['same category, 4 days', task('n', 'Alfa beta', '2026-12-10', 'g'), task('t', 'Gama delta', '2026-12-14', 'g'), false],
  ]
  it.each(rows)('%s', (_name, notice, other, expected) => {
    expect(similarIds(notice, [other])).toEqual(expected ? ['t'] : [])
  })
})

describe('arrangePeriodTasks', () => {
  const notice = task('notice', 'Gözetmenlik raporu', '2026-12-01')

  it('puts a similar task from page 4 at the top of page 1, leaves the notice out and does not count it', () => {
    const others = Array.from({ length: 70 }, (_, i) => task(`t${i}`, 'Başka iş', '2026-11-30', null, i))
    const similar = task('old-similar', 'Gözetmenlik raporu hazırlandı', '2026-01-01')
    const all = [notice, ...others, similar]
    const first = arrangePeriodTasks({ notice, tasks: all, page: 1, pageSize: 20 })
    expect(first.items[0]).toMatchObject({ id: 'old-similar', benzer: true })
    expect(first.items.some((item) => item.id === 'notice')).toBe(false)
    expect(first.total).toBe(71)
    expect(first.items.slice(1).every((item) => !item.benzer)).toBe(true)
    const last = arrangePeriodTasks({ notice, tasks: all, page: 4, pageSize: 20 })
    expect(last.items).toHaveLength(11)
  })

  it('orders newest first within similar and within the rest', () => {
    const tasks = [
      task('a', 'Gözetmenlik raporu', '2026-11-01'), task('b', 'Gözetmenlik raporu', '2026-11-20'),
      task('c', 'Başka', '2026-11-25'), task('d', 'Başka', '2026-11-05'),
    ]
    expect(arrangePeriodTasks({ notice, tasks, page: 1, pageSize: 10 }).items.map((i) => i.id)).toEqual(['b', 'a', 'c', 'd'])
  })

  it('marks nothing and sorts by date when there is no notice', () => {
    const tasks = [task('a', 'x', '2026-11-01'), task('b', 'y', '2026-11-20')]
    const result = arrangePeriodTasks({ notice: null, tasks, page: 1, pageSize: 10 })
    expect(result.items.map((i) => [i.id, i.benzer])).toEqual([['b', false], ['a', false]])
  })
})

describe('periodRange', () => {
  const today = '2026-12-04'
  it('starts at the earlier of the open period start and notice date minus 30 days', () => {
    expect(periodRange({ openPeriodStart: day('2026-09-15'), noticeDay: '2026-12-01', today })).toEqual({ from: '2026-09-15', to: today })
    expect(periodRange({ openPeriodStart: day('2026-11-20'), noticeDay: '2026-12-01', today })).toEqual({ from: '2026-11-01', to: today })
  })
  it('uses 30 days before the notice when no period is open', () => {
    expect(periodRange({ openPeriodStart: null, noticeDay: '2026-12-01', today })).toEqual({ from: '2026-11-01', to: today })
  })
  it('reads the period start as an Istanbul calendar day', () => {
    // 2026-09-14T21:30Z is already 15 September in Istanbul.
    expect(periodRange({ openPeriodStart: new Date('2026-09-14T21:30:00.000Z'), noticeDay: '2026-12-01', today }).from).toBe('2026-09-15')
  })
})
