import { describe, expect, it, vi } from 'vitest'
import { RosterGrid } from '@/components/design-system/roster-grid'
import { click, render } from '@/test/render'

describe('RosterGrid', () => {
  it('renders sticky person header, day headers with today/selected/weekend marks, and person rows', async () => {
    const onSelectDay = vi.fn()
    await render(
      <RosterGrid>
        <RosterGrid.Viewport label="Bölüm haftalık çizelgesi">
          <RosterGrid.Header corner="Görevlendirme sırası">
            <RosterGrid.ColumnHeader
              day="2026-12-07"
              weekday="Pzt"
              dayNumber={7}
              isToday
              onSelect={() => onSelectDay('2026-12-07')}
            />
            <RosterGrid.ColumnHeader
              day="2026-12-08"
              weekday="Sal"
              dayNumber={8}
              isSelected
              onSelect={() => onSelectDay('2026-12-08')}
            />
            <RosterGrid.ColumnHeader
              day="2026-12-12"
              weekday="Cmt"
              dayNumber={12}
              isWeekend
              onSelect={() => onSelectDay('2026-12-12')}
            />
          </RosterGrid.Header>
          <RosterGrid.Body>
            <RosterGrid.Row
              person={
                <RosterGrid.PersonCell
                  name="Emre Aydın"
                  pointsLabel="12 puan"
                  lastTaskLabel="3 gün önce"
                />
              }
            >
              <RosterGrid.Cell isToday>
                <RosterGrid.Item kind="exam" status="accepted" label="GMI 211" title="GMI 211 Termodinamik I" />
                <RosterGrid.Item kind="task" status="pending" label="MÜDEK raporu" title="MÜDEK raporu" />
                <RosterGrid.Overflow label="+1" />
              </RosterGrid.Cell>
              <RosterGrid.Cell isSelected>
                <RosterGrid.Item kind="lesson" label="GMI 105 lab" title="GMI 105 laboratuvar" />
                <RosterGrid.Item kind="absence" label="Görevli izin" title="Görevli izin" />
              </RosterGrid.Cell>
              <RosterGrid.Cell isWeekend>
                <RosterGrid.EmptyCellButton label="Emre Aydın için 12 Ara tarihine ekle" />
              </RosterGrid.Cell>
            </RosterGrid.Row>
          </RosterGrid.Body>
        </RosterGrid.Viewport>
      </RosterGrid>,
    )

    const root = document.querySelector('[data-part="roster-grid"]')!
    expect(root).not.toBeNull()
    expect(root.textContent).toContain('Görevlendirme sırası')
    expect(root.textContent).toContain('Emre Aydın')

    // Person meta has two separate items, no middle dot separator.
    const metaItems = [...root.querySelectorAll('[data-slot="person-meta"] > span')]
    expect(metaItems.map((el) => el.textContent)).toEqual(['12 puan', '3 gün önce'])

    // Today, selected, and weekend attributes are distinct.
    const todayHead = root.querySelector('th[data-day="2026-12-07"]')!
    const selectedHead = root.querySelector('th[data-day="2026-12-08"]')!
    const weekendHead = root.querySelector('th[data-day="2026-12-12"]')!
    expect(todayHead.getAttribute('data-today')).toBe('true')
    expect(todayHead.getAttribute('data-selected')).toBeNull()
    expect(selectedHead.getAttribute('data-selected')).toBe('true')
    expect(selectedHead.getAttribute('data-today')).toBeNull()
    expect(weekendHead.getAttribute('data-weekend')).toBe('true')

    // Clicking a day header invokes onSelect.
    await click(selectedHead.querySelector('button')!)
    expect(onSelectDay).toHaveBeenCalledWith('2026-12-08')

    // Kind tokens and status icons are rendered without any one-sided border-l.
    const items = [...root.querySelectorAll('[data-part="roster-item"]')]
    expect(items).toHaveLength(4)
    expect(items[0].className).toContain('bg-kind-exam-bg')
    expect(items[0].className).not.toContain('border-l')
    expect(items[0].querySelector('[data-status-icon="accepted"] svg')).not.toBeNull()
    expect(items[1].className).toContain('bg-kind-task-bg')
    expect(items[1].querySelector('[data-status-icon="pending"] svg')).not.toBeNull()
    expect(items[2].className).toContain('bg-kind-lesson-bg')
    expect(items[3].className).toContain('bg-kind-absence-hatch')

    // Overflow indicator and empty cell accessible label.
    expect(root.querySelector('[data-part="roster-overflow"]')?.textContent).toBe('+1')
    const emptyBtn = root.querySelector<HTMLButtonElement>('button[aria-label="Emre Aydın için 12 Ara tarihine ekle"]')
    expect(emptyBtn).not.toBeNull()
  })

  it('renders the legend with all kind and status labels separately', async () => {
    await render(<RosterGrid.Legend />)
    const items = [...document.querySelectorAll('[data-part="roster-legend"] [data-legend-item]')]
    expect(items.map((el) => el.textContent?.trim())).toEqual([
      'Sınav',
      'Görev',
      'Ders',
      'Yokluk',
      'kabul etti',
      'yanıt bekliyor',
      'reddetti',
    ])
  })

  it('renders a textless loading skeleton with status role', async () => {
    await render(<RosterGrid.Skeleton rows={4} columns={7} />)
    const status = document.querySelector('[role="status"]')!
    expect(status).not.toBeNull()
    expect(status.getAttribute('aria-busy')).toBe('true')
    expect(status.textContent?.trim()).toBe('')
  })

  it('supports composing a side panel slot for day detail (05 readiness)', async () => {
    await render(
      <RosterGrid>
        <RosterGrid.Layout>
          <RosterGrid.Main>
            <div>Izgara</div>
          </RosterGrid.Main>
          <RosterGrid.Panel label="Seçili gün">
            <div>Panel içeriği</div>
          </RosterGrid.Panel>
        </RosterGrid.Layout>
      </RosterGrid>,
    )

    const panel = document.querySelector('aside[aria-label="Seçili gün"]')!
    expect(panel).not.toBeNull()
    expect(panel.textContent).toContain('Panel içeriği')
  })
})
