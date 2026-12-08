import { describe, expect, it } from 'vitest'
import { GMIM_COURSES, searchCourses } from '@/features/calendar/courses'

describe('GMIM_COURSES', () => {
  it('contains all 53 compulsory courses', () => {
    expect(GMIM_COURSES).toHaveLength(53)
  })
})

describe('searchCourses', () => {
  it('matches both course code and name case-insensitively with Turkish folding', () => {
    const fiz = searchCourses('fiz')
    expect(fiz.map((c) => c.code)).toContain('FIZ 101')
    expect(fiz.find((c) => c.code === 'FIZ 101')?.name).toBe('Fizik I')

    const upperTr = searchCourses('FİZ')
    expect(upperTr.map((c) => c.code)).toContain('FIZ 101')

    const turkishChars = searchCourses('ısı')
    expect(turkishChars.map((c) => c.code)).toContain('GMI 352')
    expect(turkishChars.find((c) => c.code === 'GMI 352')?.name).toBe('Isı Geçişi')

    const byName = searchCourses('termodinamik')
    expect(byName.map((c) => c.code)).toEqual(['GMI 213'])
  })

  it('returns all courses for an empty query and empty array when nothing matches', () => {
    expect(searchCourses('   ')).toHaveLength(53)
    expect(searchCourses('olmayan secmeli ders')).toEqual([])
  })
})
