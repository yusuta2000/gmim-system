import { describe, expect, it } from 'vitest'
import { ExamCardBody, LessonCardBody, TaskCardBody } from '@/features/calendar/components/event-card'
import { EXAM_GMI_211, EXAM_GMI_211_FOR_CAN } from '@/test/fixtures'
import { pageText, renderScreen } from '@/test/screen'

describe('event-card formatting (ADR-0043)', () => {
  it('formats exam and lesson time slots via formatTimeSlot with U+2013 en dash and renders person names as list-title', async () => {
    await renderScreen(<ExamCardBody exam={EXAM_GMI_211} viewerId="admin-1" manager />, { role: 'admin', path: '/calendar' })
    expect(pageText()).toContain('8 Aralık Salı, 09:30\u201311:30')

    await renderScreen(
      <LessonCardBody
        entry={{
          id: 'w-1',
          assistantId: 'u-emre',
          dayOfWeek: 2,
          timeSlot: '10:00-12:00',
          description: 'GMI 105 laboratuvar',
          assistant: { id: 'u-emre', name: 'Emre Aydın' },
        }}
      />,
      { role: 'admin', path: '/calendar' },
    )
    expect(pageText()).toContain('Her Salı, 10:00\u201312:00')
    expect(document.querySelector('a[data-part="entity-link"]')?.closest('.text-list-title')).not.toBeNull()

    await renderScreen(
      <TaskCardBody
        task={{
          id: 't-1',
          date: '2026-12-08T00:00:00.000Z',
          description: 'MÜDEK raporu',
          status: 'approved',
          points: 2,
          source: 'external',
          assistant: { id: 'u-emre', name: 'Emre Aydın' },
          category: { id: 'c-1', name: 'MÜDEK' },
        }}
        manager
      />,
      { role: 'admin', path: '/calendar' },
    )
    expect(document.querySelector('a[data-part="entity-link"]')?.closest('.text-list-title')).not.toBeNull()
  })

  it('keeps Ar.Gör exam card scoped to own status and co-supervisor names only', async () => {
    const shared = { ...EXAM_GMI_211_FOR_CAN, coSupervisors: [{ id: 'u-emre', name: 'Emre Aydın' }] }
    await renderScreen(<ExamCardBody exam={shared} viewerId="user-1" manager={false} />, { role: 'user', path: '/calendar' })
    expect(pageText()).toContain('8 Aralık Salı, 09:30\u201311:30')
    expect(pageText()).toContain('Emre Aydın')
    expect(pageText()).not.toContain('eksik')
    expect(pageText()).not.toContain('Reddedenler')
  })
})
