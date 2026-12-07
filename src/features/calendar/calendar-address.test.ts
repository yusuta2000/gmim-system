import { describe, expect, it } from 'vitest'
import { buildCalendarAddress, parseCalendarAddress, toMonthGridView } from '@/features/calendar/calendar-address'

describe('parseCalendarAddress', () => {
  it('defaults to exams, benim face and month view when empty', () => {
    expect(parseCalendarAddress(new URLSearchParams(), true)).toEqual({
      domain: 'exams',
      face: 'benim',
      yuz: 'benim',
      person: null,
      date: null,
      view: 'month',
      needsListRedirect: false,
    })
  })

  it('opens bolum face for a manager when yuz=bolum, never for an Ar.Gör', () => {
    expect(parseCalendarAddress(new URLSearchParams('yuz=bolum'), true)).toMatchObject({
      face: 'bolum',
      yuz: 'bolum',
    })
    expect(parseCalendarAddress(new URLSearchParams('yuz=bolum'), false)).toMatchObject({
      face: 'benim',
      yuz: 'benim',
    })
  })

  it('opens kisi face for a manager when person is present, taking precedence over yuz', () => {
    expect(parseCalendarAddress(new URLSearchParams('person=u-emre&yuz=bolum&date=2026-12-08'), true)).toMatchObject({
      face: 'kisi',
      person: 'u-emre',
      date: '2026-12-08',
    })
  })

  it('ignores person for an Ar.Gör (ADR-0002 madde 1b)', () => {
    expect(parseCalendarAddress(new URLSearchParams('person=u-emre'), false)).toMatchObject({
      face: 'benim',
      person: null,
    })
  })

  it('flags view=list for redirect to day while keeping agenda and day as day', () => {
    expect(parseCalendarAddress(new URLSearchParams('view=list'), true)).toMatchObject({
      view: 'day',
      needsListRedirect: true,
    })
    expect(parseCalendarAddress(new URLSearchParams('view=day'), true)).toMatchObject({
      view: 'day',
      needsListRedirect: false,
    })
    expect(parseCalendarAddress(new URLSearchParams('view=agenda'), true)).toMatchObject({
      view: 'day',
      needsListRedirect: false,
    })
    expect(parseCalendarAddress(new URLSearchParams('view=week'), false)).toMatchObject({
      view: 'week',
      needsListRedirect: false,
    })
  })

  it('reads domain=schedule and keeps unknown domains as exams', () => {
    expect(parseCalendarAddress(new URLSearchParams('domain=schedule'), true).domain).toBe('schedule')
    expect(parseCalendarAddress(new URLSearchParams('domain=other'), true).domain).toBe('exams')
  })
})

describe('buildCalendarAddress', () => {
  it('applies changes, drops null keys and preserves untouched params', () => {
    const current = new URLSearchParams('date=2026-12-08&view=list&person=u-emre&department=DUIM')
    expect(buildCalendarAddress(current, { view: 'day' })).toBe('/calendar?date=2026-12-08&view=day&person=u-emre&department=DUIM')
    expect(buildCalendarAddress(current, { person: null, view: null })).toBe('/calendar?date=2026-12-08&department=DUIM')
  })

  it('returns bare /calendar when no params remain', () => {
    expect(buildCalendarAddress(new URLSearchParams('view=week'), { view: null })).toBe('/calendar')
  })
})

describe('toMonthGridView', () => {
  it('maps calendar views to MonthGridView', () => {
    expect(toMonthGridView('month')).toBe('month')
    expect(toMonthGridView('week')).toBe('week')
    expect(toMonthGridView('day')).toBe('list')
  })
})
