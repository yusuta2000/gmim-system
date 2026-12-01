import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { ExamCard } from '@/features/calendar/components/calendar-screen'
import type { CalendarExam } from '@/features/calendar/types'

vi.mock('next/navigation', () => ({ useRouter: () => ({}), useSearchParams: () => new URLSearchParams() }))

const exam: CalendarExam = {
  id: 'exam-1',
  courseCode: 'GMI 211',
  courseName: 'Statik',
  instructor: 'Hoca',
  date: '2026-12-08T00:00:00.000Z',
  day: 'Salı',
  timeSlot: '10:00-12:00',
  classroom: 'D-101',
  requiredSupervisors: 3,
  notes: null,
  supervisors: [{ id: 's-1', assistantId: 'user-1', assistant: { id: 'user-1', name: 'Ben Kendim' }, status: 'pending' }],
  declined: [],
  categoryId: null,
}

function render(canManage: boolean, overrides: Partial<CalendarExam> = {}) {
  return renderToStaticMarkup(
    <ExamCard exam={{ ...exam, ...overrides }} schedules={[]} canManage={canManage} assigning={false} onAssign={() => {}} people={[]} adding={false} onAddSupervisor={() => {}} categories={[]} onDelete={() => {}} />,
  )
}

describe('ExamCard', () => {
  it('shows a research assistant only their own status, with no supervisor counts or lists', () => {
    const html = render(false)

    expect(html).toContain('Yanıtınız bekleniyor')
    expect(html).not.toContain('Atananlar')
    expect(html).not.toContain('Reddedenler')
    expect(html).not.toContain('gözetmen eksik')
    expect(html).not.toContain('1/3')
  })

  it('tells a research assistant when they have accepted', () => {
    const html = render(false, { supervisors: [{ ...exam.supervisors[0], status: 'accepted' }] })

    expect(html).toContain('Kabul ettiniz')
  })

  it('keeps the full supervisor view for managers', () => {
    const html = render(true, { declined: [{ id: 'a-2', name: 'Reddeden Kişi' }] })

    expect(html).toContain('1/3')
    expect(html).toContain('2 gözetmen eksik')
    expect(html).toContain('Atananlar')
    expect(html).toContain('Ben Kendim')
    expect(html).toContain('Reddedenler')
    expect(html).toContain('Reddeden Kişi')
  })
})
