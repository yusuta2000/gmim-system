import { describe, expect, it } from 'vitest'
import { asDepartment, recordHref, recordOfHref } from '@/lib/record-links'

describe('recordHref', () => {
  it('builds /tasks/<id> and keeps ?department= for dekan', () => {
    expect(recordHref('task', 'task-1')).toBe('/tasks/task-1')
    expect(recordHref('task', 'task-1', 'DUIM')).toBe('/tasks/task-1?department=DUIM')
  })

  it('encodes the id so it stays one path segment', () => {
    expect(recordHref('task', 'a/b?c')).toBe('/tasks/a%2Fb%3Fc')
  })

  it('record-links sends person to the one record address /people/<id> (ADR-0028)', () => {
    expect(recordHref('person', 'user-1')).toBe('/people/user-1')
    expect(recordHref('person', 'user-1', 'DUIM')).toBe('/people/user-1?department=DUIM')
  })

  it('record-links sends exam to /calendar/exams/<id>', () => {
    expect(recordHref('exam', 'exam-1')).toBe('/calendar/exams/exam-1')
    expect(recordHref('exam', 'exam-1', 'GMIM')).toBe('/calendar/exams/exam-1?department=GMIM')
  })
})

describe('recordHref for announcements', () => {
  it('record-links sends announcement to /announcements/<id>', () => {
    expect(recordHref('announcement', 'ann-1')).toBe('/announcements/ann-1')
    expect(recordHref('announcement', 'ann-1', 'DUIM')).toBe('/announcements/ann-1?department=DUIM')
  })
})

describe('recordOfHref', () => {
  it('reads the record a record address names', () => {
    expect(recordOfHref('/tasks/t1')).toEqual({ kind: 'task', id: 't1' })
    expect(recordOfHref('/calendar/exams/e1?department=DUIM')).toEqual({ kind: 'exam', id: 'e1' })
    expect(recordOfHref('/people/p1')).toEqual({ kind: 'person', id: 'p1' })
    expect(recordOfHref('/announcements/a1')).toEqual({ kind: 'announcement', id: 'a1' })
  })

  it('is null for a list, a screen or a path that is not one id', () => {
    for (const href of ['/tasks', '/calendar?domain=exams', '/management/approvals?kayit=task:t1', '/tasks/a/b', '/calendar/exams/']) {
      expect(recordOfHref(href), href).toBeNull()
    }
  })
})

describe('asDepartment', () => {
  it('accepts only GMIM and DUIM', () => {
    expect(asDepartment('GMIM')).toBe('GMIM')
    expect(asDepartment('DUIM')).toBe('DUIM')
    expect(asDepartment('gmim')).toBeUndefined()
    expect(asDepartment('OTHER')).toBeUndefined()
    expect(asDepartment(null)).toBeUndefined()
    expect(asDepartment(undefined)).toBeUndefined()
  })

  it('makes recordHref omit ?department= for any other value', () => {
    expect(recordHref('task', 'task-1', asDepartment('OTHER'))).toBe('/tasks/task-1')
  })
})
