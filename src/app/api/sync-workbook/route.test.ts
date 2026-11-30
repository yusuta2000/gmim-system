// @vitest-environment node
// The main tracking workbook replaces a department's tasks: only a manager of that department (dekan: both)
// may preview it, and a commit needs the hash of the exact file that was previewed.
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createHash } from 'node:crypto'

vi.mock('@/lib/auth/session', () => {
  class UnauthenticatedError extends Error {}
  return { requireSession: vi.fn(), UnauthenticatedError }
})
vi.mock('@/features/import-export/server/workbook-sync', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/features/import-export/server/workbook-sync')>()),
  previewWorkbookSync: vi.fn(),
  commitWorkbookSync: vi.fn(),
}))

import { requireSession, UnauthenticatedError } from '@/lib/auth/session'
import { commitWorkbookSync, previewWorkbookSync, WorkbookSyncError } from '@/features/import-export/server/workbook-sync'
import { POST } from './route'

const fn = (value: unknown) => value as ReturnType<typeof vi.fn>
const admin = { id: 'admin-gmim', role: 'admin', department: 'GMIM' }
const bytes = Buffer.from('workbook bytes')
const hashOf = (buffer: Buffer) => createHash('sha256').update(buffer).digest('hex')

function post(fields: { mode?: string; department?: string; previewHash?: string; file?: Buffer | null }) {
  const form = new FormData()
  const file = fields.file === undefined ? bytes : fields.file
  if (file) form.append('file', new File([new Uint8Array(file)], 'takip.xlsx'))
  for (const key of ['mode', 'department', 'previewHash'] as const) if (fields[key]) form.append(key, fields[key]!)
  return POST(new Request('http://localhost/api/sync-workbook', { method: 'POST', body: form }))
}

describe('POST /api/sync-workbook', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    fn(requireSession).mockResolvedValue(admin)
    fn(previewWorkbookSync).mockResolvedValue({ people: [] })
    fn(commitWorkbookSync).mockResolvedValue({ deleted: 3, inserted: 5 })
  })

  const untouched = () => {
    expect(previewWorkbookSync).not.toHaveBeenCalled()
    expect(commitWorkbookSync).not.toHaveBeenCalled()
  }

  it('is 401 without a session', async () => {
    fn(requireSession).mockRejectedValue(new UnauthenticatedError())
    expect((await post({ mode: 'commit', previewHash: hashOf(bytes) })).status).toBe(401)
    untouched()
  })

  it('is 403 for an Ar.Gör', async () => {
    fn(requireSession).mockResolvedValue({ id: 'user-gmim', role: 'user', department: 'GMIM' })
    expect((await post({ mode: 'commit', previewHash: hashOf(bytes) })).status).toBe(403)
    untouched()
  })

  it("is 403 for a manager on the other department's workbook", async () => {
    expect((await post({ mode: 'commit', department: 'DUIM', previewHash: hashOf(bytes) })).status).toBe(403)
    untouched()
  })

  it('lets dekan sync either department', async () => {
    fn(requireSession).mockResolvedValue({ id: 'dekan', role: 'dekan', department: 'GMIM' })
    expect((await post({ mode: 'commit', department: 'DUIM', previewHash: hashOf(bytes) })).status).toBe(200)
    expect(commitWorkbookSync).toHaveBeenCalledWith(expect.objectContaining({ department: 'DUIM' }))
  })

  it("previews the caller's own department when none is given", async () => {
    const response = await post({ mode: 'preview' })
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ people: [] })
    expect(previewWorkbookSync).toHaveBeenCalledWith({ buffer: bytes, department: 'GMIM' })
    expect(commitWorkbookSync).not.toHaveBeenCalled()
  })

  it('refuses a request without a mode, so nothing is written without a preview', async () => {
    const response = await post({})
    expect(response.status).toBe(400)
    expect((await response.json()).error).toBe('PREVIEW_REQUIRED')
    untouched()
  })

  it('refuses a commit without the preview hash', async () => {
    expect((await post({ mode: 'commit' })).status).toBe(400)
    untouched()
  })

  it('refuses a commit of a file that changed after the preview', async () => {
    const response = await post({ mode: 'commit', previewHash: hashOf(Buffer.from('another file')) })
    expect(response.status).toBe(409)
    expect((await response.json()).error).toBe('PREVIEW_MISMATCH')
    untouched()
  })

  it('commits the previewed file to the requested department', async () => {
    const response = await post({ mode: 'commit', department: 'GMIM', previewHash: hashOf(bytes) })
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual(expect.objectContaining({ deleted: 3, inserted: 5 }))
    expect(commitWorkbookSync).toHaveBeenCalledWith({ buffer: bytes, department: 'GMIM' })
  })

  it('refuses a missing file', async () => {
    expect((await post({ mode: 'preview', file: null })).status).toBe(400)
    untouched()
  })

  it('refuses a file over 5 MB', async () => {
    const big = Buffer.alloc(5 * 1024 * 1024 + 1)
    expect((await post({ mode: 'commit', previewHash: hashOf(big), file: big })).status).toBe(400)
    untouched()
  })

  it('answers a workbook problem with 400 and its message', async () => {
    fn(previewWorkbookSync).mockRejectedValue(new WorkbookSyncError('NO_PERSON_SHEETS', 'Kişi sayfası bulunamadı'))
    const response = await post({ mode: 'preview' })
    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({ error: 'NO_PERSON_SHEETS', message: 'Kişi sayfası bulunamadı' })
  })
})
