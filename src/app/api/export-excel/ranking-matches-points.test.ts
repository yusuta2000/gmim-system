// @vitest-environment node
// E2 bilet 05: the Görevlendirme sırası download carries the screen's equal-share deviation, this period's task count
// and last task, for the same people, from the same calculation (ADR-0025). Both routes read one fake database.
import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as XLSX from 'xlsx'

const sessionState = vi.hoisted(() => ({ current: null as null | { id: string; name: string; role: string; department: string } }))
vi.mock('@/lib/db', async () => {
  const { createFakeDb } = await import('@/test/apply-where')
  const day = (date: string) => new Date(`${date}T00:00:00.000Z`)
  const person = (id: string, name: string, totalPoints: number, order: number, extra: Record<string, unknown> = {}) => ({
    id, name, totalPoints, order, isActive: true, role: 'user', department: 'GMIM', email: `${id}@example.test`, faculty: 'DF', ...extra,
  })
  const task = (id: string, assistantId: string, date: string, extra: Record<string, unknown> = {}) => ({
    id, assistantId, date: day(date), status: 'approved', source: 'external', points: 2, categoryId: 'cat', ...extra,
  })
  return {
    db: createFakeDb({
      researchAssistant: [
        person('emre', 'Emre Aydın', 8, 1),
        person('can', 'Can Öztürk', 10, 2),
        person('zeynep', 'Zeynep Arslan', 13, 3, { role: 'admin' }),
        person('pasif', 'Pasif Kişi', 1, 4, { isActive: false }),
        person('duim', 'DUİM Kişi', 40, 1, { department: 'DUIM' }),
      ],
      permanentDuty: [],
      pointCategory: [{ id: 'cat', name: 'Genel görev' }],
      academicPeriod: [],
      // The last Dönem Yönetimi action: 10 Nov; tasks before it are last period's.
      importLog: [{ id: 'log', fileName: 'period:GMIM:reset:zeynep', fileType: 'audit', createdAt: new Date('2026-11-10T08:00:00.000Z') }],
      task: [
        task('t1', 'can', '2026-11-01'),
        task('t2', 'can', '2026-11-12'),
        task('t3', 'can', '2026-11-28'),
        task('t4', 'zeynep', '2026-11-20'),
        task('t5', 'zeynep', '2026-11-25', { source: 'absence_compensation' }),
        task('t6', 'emre', '2026-11-30', { status: 'pending' }),
        task('t7', 'pasif', '2026-11-29'),
      ],
    }),
  }
})
vi.mock('@/lib/auth/session', () => ({
  requireSession: vi.fn(async () => sessionState.current),
  UnauthenticatedError: class UnauthenticatedError extends Error {},
}))

import { GET as exportGET } from '@/app/api/export-excel/route'
import { GET as pointsGET } from '@/app/api/points/route'

const download = async () => {
  const response = await exportGET(new Request('http://localhost/api/export-excel?type=ranking&department=GMIM'))
  const workbook = XLSX.read(Buffer.from(await response.arrayBuffer()))
  return XLSX.utils.sheet_to_json<Record<string, unknown>>(workbook.Sheets['Görevlendirme sırası'], { defval: '' })
}

describe('Görevlendirme sırası download', () => {
  beforeEach(() => {
    sessionState.current = { id: 'zeynep', name: 'Zeynep Arslan', role: 'admin', department: 'GMIM' }
  })

  it("has the screen's deviation, task count and last task for every active person", async () => {
    const rows = await download()
    const screen = await (await pointsGET(new Request('http://localhost/api/points?department=GMIM'))).json()

    // Worked by hand: 8 + 10 + 13 = 31 over 3, share 10.3; deviations −2.3, −0.3, +2.7. From 10 Nov: Can 2 tasks
    // (12 and 28 Nov), Zeynep 1 (her compensation is not a task), Emre 0 (his only task waits).
    expect(rows.map((row) => [row['Sıra'], row['Ad Soyad'], row['Eşit Paydan Sapma'], row['Bu Dönem Görev'], row['Son Görev']])).toEqual([
      [1, 'Emre Aydın', -2.3, 0, ''],
      [2, 'Can Öztürk', -0.3, 2, '28 Kas 2026'],
      [3, 'Zeynep Arslan', 2.7, 1, '20 Kas 2026'],
      ['', 'Pasif Kişi', '', '', ''],
    ])
    for (const row of rows.filter((entry) => entry['Sıra'] !== '')) {
      const person = screen.people.find((entry: { name: string }) => entry.name === row['Ad Soyad'])
      expect(row['Eşit Paydan Sapma']).toBe(person.deviation)
      expect(row['Bu Dönem Görev']).toBe(person.periodTaskCount)
    }
  })

  it('stays closed to an Ar.Gör', async () => {
    sessionState.current = { id: 'can', name: 'Can Öztürk', role: 'user', department: 'GMIM' }
    const response = await exportGET(new Request('http://localhost/api/export-excel?type=ranking&department=GMIM'))
    expect(response.status).toBe(403)
  })
})
