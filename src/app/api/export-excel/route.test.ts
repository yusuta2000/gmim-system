// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as XLSX from 'xlsx'

// The ranking sheet also reads this period's tasks (E2 bilet 05): no period, no period action, no tasks here.
vi.mock('@/lib/db', () => ({
  db: {
    researchAssistant: { findMany: vi.fn() },
    academicPeriod: { findFirst: vi.fn(async () => null) },
    importLog: { findFirst: vi.fn(async () => null) },
    task: { groupBy: vi.fn(async () => []) },
  },
}))
vi.mock('@/lib/auth/session', () => ({
  requireSession: vi.fn(),
  UnauthenticatedError: class UnauthenticatedError extends Error {},
}))

import { db } from '@/lib/db'
import { requireSession } from '@/lib/auth/session'
import { GET } from '@/app/api/export-excel/route'

const session = requireSession as unknown as ReturnType<typeof vi.fn>
const assistants = db.researchAssistant as unknown as { findMany: ReturnType<typeof vi.fn> }

const person = (id: string, name: string, totalPoints: number, order: number, isActive = true) => ({
  id, name, totalPoints, order, isActive, email: `${id}@example.test`, faculty: 'DF', department: 'GMIM', role: 'user', permanentDuties: [],
})

describe('export-excel ranking sheet', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    session.mockResolvedValue({ id: 'admin-1', name: 'Yönetici', role: 'admin', department: 'GMIM' })
    // Brief §4 demo totals; a passive person with the lowest total must not take rank 1.
    assistants.findMany.mockResolvedValue([
      person('pasif', 'Pasif Kişi', 0, 0, false),
      person('emre', 'Emre Aydın', 8, 1),
      person('can', 'Can Öztürk', 10, 3),
      person('mehmet', 'Mehmet Kaplan', 10, 2),
    ])
  })

  it('numbers active people by the rank of the points table and leaves passive people unranked', async () => {
    const response = await GET(new Request('http://localhost/api/export-excel?type=ranking&department=GMIM'))
    const workbook = XLSX.read(Buffer.from(await response.arrayBuffer()))
    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(workbook.Sheets['Görevlendirme sırası'])

    expect(rows.map((row) => [row['Sıra'] || null, row['Ad Soyad']])).toEqual([
      [1, 'Emre Aydın'],
      [2, 'Mehmet Kaplan'],
      [3, 'Can Öztürk'],
      [null, 'Pasif Kişi'],
    ])
  })

  it('keeps several passive people after the ranked ones, in the order they came', async () => {
    assistants.findMany.mockResolvedValue([
      person('pasif-b', 'Pasif B', 0, 0, false),
      person('can', 'Can Öztürk', 10, 3),
      person('pasif-a', 'Pasif A', 3, 1, false),
      person('emre', 'Emre Aydın', 8, 1),
      person('pasif-c', 'Pasif C', 1, 2, false),
    ])

    const response = await GET(new Request('http://localhost/api/export-excel?type=ranking&department=GMIM'))
    const workbook = XLSX.read(Buffer.from(await response.arrayBuffer()))
    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(workbook.Sheets['Görevlendirme sırası'])

    expect(rows.map((row) => [row['Sıra'] || null, row['Ad Soyad']])).toEqual([
      [1, 'Emre Aydın'],
      [2, 'Can Öztürk'],
      [null, 'Pasif B'],
      [null, 'Pasif A'],
      [null, 'Pasif C'],
    ])
  })
})
