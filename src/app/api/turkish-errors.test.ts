// @vitest-environment node
// Every message a user can read in an API answer is Turkish, and an internal error never leaks its text.
import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/db', () => ({
  db: {
    notification: { findUnique: vi.fn(), update: vi.fn(), updateMany: vi.fn(), create: vi.fn(), findMany: vi.fn(), count: vi.fn() },
    researchAssistant: { findUnique: vi.fn() },
    weeklySchedule: { findUnique: vi.fn(), delete: vi.fn() },
  },
}))
vi.mock('@/lib/auth/session', () => {
  class UnauthenticatedError extends Error {}
  return { requireSession: vi.fn(), UnauthenticatedError }
})
vi.mock('@/features/import-export/server/workbook-sync', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/features/import-export/server/workbook-sync')>()),
  previewWorkbookSync: vi.fn(),
}))

import { db } from '@/lib/db'
import { requireSession } from '@/lib/auth/session'
import { previewWorkbookSync } from '@/features/import-export/server/workbook-sync'
import { POST as createNotification, PUT as updateNotification } from '@/app/api/notifications/route'
import { DELETE as deleteSchedule } from '@/app/api/weekly-schedule/route'
import { PUT as approveTask } from '@/app/api/approve-task/route'
import { POST as syncWorkbook } from '@/app/api/sync-workbook/route'

const fn = (value: unknown) => value as ReturnType<typeof vi.fn>
const ENGLISH = /\b(is|are) required\b|\brequired\b|Failed|marked as read|deleted|must be/

function put(path: string, body: unknown, method = 'PUT') {
  return new Request(`http://localhost${path}`, { method, body: JSON.stringify(body) })
}

beforeEach(() => {
  vi.clearAllMocks()
  vi.spyOn(console, 'error').mockImplementation(() => {})
  fn(requireSession).mockResolvedValue({ id: 'admin-1', role: 'admin', department: 'GMIM' })
})

describe('Turkish API errors', () => {
  it('notification errors are Turkish', async () => {
    const create = await createNotification(put('/api/notifications', { title: 'x' }, 'POST'))
    expect(create.status).toBe(400)
    expect(JSON.stringify(await create.json())).not.toMatch(ENGLISH)

    const update = await updateNotification(put('/api/notifications', {}))
    expect(update.status).toBe(400)
    expect(JSON.stringify(await update.json())).not.toMatch(ENGLISH)

    fn(requireSession).mockResolvedValue({ id: 'user-1', role: 'user', department: 'GMIM' })
    const all = await updateNotification(put('/api/notifications', { markAllRead: true }))
    expect(JSON.stringify(await all.json())).not.toMatch(ENGLISH)
  })

  it('weekly schedule errors and confirmations are Turkish', async () => {
    const missing = await deleteSchedule(new Request('http://localhost/api/weekly-schedule', { method: 'DELETE' }))
    expect(missing.status).toBe(400)
    expect(JSON.stringify(await missing.json())).not.toMatch(ENGLISH)

    fn(db.weeklySchedule.findUnique).mockResolvedValue({ id: 's1', assistant: { department: 'GMIM' } })
    const done = await deleteSchedule(new Request('http://localhost/api/weekly-schedule?id=s1', { method: 'DELETE' }))
    expect(JSON.stringify(await done.json())).not.toMatch(ENGLISH)
  })

  it('task approval errors are Turkish', async () => {
    const missing = await approveTask(put('/api/approve-task', {}))
    expect(missing.status).toBe(400)
    expect(JSON.stringify(await missing.json())).not.toMatch(ENGLISH)

    const bad = await approveTask(put('/api/approve-task', { taskId: 't1', action: 'maybe' }))
    expect(bad.status).toBe(400)
    expect(JSON.stringify(await bad.json())).not.toMatch(ENGLISH)
  })

  it('does not send internal error text on 500', async () => {
    fn(previewWorkbookSync).mockRejectedValue(new Error('connect ECONNREFUSED 10.0.0.1:5432'))
    const form = new FormData()
    form.append('file', new File([new Uint8Array([1, 2, 3])], 'takip.xlsx'))
    form.append('mode', 'preview')
    const response = await syncWorkbook(new Request('http://localhost/api/sync-workbook', { method: 'POST', body: form }))
    expect(response.status).toBe(500)
    const text = JSON.stringify(await response.json())
    expect(text).not.toMatch(/ECONNREFUSED|Error:/)
  })
})
