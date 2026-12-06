import { describe, expect, it } from 'vitest'
import { openRecordOf, parseOpenRecord, openRecordHref } from '@/components/entity/open-record-address'

describe('parseOpenRecord', () => {
  it('reads <kind>:<id> for the three kinds with a Peek', () => {
    expect(parseOpenRecord('person:demo-gmim-8')).toEqual({ kind: 'person', id: 'demo-gmim-8' })
    expect(parseOpenRecord('exam:cmabc123')).toEqual({ kind: 'exam', id: 'cmabc123' })
    expect(parseOpenRecord('task:t_1')).toEqual({ kind: 'task', id: 't_1' })
    expect(parseOpenRecord('announcement:a1')).toBeNull()
    expect(parseOpenRecord(null)).toBeNull()
  })

  // The id goes into a request path (/api/people/<id>/summary): nothing in it may change which path is asked.
  it('rejects ids that are not plain ids', () => {
    for (const id of ['..', '../tasks', 'a/b', 'a%2Fb', 'a?b', 'a#b', 'a b', '.', '']) {
      expect(parseOpenRecord(`person:${id}`), id).toBeNull()
    }
  })
})

// ADR-0029 madde 6: the record open in a screen rides in its own query name, `acik`; the screen's selection stays apart.
describe('openRecordHref', () => {
  it('sets or removes acik and keeps the other parameters', () => {
    expect(openRecordHref('/points', 'department=DUIM', { kind: 'person', id: 'p1' })).toBe('/points?department=DUIM&acik=person:p1')
    expect(openRecordHref('/points', 'department=DUIM&acik=person:p1', null)).toBe('/points?department=DUIM')
    expect(openRecordHref('/points', 'acik=exam:e1', null)).toBe('/points')
  })

  it('keeps the screen selection beside the open record', () => {
    expect(openRecordHref('/management/approvals', 'kayit=task:t1', { kind: 'exam', id: 'e1' })).toBe('/management/approvals?kayit=task:t1&acik=exam:e1')
  })

  it('drops an old peek parameter when it writes the address', () => {
    expect(openRecordHref('/calendar', 'peek=exam:e1&date=2026-12-16', { kind: 'task', id: 't1' })).toBe('/calendar?date=2026-12-16&acik=task:t1')
    expect(openRecordHref('/calendar', 'peek=exam:e1', null)).toBe('/calendar')
  })
})

describe('openRecordOf', () => {
  it('reads the open record from acik', () => {
    expect(openRecordOf('acik=exam:e1&date=2026-12-16')).toEqual({ kind: 'exam', id: 'e1' })
    expect(openRecordOf('date=2026-12-16')).toBeNull()
    expect(openRecordOf('acik=exam:..')).toBeNull()
  })

  // Old addresses are redirected by the proxy (legacyOpenRecordAddress); the screens read one name only.
  it('does not read the old peek name', () => {
    expect(openRecordOf('peek=exam:e1')).toBeNull()
  })
})
