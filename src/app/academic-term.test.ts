import { describe, expect, it } from 'vitest'
import { academicTerm } from '@/app/academic-term'

// The sign-in cover names the term from the date alone, so the first screen needs no database read (ADR-0007).
describe('academicTerm', () => {
  const at = (iso: string) => academicTerm(new Date(iso))

  it('autumn runs from September to January', () => {
    expect(at('2026-09-14T09:00:00+03:00')).toBe('2026–2027 Güz')
    expect(at('2026-12-01T09:00:00+03:00')).toBe('2026–2027 Güz')
    expect(at('2027-01-20T09:00:00+03:00')).toBe('2026–2027 Güz')
  })

  it('spring runs from February to June, summer is July and August', () => {
    expect(at('2027-02-10T09:00:00+03:00')).toBe('2026–2027 Bahar')
    expect(at('2027-06-30T09:00:00+03:00')).toBe('2026–2027 Bahar')
    expect(at('2027-07-15T09:00:00+03:00')).toBe('2026–2027 Yaz')
    expect(at('2027-08-31T09:00:00+03:00')).toBe('2026–2027 Yaz')
  })

  it('reads the month in Istanbul time, not the server clock', () => {
    // 31 Aug 22:30 UTC is already 1 September in Istanbul.
    expect(at('2026-08-31T22:30:00Z')).toBe('2026–2027 Güz')
  })
})
