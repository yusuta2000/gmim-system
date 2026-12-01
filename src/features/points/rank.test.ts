import { describe, expect, it } from 'vitest'
import { rankPeople } from '@/features/points/rank'

// Brief §4 demo list (1 = lowest points = next to get a task; equal totals keep list order).
// Given shuffled on purpose: the rank must not depend on the order the rows arrive in.
const demo = [
  { id: 'deniz', totalPoints: 17, order: 10, isActive: true },
  { id: 'selin', totalPoints: 10, order: 5, isActive: true },
  { id: 'zeynep', totalPoints: 13, order: 7, isActive: true },
  { id: 'emre', totalPoints: 8, order: 1, isActive: true },
  { id: 'burak', totalPoints: 10, order: 4, isActive: true },
  { id: 'muhammed', totalPoints: 13, order: 8, isActive: true },
  { id: 'can', totalPoints: 10, order: 3, isActive: true },
  { id: 'ayse', totalPoints: 12, order: 6, isActive: true },
  { id: 'mehmet', totalPoints: 10, order: 2, isActive: true },
  { id: 'elif', totalPoints: 15, order: 9, isActive: true },
]

const rankOf = (id: string, people = demo) => {
  const entry = rankPeople(people).find((candidate) => candidate.id === id)
  return entry && { id: entry.id, rank: entry.rank, total: entry.total }
}

describe('rankPeople', () => {
  it('gives rank 1 to the lowest total', () => {
    expect(rankOf('emre')).toEqual({ id: 'emre', rank: 1, total: 10 })
    expect(rankOf('deniz')).toEqual({ id: 'deniz', rank: 10, total: 10 })
  })

  it('keeps list order on equal totals', () => {
    expect(['mehmet', 'can', 'burak', 'selin'].map((id) => rankOf(id)?.rank)).toEqual([2, 3, 4, 5])
    expect(['zeynep', 'muhammed'].map((id) => rankOf(id)?.rank)).toEqual([7, 8])
  })

  it('breaks a tie on equal total and list order by id, so the rank is stable', () => {
    const twins = [
      { id: 'b', totalPoints: 5, order: 0, isActive: true },
      { id: 'a', totalPoints: 5, order: 0, isActive: true },
    ]
    expect(rankPeople(twins).map((entry) => entry.id)).toEqual(['a', 'b'])
  })

  it('leaves inactive people out', () => {
    const withPassive = [...demo, { id: 'pasif', totalPoints: 0, order: 0, isActive: false }]
    expect(rankOf('pasif', withPassive)).toBeUndefined()
    expect(rankOf('emre', withPassive)).toEqual({ id: 'emre', rank: 1, total: 10 })
  })

  it('hands back the row it was given with each rank', () => {
    const named = [{ id: 'emre', name: 'Emre Aydın', totalPoints: 8, order: 1, isActive: true }]
    expect(rankPeople(named)[0].person.name).toBe('Emre Aydın')
  })

  it('returns the people in rank order', () => {
    expect(rankPeople(demo).map((entry) => entry.rank)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
  })
})
