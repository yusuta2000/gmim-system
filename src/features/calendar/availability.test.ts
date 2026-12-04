import { describe, expect, it } from 'vitest'
import { availability, availabilityLabel, rankCandidates } from '@/features/calendar/availability'
import type { CalendarExam, WeeklyScheduleEntry } from '@/features/calendar/types'
import { exam } from '@/test/fixtures'

// The exam being staffed: Salı 9 December 2026, 13:00-15:00.
const target = exam({ id: 'target', date: '2026-12-08T00:00:00.000Z', day: 'Salı', timeSlot: '13:00-15:00', supervisors: [] })
const onExam = (id: string, date: string, day: string, timeSlot: string, people: string[]): CalendarExam =>
  exam({ id, date, day, timeSlot, supervisors: people.map((assistantId, i) => ({ id: `${id}-${i}`, assistantId, assistant: { id: assistantId, name: assistantId }, status: 'accepted' })) })
const lesson = (assistantId: string, dayOfWeek: number, timeSlot: string): WeeklyScheduleEntry =>
  ({ id: `w-${assistantId}-${dayOfWeek}`, assistantId, dayOfWeek, timeSlot, description: 'Ders', assistant: { id: assistantId, name: assistantId } })

const exams = [
  target,
  onExam('overlap', '2026-12-08T00:00:00.000Z', 'Salı', '14:00-16:00', ['ayse']),
  onExam('morning', '2026-12-08T00:00:00.000Z', 'Salı', '09:00-11:00', ['burak']),
  onExam('earlier', '2026-12-01T00:00:00.000Z', 'Salı', '09:00-11:00', ['burak', 'cem']),
  onExam('november', '2026-11-20T00:00:00.000Z', 'Cuma', '09:00-11:00', ['cem', 'cem2']),
]
const schedules = [lesson('deniz', 2, '12:30-13:30'), lesson('ayse', 2, '08:00-09:00'), lesson('elif', 3, '13:00-15:00')]
const duties = [{ assistantId: 'ayse', timeSlot: '14:00-16:00' }, { assistantId: 'burak', timeSlot: '09:00-11:00' }]

describe('availability for an exam slot', () => {
  it('is busy with another exam that overlaps the time', () => {
    expect(availability(target, 'ayse', exams, schedules, duties).state).toBe('exam-overlap')
  })

  it('is busy with a lesson at that weekday and time', () => {
    expect(availability(target, 'deniz', exams, schedules, duties).state).toBe('lesson')
    // A lesson on another weekday does not count.
    expect(availability(target, 'elif', exams, schedules, duties).state).toBe('free')
  })

  it.each(['Pazartesi', 'constructor'])('checks lessons on the exam date when the saved day is %s', (day) => {
    expect(availability({ ...target, day }, 'deniz', exams, schedules, duties).state).toBe('lesson')
  })

  it('warns about another exam the same day that does not overlap', () => {
    expect(availability(target, 'burak', exams, schedules, duties).state).toBe('exam-same-day')
  })

  it('uses supplied same-day duties and keeps the calendar month count', () => {
    expect(availability(target, 'ayse', exams, schedules, [])).toEqual({ state: 'free', monthCount: 1 })
    expect(availability(target, 'ayse', exams, schedules, [{ assistantId: 'ayse', timeSlot: '15:00-16:00' }]))
      .toEqual({ state: 'exam-same-day', monthCount: 1 })
  })

  it('counts the supervisions of the exam month, not other months', () => {
    expect(availability(target, 'burak', exams, schedules, duties).monthCount).toBe(2)
    expect(availability(target, 'cem', exams, schedules, duties).monthCount).toBe(1)
    expect(availability(target, 'nobody', exams, schedules, duties)).toEqual({ state: 'free', monthCount: 0 })
  })

  it('says it in plain words', () => {
    expect(availabilityLabel({ state: 'free', monthCount: 0 })).toBe('boş, bu ay gözetmenlik yok')
    expect(availabilityLabel({ state: 'lesson', monthCount: 2 })).toBe('o saatte dersi var, bu ay 2 gözetmenlik')
    expect(availabilityLabel({ state: 'exam-overlap', monthCount: 1 })).toBe('o saatte başka sınavı var, bu ay 1 gözetmenlik')
    expect(availabilityLabel({ state: 'exam-same-day', monthCount: 1 })).toBe('aynı gün başka sınavı var, bu ay 1 gözetmenlik')
  })

  it('puts free people first, then fewer supervisions, then by name', () => {
    const people = ['ayse', 'deniz', 'burak', 'cem', 'elif', 'zeki'].map((id) => ({ id, name: id }))
    expect(rankCandidates(people, target, exams, schedules, duties).map(({ person }) => person.id)).toEqual(['elif', 'zeki', 'cem', 'burak', 'deniz', 'ayse'])
  })
})
