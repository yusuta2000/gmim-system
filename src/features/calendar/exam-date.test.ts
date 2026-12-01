import { afterEach, describe, expect, it } from 'vitest'
import { dayNameOf } from '@/features/calendar/components/exam-form'
import { examDateLabel, examDayName, parseExamDate } from '@/features/calendar/exam-date'

const originalTz = process.env.TZ

describe('exam date contract (spec 3.0, kabul 9d)', () => {
  afterEach(() => { process.env.TZ = originalTz })

  it.each(['UTC', 'Europe/Istanbul', 'America/Los_Angeles', 'Pacific/Kiritimati'])('2026-12-09 stays Wednesday 9 Aralık in %s', (tz) => {
    process.env.TZ = tz
    const date = parseExamDate('2026-12-09')!

    expect(date.toISOString()).toBe('2026-12-09T00:00:00.000Z')
    expect(examDayName(date)).toBe('Çarşamba')
    expect(examDateLabel(date)).toBe('9 Aralık')
  })

  it('gives the same day name as the exam form', () => {
    for (const ymd of ['2026-12-05', '2026-12-06', '2026-12-07', '2027-01-01', '2026-02-28']) {
      expect(examDayName(parseExamDate(ymd)!)).toBe(dayNameOf(ymd))
    }
  })

  it('rejects anything that is not a real YYYY-MM-DD day', () => {
    expect(parseExamDate('2026-02-30')).toBeNull()
    expect(parseExamDate('2026-12-09T10:00:00Z')).toBeNull()
    expect(parseExamDate('9.12.2026')).toBeNull()
  })
})
