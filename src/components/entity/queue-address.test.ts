import { describe, expect, it } from 'vitest'
import { departmentHref } from '@/components/app-shell/portal-context'
import { parseQueueRecord, queueRecordHref, recordTasksHref, recordTasksOf } from '@/components/entity/queue-address'

describe('parseQueueRecord', () => {
  it('reads task:<id>, the one kind a queue selects today', () => {
    expect(parseQueueRecord('task:t_1')).toBe('t_1')
    expect(parseQueueRecord('person:p1')).toBeNull()
    expect(parseQueueRecord(null)).toBeNull()
  })

  it('rejects ids that are not plain ids', () => {
    for (const id of ['..', 'a/b', 'a%2Fb', 'a?b', 'a b', '']) expect(parseQueueRecord(`task:${id}`), id).toBeNull()
  })
})

describe('queueRecordHref', () => {
  it('sets or removes kayit and keeps the other parameters', () => {
    expect(queueRecordHref('/management/approvals', 'department=DUIM', 't1')).toBe('/management/approvals?department=DUIM&kayit=task:t1')
    expect(queueRecordHref('/management/approvals', 'kayit=task:t1&department=DUIM', 't2')).toBe('/management/approvals?department=DUIM&kayit=task:t2')
    expect(queueRecordHref('/management/approvals', 'department=DUIM&kayit=task%3At1', null)).toBe('/management/approvals?department=DUIM')
    expect(queueRecordHref('/management/approvals', 'kayit=task:t1', null)).toBe('/management/approvals')
  })

  it("another selection drops the record's tasks view (E1 bilet 06)", () => {
    expect(queueRecordHref('/management/approvals', 'department=DUIM&gorevler=ac&sayfa=2&ara=rapor&kayit=task:t1', 't2')).toBe('/management/approvals?department=DUIM&kayit=task:t2')
  })
})

describe('record tasks view (E1 bilet 06)', () => {
  it('reads gorevler, sayfa and ara; a bad page is the first', () => {
    expect(recordTasksOf('')).toEqual({ open: false, page: 1, search: '' })
    expect(recordTasksOf('gorevler=ac&sayfa=3&ara=rapor+yaz%C4%B1m%C4%B1')).toEqual({ open: true, page: 3, search: 'rapor yazımı' })
    expect(recordTasksOf('gorevler=ac&sayfa=-1')).toEqual({ open: true, page: 1, search: '' })
    expect(recordTasksOf('gorevler=ac&sayfa=abc').page).toBe(1)
  })

  it('writes the view for one record, its kayit last; a closed view leaves nothing', () => {
    expect(recordTasksHref('/management/approvals', 'department=DUIM', 't1', { open: true, page: 1, search: '' })).toBe('/management/approvals?department=DUIM&gorevler=ac&kayit=task:t1')
    expect(recordTasksHref('/management/approvals', '', 't1', { open: true, page: 2, search: 'rapor' })).toBe('/management/approvals?gorevler=ac&sayfa=2&ara=rapor&kayit=task:t1')
    expect(recordTasksHref('/management/approvals', 'gorevler=ac&sayfa=2&ara=x&kayit=task:t1', 't1', { open: false, page: 1, search: '' })).toBe('/management/approvals?kayit=task:t1')
  })
})

describe('departmentHref', () => {
  it('drops the selected record: a record of one department is not in the other', () => {
    expect(departmentHref('/management/approvals', 'department=GMIM&kayit=task:t1', 'DUIM')).toBe('/management/approvals?department=DUIM')
    expect(departmentHref('/management/approvals', 'department=GMIM&gorevler=ac&sayfa=2&ara=x&kayit=task:t1', 'DUIM')).toBe('/management/approvals?department=DUIM')
  })

  // ADR-0029 madde 7: the open record closes, the screen stays with its own view.
  it('closes the open record and keeps the screen', () => {
    expect(departmentHref('/calendar', 'department=GMIM&date=2026-12-16&acik=exam:e1', 'DUIM')).toBe('/calendar?department=DUIM&date=2026-12-16')
    expect(departmentHref('/dashboard', 'acik=task:t1', 'DUIM')).toBe('/dashboard?department=DUIM')
  })
})
