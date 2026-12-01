import { afterEach, describe, expect, it, vi } from 'vitest'
import PartsPage from '@/app/parcalar/page'

const notFound = vi.hoisted(() => vi.fn(() => { throw new Error('NEXT_NOT_FOUND') }))
vi.mock('next/navigation', () => ({ notFound }))

// The page reads NODE_ENV when it renders, so the stub is set per call (not before import: React picks its runtime then).
describe('/parcalar', () => {
  afterEach(() => { vi.unstubAllEnvs(); notFound.mockClear() })

  it('is not found in production', () => {
    vi.stubEnv('NODE_ENV', 'production')
    expect(() => PartsPage()).toThrow('NEXT_NOT_FOUND')
    expect(notFound).toHaveBeenCalledTimes(1)
  })

  it('shows the parts outside production', () => {
    vi.stubEnv('NODE_ENV', 'development')
    expect(PartsPage()).toBeTruthy()
    expect(notFound).not.toHaveBeenCalled()
  })
})
