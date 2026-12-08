import { describe, expect, it } from 'vitest'
import { buildCalendarAddress, monthGridViewParam, parseCalendarAddress, toMonthGridView } from '@/features/calendar/calendar-address'

describe('parseCalendarAddress', () => {
  it('defaults to exams, bolum face and week view for a manager when empty', () => {
    expect(parseCalendarAddress(new URLSearchParams(), true)).toEqual({
      domain: 'exams',
      face: 'bolum',
      yuz: 'bolum',
      person: null,
      date: null,
      view: 'week',
      needsListRedirect: false,
    })
  })

  it('defaults to exams, benim face and week view for an Ar.Gör when empty', () => {
    expect(parseCalendarAddress(new URLSearchParams(), false)).toEqual({
      domain: 'exams',
      face: 'benim',
      yuz: 'benim',
      person: null,
      date: null,
      view: 'week',
      needsListRedirect: false,
    })
  })

  it('opens benim face with week default for a manager when yuz=benim, and never bolum for an Ar.Gör', () => {
    expect(parseCalendarAddress(new URLSearchParams('yuz=benim'), true)).toMatchObject({
      face: 'benim',
      yuz: 'benim',
      view: 'week',
    })
    expect(parseCalendarAddress(new URLSearchParams('yuz=bolum'), false)).toMatchObject({
      face: 'benim',
      yuz: 'benim',
      view: 'week',
    })
  })

  it('opens kisi face with week default for a manager when person is present, taking precedence over yuz', () => {
    expect(parseCalendarAddress(new URLSearchParams('person=u-emre&yuz=bolum&date=2026-12-08'), true)).toMatchObject({
      face: 'kisi',
      person: 'u-emre',
      date: '2026-12-08',
      view: 'week',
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

describe('toMonthGridView and monthGridViewParam', () => {
  it('maps calendar views directly to MonthGridView and URL params', () => {
    expect(toMonthGridView('month')).toBe('month')
    expect(toMonthGridView('week')).toBe('week')
    expect(toMonthGridView('day')).toBe('day')
    expect(monthGridViewParam('day')).toBe('day')
    expect(monthGridViewParam('week')).toBe('week')
    expect(monthGridViewParam('month')).toBe('month')
  })
})
