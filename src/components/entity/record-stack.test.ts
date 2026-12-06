import { describe, expect, it } from 'vitest'
import { stackOf, stepsBackTo } from '@/components/entity/record-stack'

// ADR-0029 madde 3: a record pressed in a record opens as a new step of the same container; a record already in the
// stack shortens the stack to it.
describe('stackOf', () => {
  type Step = { href: string; label: string; entryId?: string }
  const steps: Record<string, Step> = {
    a: { href: '/management/approvals?kayit=task:n1', label: "Elif Şahin'in bildirimi", entryId: 'a' },
    b: { href: '/management/approvals?kayit=task:n1&acik=person:p1', label: 'Elif Şahin', entryId: 'b' },
  }
  const origins: Record<string, Step | undefined> = { a: undefined, b: steps.a }

  it('lists the steps under the current record, the first one at the bottom', () => {
    expect(stackOf(steps.b, (id) => origins[id]).map((step) => step.label)).toEqual(["Elif Şahin'in bildirimi", 'Elif Şahin'])
  })

  it('is empty with no step under the record, and stops at a step outside history or a loop', () => {
    expect(stackOf(undefined, () => undefined)).toEqual([])
    expect(stackOf({ href: '/people', label: 'Personel' }, () => steps.a)).toEqual([{ href: '/people', label: 'Personel' }])
    expect(stackOf(steps.b, () => steps.b)).toEqual([steps.b])
  })
})

describe('stepsBackTo', () => {
  const stack = ['/people/p1', '/people/p1?acik=task:t1', '/people/p1?acik=exam:e1']

  it('counts the steps back to a record already in the stack', () => {
    expect(stepsBackTo(stack, '/people/p1')).toBe(2)
    expect(stepsBackTo(stack, '/people/p1?acik=task:t1')).toBe(1)
  })

  it('is 0 for the record already open, and undefined for a record not in the stack', () => {
    expect(stepsBackTo(stack, '/people/p1?acik=exam:e1')).toBe(0)
    expect(stepsBackTo(stack, '/people/p1?acik=task:t2')).toBeUndefined()
  })

  it('goes back to the nearest step when a record is in the stack twice', () => {
    expect(stepsBackTo(['/x', '/x?acik=task:t1', '/x', '/x?acik=exam:e1'], '/x')).toBe(1)
  })
})
