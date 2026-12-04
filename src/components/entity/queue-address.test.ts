import { describe, expect, it } from 'vitest'
import { departmentHref } from '@/components/app-shell/portal-context'
import { parseQueueRecord, queueRecordHref } from '@/components/entity/queue-address'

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
})

describe('departmentHref', () => {
  it('drops the selected record: a record of one department is not in the other', () => {
    expect(departmentHref('/management/approvals', 'department=GMIM&kayit=task:t1', 'DUIM')).toBe('/management/approvals?department=DUIM')
  })
})
