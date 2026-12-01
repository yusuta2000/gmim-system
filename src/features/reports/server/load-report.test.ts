import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const db = vi.hoisted(() => ({ researchAssistant: { findUnique: vi.fn() } }))
vi.mock('@/lib/db', () => ({ db }))

import { isFixPlanOwner } from '@/features/reports/server/load-report'

const emailOf = (email: string | null) => db.researchAssistant.findUnique.mockResolvedValue(email === null ? null : { email })

beforeEach(() => vi.clearAllMocks())
afterEach(() => vi.unstubAllEnvs())

describe('isFixPlanOwner', () => {
  it('fix plan tab is visible only to accounts in FIX_PLAN_EMAILS', async () => {
    vi.stubEnv('FIX_PLAN_EMAILS', 'bir@example.test, Iki@Example.test')

    emailOf('bir@example.test')
    expect(await isFixPlanOwner('u-1')).toBe(true)
    emailOf('iki@example.test')
    expect(await isFixPlanOwner('u-2')).toBe(true)
    emailOf('baska@example.test')
    expect(await isFixPlanOwner('u-3')).toBe(false)
  })

  it('a configured list replaces the built-in accounts instead of adding to them', async () => {
    vi.stubEnv('FIX_PLAN_EMAILS', 'bir@example.test')
    emailOf('ymutlu@itu.edu.tr')

    expect(await isFixPlanOwner('u-1')).toBe(false)
  })

  it('falls back to the current accounts when the variable is missing or empty', async () => {
    vi.stubEnv('FIX_PLAN_EMAILS', '')
    emailOf('ymutlu@itu.edu.tr')
    expect(await isFixPlanOwner('u-1')).toBe(true)
    emailOf('coskunm19@itu.edu.tr')
    expect(await isFixPlanOwner('u-2')).toBe(true)
    emailOf('baska@example.test')
    expect(await isFixPlanOwner('u-3')).toBe(false)
  })

  it('nobody without an email or a record is an owner', async () => {
    vi.stubEnv('FIX_PLAN_EMAILS', ' , ')
    emailOf(null)
    expect(await isFixPlanOwner('u-1')).toBe(false)
    db.researchAssistant.findUnique.mockResolvedValue({ email: null })
    expect(await isFixPlanOwner('u-2')).toBe(false)
  })
})
