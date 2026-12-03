import { expect, it } from 'vitest'
import { supervisorCount } from './supervisor-count'

it('says how many are assigned and how many the exam needs', () => {
  expect(supervisorCount(3, 2)).toBe('3 atandı · 2 gerekli')
  expect(supervisorCount(0, 4)).toBe('0 atandı · 4 gerekli')
})
