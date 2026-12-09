import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const horn = vi.fn()
vi.mock('@/lib/fun-engine', () => ({ horn }))

import { playApproveHorn, setFunChoice, toFunChoice } from '@/features/fun-mode/fun-mode'
import { reviewTaskDecision } from '@/features/tasks/task-decision'

const flush = () => new Promise((resolve) => setTimeout(resolve, 0))

function memoryStorage() {
  const data = new Map<string, string>()
  return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v), removeItem: (k: string) => void data.delete(k), clear: () => data.clear() }
}

beforeEach(() => vi.stubGlobal('localStorage', memoryStorage()))

afterEach(() => {
  horn.mockReset()
  vi.unstubAllGlobals()
})

describe('Eğlence modu', () => {
  it('is off unless the stored choice says on or quiet', () => {
    expect(toFunChoice(null)).toBe('off')
    expect(toFunChoice('party')).toBe('off')
    expect(toFunChoice('on')).toBe('on')
    expect(toFunChoice('quiet')).toBe('quiet')
  })

  it('sounds the horn only while the mode is on with sound', async () => {
    playApproveHorn()
    setFunChoice('quiet')
    playApproveHorn()
    await flush()
    expect(horn).not.toHaveBeenCalled()
    setFunChoice('on')
    playApproveHorn()
    await flush()
    expect(horn).toHaveBeenCalledTimes(1)
  })

  it('sounds the horn after an approval the server wrote, not after a rejection', async () => {
    setFunChoice('on')
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ task: { id: 't1', points: 2 } }), { status: 200 })))
    await reviewTaskDecision({ taskId: 't1', action: 'reject', rejectionReason: 'eksik' })
    await flush()
    expect(horn).not.toHaveBeenCalled()
    await reviewTaskDecision({ taskId: 't1', action: 'approve' })
    await flush()
    expect(horn).toHaveBeenCalledTimes(1)
  })
})
