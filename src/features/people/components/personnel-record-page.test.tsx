import { describe, expect, it, vi } from 'vitest'
import { OpenRecordHost } from '@/components/entity/open-record-host'
import { PersonnelRecordPage } from '@/features/people/components/personnel-record-page'
import { TaskRecord } from '@/features/tasks/components/task-record-page'
import { click, findLink, getByRole, mockApi, nav, renderScreen, useScreenHistory } from '@/test/screen'

// E3 (ADR-0028, in place of ADR-0022): a task in the person record is a step to the task's record, whose way back names
// the person and returns to the same record and view.
const person = { id: 'can', name: 'Can Öztürk', totalPoints: 365, rank: 4, total: 10, role: 'user', breakdown: [] }
const task = {
  id: 't1', description: 'Gemi Dizel Motorları gözetmenliği', date: '2026-12-10T00:00:00.000Z', status: 'approved', points: 5, source: 'external',
  hoursWorked: null, notes: null, rejectionReason: null, category: null, assignedBy: null, exam: null, assistant: { id: 'can', name: 'Can Öztürk' },
}
const tasks = { items: [{ ...task, benzer: false }], page: 1, pageSize: 50, total: 1, totalPages: 1, kip: 'kisi', donemAcik: true, aralik: { from: '2026-11-01', to: null }, onayliSayi: 1 }

function Portal() {
  useScreenHistory()
  const taskId = /^\/tasks\/([^/]+)$/.exec(nav.pathname)?.[1]
  return <OpenRecordHost><main>{taskId ? <TaskRecord id={taskId} /> : <PersonnelRecordPage id="can" />}</main></OpenRecordHost>
}

describe('tasks in the person record', () => {
  // ADR-0029 madde 3 (E3.5 bilet 05): on a phone the task is a page over the person, under Personel.
  it('opens a task as a page, named back by the person, and returns to the same record and view', async () => {
    vi.stubGlobal('matchMedia', (query: string) => ({ matches: false, media: query, addEventListener: () => {}, removeEventListener: () => {} }))
    mockApi({ 'GET /api/people/can/summary': person, 'GET /api/tasks': tasks, 'GET /api/tasks/t1': task })
    await renderScreen(<Portal />, { role: 'admin', path: '/people/can', search: 'gorevler=ac' })
    const section = await vi.waitFor(() => getByRole('region', { name: 'Bu dönemin görevleri' }))
    const opener = getByRole('link', { name: /Gemi Dizel Motorları/, within: section })
    expect(opener.getAttribute('href')).toBe('/people/can?gorevler=ac&acik=task:t1')
    await click(opener)
    await vi.waitFor(() => expect(nav.search).toBe('gorevler=ac&acik=task:t1'))
    expect(nav.pathname).toBe('/people/can')
    const back = await vi.waitFor(() => findLink('Can Öztürk')!)
    expect(back.getAttribute('href')).toBe('/people/can?gorevler=ac')
    await click(back)
    await vi.waitFor(() => expect(nav.search).toBe('gorevler=ac'))
    expect(nav.pathname).toBe('/people/can')
  })
})
