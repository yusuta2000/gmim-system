import { describe, expect, it, vi } from 'vitest'
import { OpenRecordHost } from '@/components/entity/open-record-host'
import { PersonnelRecordPage } from '@/features/people/components/personnel-record-page'
import { getByRole, mockApi, queryAllByRole, renderScreen, sent } from '@/test/screen'

// E3 bilet 04 (ADR-0028): a person's tasks of the period live in their record (kişi kipi); the record no longer sends
// the reader to the Görevler list ("Tüm görevleri gör" is gone).
const person = { id: 'deniz', name: 'Deniz Aras', department: 'DUIM', role: 'user', totalPoints: 20, rank: 1, total: 3 }
const tasks = {
  items: [{ id: 't1', description: 'Laboratuvar raporu', date: '2026-11-20T00:00:00.000Z', points: 2, status: 'approved', source: 'external', category: null, benzer: false }],
  page: 1, pageSize: 50, total: 1, totalPages: 1, kip: 'kisi', donemAcik: true, aralik: { from: '2026-11-01', to: null }, onayliSayi: 1,
}
const historyLink = { name: 'Tüm görevleri gör' }

describe('a person’s task history', () => {
  it('reads a DUİM person’s tasks in DUİM for the Dekan viewing GMİM; a task opens over the record, in the screen (ADR-0029)', async () => {
    mockApi({ 'GET /api/people/deniz/summary': person, 'GET /api/tasks': tasks })
    await renderScreen(<OpenRecordHost><main><PersonnelRecordPage id="deniz" /></main></OpenRecordHost>, {
      role: 'dekan', path: '/people/deniz', search: 'department=GMIM',
    })

    const section = await vi.waitFor(() => getByRole('region', { name: 'Bu dönemin görevleri' }))
    expect(sent('GET', '/api/tasks')[0].query.get('department')).toBe('DUIM')
    expect(getByRole('link', { name: /Laboratuvar raporu/, within: section }).getAttribute('href')).toBe('/people/deniz?department=GMIM&acik=task:t1')
    expect(queryAllByRole('link', historyLink)).toHaveLength(0)
  })

  it('shows an Ar.Gör no tasks of a colleague and asks for none', async () => {
    mockApi({ 'GET /api/people/deniz/summary': { id: person.id, name: person.name, totalPoints: 20, rank: 1, total: 3 } })
    await renderScreen(<OpenRecordHost><main><PersonnelRecordPage id="deniz" /></main></OpenRecordHost>, {
      role: 'user', department: 'DUIM', path: '/people/deniz',
    })

    expect(getByRole('heading', { name: person.name })).toBeTruthy()
    expect(queryAllByRole('region', { name: 'Bu dönemin görevleri' })).toHaveLength(0)
    expect(sent('GET', '/api/tasks')).toHaveLength(0)
  })
})
