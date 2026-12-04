import { describe, expect, it } from 'vitest'
import { PeekHost } from '@/components/entity/peek-host'
import { PersonnelRecordPage } from '@/features/people/components/personnel-record-page'
import { getByRole, mockApi, queryAllByRole, renderScreen } from '@/test/screen'

const person = { id: 'deniz', name: 'Deniz Aras', department: 'DUIM', recentTasks: [] }
const historyLink = { name: 'Tüm görevleri gör' }

describe('a person’s task history', () => {
  it('takes the Dekan from a GMİM-viewed Personel record to the person’s DUİM history', async () => {
    mockApi({ 'GET /api/people/deniz/summary': person })
    await renderScreen(<main><PersonnelRecordPage id="deniz" /></main>, {
      role: 'dekan', path: '/people/deniz', search: 'department=GMIM',
    })

    const recent = getByRole('region', { name: 'Son görevler' })
    const link = getByRole('link', { ...historyLink, within: recent })
    expect(link.getAttribute('href')).toBe('/tasks?assistantId=deniz&department=DUIM')
  })

  // Onaylar has no Peek since it became a queue (ADR-0024); the preview elsewhere still offers the history.
  it('offers the same filtered history from a manager’s person preview', async () => {
    mockApi({ 'GET /api/people/deniz/summary': person })
    await renderScreen(<PeekHost><main>Görevler</main></PeekHost>, {
      role: 'admin', department: 'DUIM', path: '/tasks', search: 'peek=person:deniz',
    })

    expect(getByRole('link', historyLink).getAttribute('href')).toBe('/tasks?assistantId=deniz')
  })

  it('does not offer a person’s history in an Ar.Gör preview', async () => {
    mockApi({ 'GET /api/people/deniz/summary': { id: person.id, name: person.name, totalPoints: 20 } })
    await renderScreen(<PeekHost><main>Puan Tablosu</main></PeekHost>, {
      role: 'user', department: 'DUIM', path: '/points', search: 'peek=person:deniz',
    })

    expect(getByRole('heading', { name: person.name })).toBeTruthy()
    expect(queryAllByRole('link', historyLink)).toHaveLength(0)
  })
})
