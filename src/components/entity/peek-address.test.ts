import { describe, expect, it } from 'vitest'
import { parsePeek, peekHref } from '@/components/entity/peek-address'

describe('parsePeek', () => {
  it('reads <kind>:<id> for the three kinds with a Peek', () => {
    expect(parsePeek('person:demo-gmim-8')).toEqual({ kind: 'person', id: 'demo-gmim-8' })
    expect(parsePeek('exam:cmabc123')).toEqual({ kind: 'exam', id: 'cmabc123' })
    expect(parsePeek('task:t_1')).toEqual({ kind: 'task', id: 't_1' })
    expect(parsePeek('announcement:a1')).toBeNull()
    expect(parsePeek(null)).toBeNull()
  })

  // The id goes into a request path (/api/people/<id>/summary): nothing in it may change which path is asked.
  it('rejects ids that are not plain ids', () => {
    for (const id of ['..', '../tasks', 'a/b', 'a%2Fb', 'a?b', 'a#b', 'a b', '.', '']) {
      expect(parsePeek(`person:${id}`), id).toBeNull()
    }
  })
})

describe('peekHref', () => {
  it('sets or removes peek and keeps the other parameters', () => {
    expect(peekHref('/points', 'department=DUIM', { kind: 'person', id: 'p1' })).toBe('/points?department=DUIM&peek=person:p1')
    expect(peekHref('/points', 'department=DUIM&peek=person:p1', null)).toBe('/points?department=DUIM')
    expect(peekHref('/points', 'peek=exam:e1', null)).toBe('/points')
  })
})
