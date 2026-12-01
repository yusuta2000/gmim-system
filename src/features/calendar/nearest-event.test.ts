import { describe, expect, it } from 'vitest'
import { nearestEvent } from '@/features/calendar/nearest-event'

describe('nearestEvent', () => {
  it('opens on the nearest month with events and selects the nearest event day', () => {
    // Canvas AyIzgara demo: today 1 December 2026, exams on 27 Nov, 8 Dec and 11 Dec.
    expect(nearestEvent(['2026-12-11', '2026-11-27', '2026-12-08'], '2026-12-01')).toEqual({ month: { year: 2026, month: 12 }, day: '2026-12-08' })
  })

  it('counts an event today as upcoming', () => {
    expect(nearestEvent(['2026-11-27', '2026-12-01'], '2026-12-01')).toEqual({ month: { year: 2026, month: 12 }, day: '2026-12-01' })
  })

  it('crosses into the next month and year', () => {
    expect(nearestEvent(['2027-01-12'], '2026-12-20')).toEqual({ month: { year: 2027, month: 1 }, day: '2027-01-12' })
  })

  it('falls back to the latest past event when none is upcoming', () => {
    expect(nearestEvent(['2026-10-02', '2026-11-27', '2026-11-03'], '2026-12-01')).toEqual({ month: { year: 2026, month: 11 }, day: '2026-11-27' })
  })

  it('returns null when there are no events', () => {
    expect(nearestEvent([], '2026-12-01')).toBeNull()
  })
})
