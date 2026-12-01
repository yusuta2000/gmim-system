import { describe, expect, it } from 'vitest'
import { cn } from '@/lib/utils'

describe('cn', () => {
  it('keeps a type role beside a text colour (both start with text-)', () => {
    // globals.css: text-meta etc. are font-size roles, text-ink-muted etc. are colours. Merging must keep both.
    expect(cn('text-meta text-ink-muted', 'tabular-nums').split(' ')).toEqual(expect.arrayContaining(['text-meta', 'text-ink-muted', 'tabular-nums']))
    expect(cn('text-section-label font-medium', 'text-status-assigned-ink').split(' ')).toEqual(expect.arrayContaining(['text-section-label', 'text-status-assigned-ink']))
  })

  it('lets a later type role replace an earlier one', () => {
    expect(cn('text-meta', 'text-body')).toBe('text-body')
  })
})
