import { describe, expect, it } from 'vitest'
import { useCalendarBoard } from '@/features/calendar/queries/use-calendar-board'
import type { CalendarView } from '@/features/calendar/calendar-address'
import { EXAM_GMI_211, pointsResponse } from '@/test/fixtures'
import { calls, json, mockApi, renderScreen } from '@/test/screen'

function BoardProbe({ enabled, view = 'week' }: { enabled: boolean; view?: CalendarView }) {
  const { board, isLoading, isError, range } = useCalendarBoard({
    department: 'GMIM',
    selectedDay: '2026-12-08',
    view,
    enabled,
    today: '2026-12-08',
  })

  if (isLoading) return <div data-state="loading">loading</div>
  if (isError) return <div data-state="error">error</div>
  if (!board) return <div data-state="empty">{range.from}..{range.to}</div>

  return (
    <div data-state="ready">
      <span data-field="range">{board.range.from}..{board.range.to}</span>
      <span data-field="rows">{board.rows.map((r) => `${r.person.rank}:${r.person.id}`).join(',')}</span>
      <span data-field="summary">{board.selectedDay.summary.label}</span>
    </div>
  )
}

describe('useCalendarBoard', () => {
  it('fetches the four existing endpoints for a manager and builds the board', async () => {
    mockApi({
      'GET /api/exams': [EXAM_GMI_211],
      'GET /api/weekly-schedule': [
        { id: 'w-1', assistantId: 'u-emre', dayOfWeek: 2, timeSlot: '14:00-16:00', description: 'Lab', assistant: { id: 'u-emre', name: 'Emre Aydın' } },
      ],
      'GET /api/points': pointsResponse('manager', { inactive: true }),
      'GET /api/calendar/tasks': [
        {
          id: 't-1',
          date: '2026-12-08T00:00:00.000Z',
          description: 'Tutanak',
          status: 'approved',
          points: 2,
          source: 'temsilci_assigned',
          assistant: { id: 'u-ayse', name: 'Ayşe Yıldırım' },
          category: { id: 'cat-1', name: 'Tutanak' },
        },
      ],
    })

    await renderScreen(<BoardProbe enabled />, { role: 'admin', path: '/calendar' })

    const root = document.querySelector('[data-state="ready"]')
    expect(root).not.toBeNull()
    expect(document.querySelector('[data-field="range"]')?.textContent).toBe('2026-12-07..2026-12-13')
    // 10 active ranked people (inactive Hakan Eski excluded)
    expect(document.querySelector('[data-field="rows"]')?.textContent).toContain('1:u-emre')
    expect(document.querySelector('[data-field="rows"]')?.textContent).not.toContain('u-eski')
    // 1 exam (GMI 211: Emre, Can, Burak), 1 task (Ayşe), 1 lesson person (Emre) → 6 free out of 10
    expect(document.querySelector('[data-field="summary"]')?.textContent).toBe('1 sınav, 1 görev, 1 ders; 6 kişi boş')

    const requested = calls.map((call) => `${call.path}?${call.query.toString()}`)
    expect(requested).toContain('/api/exams?department=GMIM')
    expect(requested).toContain('/api/weekly-schedule?department=GMIM')
    expect(requested).toContain('/api/points?department=GMIM')
    expect(requested).toContain('/api/calendar/tasks?department=GMIM&from=2026-12-07&to=2026-12-13')
  })

  it('fires zero requests when disabled (e.g. Ar.Gör)', async () => {
    mockApi({
      'GET /api/exams': [EXAM_GMI_211],
      'GET /api/weekly-schedule': [],
      'GET /api/points': pointsResponse('user'),
      'GET /api/calendar/tasks': [],
    })

    await renderScreen(<BoardProbe enabled={false} />, { role: 'user', path: '/calendar' })

    expect(document.querySelector('[data-state="empty"]')?.textContent).toBe('2026-12-07..2026-12-13')
    expect(calls).toHaveLength(0)
  })

  it('reports error state when any of the four queries fails', async () => {
    mockApi({
      'GET /api/exams': [EXAM_GMI_211],
      'GET /api/weekly-schedule': [],
      'GET /api/points': json({ error: 'SERVER_ERROR' }, 500),
      'GET /api/calendar/tasks': [],
    })

    await renderScreen(<BoardProbe enabled />, { role: 'admin', path: '/calendar' })

    expect(document.querySelector('[data-state="error"]')).not.toBeNull()
  })
})
