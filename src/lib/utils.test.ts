import { describe, expect, it } from 'vitest'
import { cn } from '@/lib/utils'

describe('cn', () => {
  it('keeps a type role beside a text colour (both start with text-)', () => {
    // globals.css: text-meta etc. are font-size roles, text-ink-muted etc. are colours. Merging must keep both.
    expect(cn('text-meta text-ink-muted', 'tabular-nums').split(' ')).toEqual(expect.arrayContaining(['text-meta', 'text-ink-muted', 'tabular-nums']))
    expect(cn('text-section-label font-medium', 'text-status-assigned-ink').split(' ')).toEqual(expect.arrayContaining(['text-section-label', 'text-status-assigned-ink']))
  })

  it('treats the label role as a font size too (ADR-0012 text-label)', () => {
    expect(cn('text-label', 'text-status-pending-ink').split(' ')).toEqual(['text-label', 'text-status-pending-ink'])
  })

  it('lets a later type role replace an earlier one', () => {
    expect(cn('text-meta', 'text-body')).toBe('text-body')
  })
})
