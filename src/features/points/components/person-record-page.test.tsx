import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { PointRow } from '@/features/points/components/points-screen'
import type { PointPerson } from '@/features/points/types'

const details = { approvedTaskCount: 2, approvedPoints: 6, averagePoints: 3, lastTaskDate: null, categories: [{ name: 'Sınav', points: 4, count: 1 }] }
const me: PointPerson = { id: 'user-1', name: 'Ada', totalPoints: 12, isActive: true, role: 'user', isCurrentUser: true, rank: 1, details }
const other: PointPerson = { id: 'user-2', name: 'Bora', totalPoints: 20, isActive: true, role: 'user', isCurrentUser: false, rank: 2 }

function render(person: PointPerson) {
  return renderToStaticMarkup(<ul><PointRow person={person} rank={1} totalRanked={2} canViewDetails={false} expanded onToggle={() => {}} /></ul>)
}

describe('PointRow for a research assistant (G6)', () => {
  it('lets them open their own breakdown', () => {
    const html = render(me)

    expect(html).toContain('aria-expanded="true"')
    expect(html).toContain('Kategori dağılımı')
    expect(html).toContain('Sınav')
  })

  it('does not let them open someone else\'s row', () => {
    const html = render(other)

    expect(html).not.toContain('aria-expanded')
    expect(html).not.toContain('Kategori dağılımı')
  })
})
