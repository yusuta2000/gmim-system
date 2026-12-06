// The way back from a record page (E1): only a record opened from Onaylar names the notification it came from. On the
// other screens (Görevler, Personel, Takvim) the record keeps the way back it had before the queue, until E4.
import { describe, expect, it, vi } from 'vitest'
import { OpenRecordHost } from '@/components/entity/open-record-host'
import { RecordNavigation } from '@/components/entity/record-navigation'
import { useRecordNavigationSession } from '@/components/entity/record-navigation-context'
import { PersonRecordPage } from '@/features/points/components/person-record-page'
import { ExamRecordPage } from '@/features/calendar/components/exam-record'
import { click, findLink, getByRole, mockApi, nav, queryAllByRole, renderScreen, useScreenHistory } from '@/test/screen'

const person = { id: 'u-elif', name: 'Elif Şahin', totalPoints: 10, rank: 2, total: 10 }
const exam = { id: 'exam-seyir', courseCode: 'DUIM 201', courseName: 'Seyir', date: '2026-12-10', timeSlot: '09:30', classroom: 'A-101', status: 'approved', supervisors: [], declined: [], requiredSupervisors: 1, day: 'Perşembe', department: 'GMIM' }
const routes = {
  [`GET /api/people/${person.id}/summary`]: person,
  [`GET /api/exams/${exam.id}`]: exam,
  // A manager's person record asks for the person's tasks of the term once the summary has arrived.
  'GET /api/tasks': { items: [], page: 1, pageSize: 50, total: 0, totalPages: 1, donemAcik: true, aralik: { from: null, to: null } },
  'GET /api/points': { people: [], canViewDetails: true }, 'GET /api/people': [],'GET /api/categories': [], 'GET /api/weekly-schedule': [], 'GET /api/exams': [], 'GET /api/exam-supervisors': [], 'GET /api/calendar/tasks': [],
}

function windowOf(desktop: boolean) {
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: desktop && !query.includes('prefers-reduced-motion') && !query.includes('coarse'), media: query, addEventListener: () => {}, removeEventListener: () => {} }))
}

// The Görevler list stands in as a link that opens a record through the navigation session, as its rows and names do.
function Opener({ to }: { to: string }) {
  const navigation = useRecordNavigationSession()
  return <button type="button" onClick={() => navigation?.open(to, 'open')}>Aç</button>
}
function Portal({ to }: { to: string }) {
  useScreenHistory()
  const personId = /^\/points\/([^/]+)$/.exec(nav.pathname)?.[1]
  const examId = /^\/calendar\/exams\/([^/]+)$/.exec(nav.pathname)?.[1]
  const taskId = /^\/tasks\/([^/]+)$/.exec(nav.pathname)?.[1]
  return (
    <OpenRecordHost>
      <main>
        {personId ? <PersonRecordPage id={personId} />
          : examId ? <ExamRecordPage id={examId} />
            : taskId ? <RecordNavigation list={<p>Görev listesi</p>} backHref="/tasks" backLabel="Görevler" tracked title="Görev" recordKey={taskId}><h2>Görev</h2></RecordNavigation>
              : <Opener to={to} />}
      </main>
    </OpenRecordHost>
  )
}
const openFromTasks = async (to: string) => {
  await renderScreen(<Portal to={to} />, { role: 'admin', path: '/tasks' })
  await click(getByRole('button', { name: 'Aç' }))
  await vi.waitFor(() => expect(window.location.pathname).toBe(to))
}

describe('a record opened from Görevler keeps its way back from before the queue (E1 brings it to Onaylar only)', () => {
  it.each(['/tasks/t-1', `/points/${person.id}`, `/calendar/exams/${exam.id}`])('on desktop the panel of %s has no back link, only its close button', async (to) => {
    windowOf(true)
    mockApi(routes)
    await openFromTasks(to)

    const panel = await vi.waitFor(() => getByRole('complementary'))
    expect(queryAllByRole('link', { within: panel }).filter((link) => link.textContent === 'Görevler')).toEqual([])
    expect(panel.querySelector('[data-slot="record-head"] a')).toBeNull()
  })

  it.each([
    [`/points/${person.id}`, 'Görevlendirme sırası', '/points'],
    [`/calendar/exams/${exam.id}`, 'Takvim', '/calendar'],
  ])('on a phone the page of %s goes back to its own list (%s)', async (to, label, href) => {
    windowOf(false)
    mockApi(routes)
    await openFromTasks(to)

    await vi.waitFor(() => expect(findLink(label)?.getAttribute('href')).toBe(href))
    expect(findLink('Görevler')).toBeUndefined()
  })
})
