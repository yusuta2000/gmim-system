import type { MonthGridView } from '@/components/design-system'

export type CalendarDomain = 'exams' | 'schedule'
export type CalendarYuz = 'bolum' | 'benim'
export type CalendarFace = CalendarYuz | 'kisi'
export type CalendarView = 'month' | 'week' | 'day'

export type CalendarAddress = {
  domain: CalendarDomain
  face: CalendarFace
  yuz: CalendarYuz
  person: string | null
  date: string | null
  view: CalendarView
  // Legacy `view=list` addresses redirect to `view=day` (E5 spec: Yüzler ve adres).
  needsListRedirect: boolean
}

// Single pure module for the calendar URL schema (E5-01).
// Preserves legacy parameters (`date`, `view=list|agenda|week`, `person`, `domain=schedule`) and adds `yuz=bolum|benim`.
// Role visibility (ADR-0002): an Ar.Gör (`canManage === false`) can never enter `kisi` or `bolum`.
export function parseCalendarAddress(params: URLSearchParams, canManage: boolean): CalendarAddress {
  const domain: CalendarDomain = params.get('domain') === 'schedule' ? 'schedule' : 'exams'
  const person = canManage ? params.get('person') || null : null
  const yuz: CalendarYuz = canManage ? (params.get('yuz') === 'benim' ? 'benim' : 'bolum') : 'benim'
  const face: CalendarFace = person ? 'kisi' : yuz
  const date = params.get('date')
  const rawView = params.get('view')
  const defaultView: CalendarView = face === 'bolum' ? 'week' : 'month'
  const view: CalendarView = rawView === 'week'
    ? 'week'
    : rawView === 'day' || rawView === 'agenda' || rawView === 'list'
      ? 'day'
      : rawView === 'month'
        ? 'month'
        : defaultView
  return {
    domain,
    face,
    yuz,
    person,
    date,
    view,
    needsListRedirect: rawView === 'list',
  }
}

export function buildCalendarAddress(current: URLSearchParams, changes: Record<string, string | null>): string {
  const next = new URLSearchParams(current.toString())
  Object.entries(changes).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)))
  const query = next.toString()
  return query ? `/calendar?${query}` : '/calendar'
}

export function toMonthGridView(view: CalendarView): MonthGridView {
  return view === 'week' ? 'week' : view === 'day' ? 'list' : 'month'
}

// Preserves the current MonthGrid address words (`agenda` for Gün gün, omitted for month) until E5 replaces Gün gün.
export function monthGridViewParam(view: MonthGridView): string | null {
  return view === 'week' ? 'week' : view === 'list' ? 'agenda' : null
}
