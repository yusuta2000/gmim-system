import { act } from 'react'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import { Menu } from '@/components/design-system/menu'
import { RosterGrid } from '@/components/design-system/roster-grid'
import { click, flush, render } from '@/test/render'
import { getByRole, queryAllByRole } from '@/test/screen'

function cssRuleDeclarations(selector: string, media?: string): string[] {
  const sheet = new CSSStyleSheet()
  sheet.replaceSync(readFileSync(join(process.cwd(), 'src/app/globals.css'), 'utf8'))
  const matches: string[] = []
  for (const rule of Array.from(sheet.cssRules)) {
    if (media) {
      if (!(rule instanceof CSSMediaRule) || rule.conditionText !== media) continue
      for (const inner of Array.from(rule.cssRules)) {
        if (inner instanceof CSSStyleRule && inner.selectorText.split(/,\s*/).includes(selector)) {
          matches.push(inner.style.cssText)
        }
      }
    } else if (rule instanceof CSSStyleRule && rule.selectorText.split(/,\s*/).includes(selector)) {
      matches.push(rule.style.cssText)
    }
  }
  return matches
}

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
      'yanıt ya da onay bekliyor',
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

  it('supports composing a side panel slot at xl (1280 px) with 320 px width', async () => {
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

    const layout = document.querySelector('[data-part="roster-layout"]')!
    expect(layout.className).toContain('xl:flex-row')
    expect(layout.className).toContain('xl:items-stretch')
    expect(layout.className).not.toContain('xl:items-start')
    expect(layout.className).not.toContain('2xl:flex-row')
    const panel = document.querySelector('aside[aria-label="Seçili gün"]')!
    expect(panel).not.toBeNull()
    expect(panel.className).toContain('xl:w-80')
    expect(panel.className).not.toContain('2xl:w-80')
    expect(panel.className).toContain('xl:border-l')
    expect(panel.className).toContain('border-hairline')
    expect(panel.className).toContain('xl:overflow-y-auto')
    expect(panel.className).toContain('xl:overscroll-contain')
    expect(panel.className).toContain('xl:pb-4')
    expect(panel.className).toContain('xl:pl-4')
    expect(panel.className).toContain('xl:pr-2')
    expect(panel.textContent).toContain('Panel içeriği')
  })

  it('renders RosterGrid.Item as a link when href is provided and preserves focus key and selected state', async () => {
    await render(
      <RosterGrid>
        <RosterGrid.Viewport label="Haftalık çizelge">
          <RosterGrid.Body>
            <RosterGrid.Row person={<RosterGrid.PersonCell name="Emre Aydın" pointsLabel="10 puan" lastTaskLabel="Bugün" />}>
              <RosterGrid.Cell>
                <RosterGrid.Item
                  kind="exam"
                  status="accepted"
                  label="GMI 211"
                  title="GMI 211 Termodinamik I"
                  href="/calendar?date=2026-12-08&acik=exam:exam-211"
                  focusKey="roster:exam:exam-211:u-emre"
                  selected
                />
              </RosterGrid.Cell>
            </RosterGrid.Row>
          </RosterGrid.Body>
        </RosterGrid.Viewport>
      </RosterGrid>,
    )

    const link = document.querySelector<HTMLAnchorElement>('a[data-part="roster-item"]')!
    expect(link).not.toBeNull()
    expect(link.getAttribute('href')).toBe('/calendar?date=2026-12-08&acik=exam:exam-211')
    expect(link.getAttribute('data-record-focus')).toBe('roster:exam:exam-211:u-emre')
    expect(link.getAttribute('data-kind')).toBe('exam')
    expect(link.getAttribute('data-status')).toBe('accepted')
    expect(link.className).toContain('bg-surface-selected')
    expect(link.className).toContain('ring-2')
  })

  it('stacks narrow 1280–1439 weekend column headers without clipping or truncation', async () => {
    const { container, unmount } = await render(
      <RosterGrid>
        <RosterGrid.Viewport label="Haftalık çizelge">
          <RosterGrid.Header corner="Görevlendirme sırası">
            <RosterGrid.ColumnHeader
              day="2026-12-12"
              weekday="Cmt"
              dayNumber={12}
              isWeekend
              onSelect={() => {}}
            />
            <RosterGrid.ColumnHeader
              day="2026-12-13"
              weekday="Paz"
              dayNumber={13}
              isWeekend
              compact
              onSelect={() => {}}
            />
          </RosterGrid.Header>
          <RosterGrid.Body>
            <RosterGrid.Row person={<RosterGrid.PersonCell name="Emre Aydın" pointsLabel="10 puan" lastTaskLabel="Bugün" />}>
              <RosterGrid.Cell isWeekend />
              <RosterGrid.Cell isWeekend />
            </RosterGrid.Row>
          </RosterGrid.Body>
        </RosterGrid.Viewport>
      </RosterGrid>,
    )

    try {
      const satHead = container.querySelector('th[data-day="2026-12-12"]')!
      const control = satHead.querySelector('[data-slot="column-header-control"]')!
      const label = satHead.querySelector('[data-slot="column-header-label"]')!
      const weekday = satHead.querySelector('[data-slot="column-weekday"]')!
      const dayNumber = satHead.querySelector('[data-slot="column-day-number"]')!
      expect(control).not.toBeNull()
      expect(label).not.toBeNull()
      expect(weekday.textContent).toBe('Cmt')
      expect(dayNumber.textContent).toBe('12')
      expect(weekday.className).not.toContain('truncate')
      expect(dayNumber.className).not.toContain('truncate')

      // Compact headers also stack vertically so narrow columns never clip.
      const sunLabel = container.querySelector('th[data-day="2026-12-13"] [data-slot="column-header-label"]')!
      expect(sunLabel.className).toContain('flex-col')
      expect(sunLabel.className).toContain('items-center')

      // 1280–1439 px media query narrows weekend columns cleanly and stacks the header vertically.
      const narrowMedia = '(min-width: 1280px) and (max-width: 1439.98px)'
      const weekendWidth = cssRuleDeclarations('[data-part="roster-grid"] [data-weekend="true"]:not([data-compact="true"])', narrowMedia)
      expect(weekendWidth.join(' ')).toMatch(/min-width:\s*3rem/)
      const headerControl = cssRuleDeclarations('[data-part="roster-grid"] th[data-weekend="true"] [data-slot="column-header-control"]', narrowMedia)
      expect(headerControl.join(' ')).toMatch(/justify-content:\s*center/)
      expect(headerControl.join(' ')).toMatch(/padding-inline:\s*0\.25rem/)
      const headerLabel = cssRuleDeclarations('[data-part="roster-grid"] th[data-weekend="true"] [data-slot="column-header-label"]', narrowMedia)
      expect(headerLabel.join(' ')).toMatch(/flex-direction:\s*column/)
      expect(headerLabel.join(' ')).toMatch(/align-items:\s*center/)
    } finally {
      await unmount()
    }
  })

  it('fits week range (7 days) at 1280 and 1440 px while keeping month range horizontally scrollable', async () => {
    const { container, unmount } = await render(
      <>
        <RosterGrid>
          <RosterGrid.Viewport range="week" label="Haftalık çizelge">
            <RosterGrid.Header corner="Görevlendirme sırası">
              <RosterGrid.ColumnHeader day="2026-12-07" weekday="Pzt" dayNumber={7} />
              <RosterGrid.ColumnHeader day="2026-12-12" weekday="Cmt" dayNumber={12} isWeekend />
            </RosterGrid.Header>
            <RosterGrid.Body>
              <RosterGrid.Row person={<RosterGrid.PersonCell name="Emre Aydın" pointsLabel="10 puan" lastTaskLabel="Bugün" />}>
                <RosterGrid.Cell />
                <RosterGrid.Cell isWeekend />
              </RosterGrid.Row>
            </RosterGrid.Body>
          </RosterGrid.Viewport>
        </RosterGrid>
        <RosterGrid>
          <RosterGrid.Viewport range="month" label="Aylık çizelge">
            <RosterGrid.Header corner="Görevlendirme sırası">
              <RosterGrid.ColumnHeader day="2026-12-07" weekday="Pzt" dayNumber={7} compact />
            </RosterGrid.Header>
            <RosterGrid.Body>
              <RosterGrid.Row person={<RosterGrid.PersonCell name="Emre Aydın" pointsLabel="10 puan" lastTaskLabel="Bugün" />}>
                <RosterGrid.Cell />
              </RosterGrid.Row>
            </RosterGrid.Body>
          </RosterGrid.Viewport>
        </RosterGrid>
      </>,
    )

    try {
      const weekViewport = container.querySelector('[data-part="roster-viewport"][data-range="week"]')!
      const monthViewport = container.querySelector('[data-part="roster-viewport"][data-range="month"]')!
      expect(weekViewport.querySelector('table')?.className).toContain('lg:table-fixed')
      expect(monthViewport.querySelector('table')?.className).not.toContain('lg:table-fixed')

      const desktopMedia = '(min-width: 1024px)'
      const weekPerson = cssRuleDeclarations('[data-part="roster-viewport"][data-range="week"] th[data-slot="roster-corner"]', desktopMedia)
      expect(weekPerson.join(' ')).toMatch(/width:\s*10rem/)
      const weekDayMin = cssRuleDeclarations('[data-part="roster-viewport"][data-range="week"] th[data-day]:not([data-compact="true"])', desktopMedia)
      expect(weekDayMin.join(' ')).toMatch(/min-width:\s*0(?:px)?/)

      const wideWeekendMedia = '(min-width: 1024px) and (max-width: 1279.98px), (min-width: 1440px)'
      const wideWeekend = cssRuleDeclarations('[data-part="roster-viewport"][data-range="week"] [data-weekend="true"]:not([data-compact="true"])', wideWeekendMedia)
      expect(wideWeekend.join(' ')).toMatch(/width:\s*4\.75rem/)

      const narrowMedia = '(min-width: 1280px) and (max-width: 1439.98px)'
      const narrowPerson = cssRuleDeclarations('[data-part="roster-viewport"][data-range="week"] th[data-slot="roster-corner"]', narrowMedia)
      expect(narrowPerson.join(' ')).toMatch(/width:\s*10rem/)
      expect(narrowPerson.join(' ')).toMatch(/min-width:\s*10rem/)
      const narrowRowPerson = cssRuleDeclarations('[data-part="roster-viewport"][data-range="week"] th[data-slot="roster-person"]', narrowMedia)
      expect(narrowRowPerson.join(' ')).toMatch(/width:\s*10rem/)
      expect(narrowRowPerson.join(' ')).toMatch(/min-width:\s*10rem/)
    } finally {
      await unmount()
    }
  })

  it('frames the today column with non-doubling 1 px accent edges, keeps selected column uncolored, and marks selected day with a header badge (ADR-0043 madde 1)', async () => {
    const { container, unmount } = await render(
      <RosterGrid>
        <RosterGrid.Viewport label="Haftalık çizelge">
          <RosterGrid.Header corner="Görevlendirme sırası">
            <RosterGrid.ColumnHeader day="2026-12-07" weekday="Pzt" dayNumber={7} ariaLabel="7 Aralık Pazartesi" onSelect={() => {}} />
            <RosterGrid.ColumnHeader day="2026-12-08" weekday="Sal" dayNumber={8} isToday ariaLabel="8 Aralık Salı" onSelect={() => {}} />
            <RosterGrid.ColumnHeader day="2026-12-09" weekday="Çar" dayNumber={9} isSelected ariaLabel="9 Aralık Çarşamba" onSelect={() => {}} />
            <RosterGrid.ColumnHeader day="2026-12-12" weekday="Cmt" dayNumber={12} isWeekend isSelected ariaLabel="12 Aralık Cumartesi" onSelect={() => {}} />
            <RosterGrid.ColumnHeader day="2026-12-13" weekday="Paz" dayNumber={13} isWeekend ariaLabel="13 Aralık Pazar" onSelect={() => {}} />
            <RosterGrid.ColumnHeader day="2026-12-10" weekday="Per" dayNumber={10} isToday isSelected ariaLabel="10 Aralık Perşembe" onSelect={() => {}} />
            <RosterGrid.ColumnHeader label={<span>09:00</span>} />
          </RosterGrid.Header>
          <RosterGrid.Body>
            <RosterGrid.Row person={<RosterGrid.PersonCell name="Emre Aydın" pointsLabel="10 puan" lastTaskLabel="Bugün" />}>
              <RosterGrid.Cell />
              <RosterGrid.Cell isToday />
              <RosterGrid.Cell isSelected />
              <RosterGrid.Cell isWeekend isSelected />
              <RosterGrid.Cell isWeekend />
              <RosterGrid.Cell isToday isSelected />
              <RosterGrid.Cell />
            </RosterGrid.Row>
            <RosterGrid.Row person={<RosterGrid.PersonCell name="Ayşe Yıldırım" pointsLabel="12 puan" lastTaskLabel="Bugün" />}>
              <RosterGrid.Cell />
              <RosterGrid.Cell isToday />
              <RosterGrid.Cell isSelected />
              <RosterGrid.Cell isWeekend isSelected />
              <RosterGrid.Cell isWeekend />
              <RosterGrid.Cell isToday isSelected />
              <RosterGrid.Cell />
            </RosterGrid.Row>
          </RosterGrid.Body>
        </RosterGrid.Viewport>
      </RosterGrid>,
    )

    try {
      const normalHead = container.querySelector('th[data-day="2026-12-07"]')!
      const todayHead = container.querySelector('th[data-day="2026-12-08"]')!
      const selectedHead = container.querySelector('th[data-day="2026-12-09"]')!
      const selectedWeekendHead = container.querySelector('th[data-day="2026-12-12"]')!
      const weekendHead = container.querySelector('th[data-day="2026-12-13"]')!
      const selectedTodayHead = container.querySelector('th[data-day="2026-12-10"]')!
      const hourHead = container.querySelector('thead th:last-child')!

      const todayCells = [...container.querySelectorAll('td[data-today="true"]')]
      const selectedWeekdayCells = [...container.querySelectorAll('td[data-selected="true"]:not([data-weekend="true"])')]
      const selectedWeekendCells = [...container.querySelectorAll('td[data-selected="true"][data-weekend="true"]')]

      // Today header number (unselected) uses accent-ink semibold; no 4-sided per-cell inset box-shadow utility.
      const todayNumber = todayHead.querySelector('[data-slot="column-day-number"]')!
      expect(todayNumber.className).toContain('font-semibold')
      expect(todayNumber.className).toContain('text-dept-ink')
      expect(todayNumber.getAttribute('data-selected-badge')).toBeNull()
      expect(todayHead.className).not.toContain('shadow-[inset_0_0_0_1px_var(--dept)]')
      for (const cell of todayCells) {
        expect(cell.className).not.toContain('shadow-[inset_0_0_0_1px_var(--dept)]')
      }

      // Selected column takes no surface-selected background: weekday stays on bg-canvas, weekend stays on bg-calendar-weekend.
      expect(normalHead.className).toContain('bg-canvas')
      expect(todayHead.className).toContain('bg-canvas')
      expect(selectedHead.className).toContain('bg-canvas')
      expect(selectedHead.className).not.toContain('bg-surface-selected')
      expect(selectedWeekendHead.className).toContain('bg-calendar-weekend')
      expect(selectedWeekendHead.className).not.toContain('bg-surface-selected')
      expect(weekendHead.className).toContain('bg-calendar-weekend')
      for (const cell of selectedWeekdayCells) {
        expect(cell.className).toContain('bg-canvas')
        expect(cell.className).not.toContain('bg-surface-selected')
      }
      for (const cell of selectedWeekendCells) {
        expect(cell.className).toContain('bg-calendar-weekend')
        expect(cell.className).not.toContain('bg-surface-selected')
      }

      // Selected day number carries the shared badge without conflicting text-list-title cascade; selected + today combines badge with today column frame.
      const selectedNumber = selectedHead.querySelector('[data-slot="column-day-number"]')!
      expect(selectedNumber.getAttribute('data-selected-badge')).toBe('true')
      expect(selectedNumber.className).toContain('selected-day-badge')
      expect(selectedNumber.className).not.toContain('text-list-title')
      expect(selectedHead.querySelector('button')?.getAttribute('aria-pressed')).toBe('true')
      expect(selectedHead.querySelector('button')?.getAttribute('aria-label')).toBe('9 Aralık Çarşamba')
      expect(normalHead.querySelector('button')?.getAttribute('aria-pressed')).toBe('false')
      expect(normalHead.querySelector('[data-slot="column-day-number"]')?.getAttribute('data-selected-badge')).toBeNull()

      const selectedTodayNumber = selectedTodayHead.querySelector('[data-slot="column-day-number"]')!
      expect(selectedTodayHead.getAttribute('data-today')).toBe('true')
      expect(selectedTodayHead.getAttribute('data-selected')).toBe('true')
      expect(selectedTodayNumber.getAttribute('data-selected-badge')).toBe('true')
      expect(selectedTodayNumber.className).toContain('selected-day-badge')
      expect(selectedTodayNumber.className).not.toContain('text-dept-ink')

      // Hour header in day view has no day button, no aria-pressed, and no selected badge.
      expect(hourHead.querySelector('button')).toBeNull()
      expect(hourHead.querySelector('[aria-pressed]')).toBeNull()
      expect(hourHead.querySelector('[data-selected-badge]')).toBeNull()

      // Shared badge CSS utility in globals.css uses ink background, on-accent text, full radius, and 600 weight.
      const globalsCss = readFileSync(join(process.cwd(), 'src/app/globals.css'), 'utf8')
      const badgeMatch = globalsCss.match(/@utility\s+selected-day-badge\s*\{([\s\S]*?)\}/)
      expect(badgeMatch).not.toBeNull()
      const badgeBody = badgeMatch![1]
      expect(badgeBody).toMatch(/background-color:\s*var\(--ink\)/)
      expect(badgeBody).toMatch(/color:\s*var\(--on-accent\)/)
      expect(badgeBody).toMatch(/border-radius:\s*9999px/)
      expect(badgeBody).toMatch(/font-weight:\s*600/)

      // Continuous 1 px accent frame in globals.css: top+left+right on th, left+right on td, bottom only on last row.
      const thToday = cssRuleDeclarations('[data-part="roster-grid"] th[data-today="true"]').join(' ')
      expect(thToday).toMatch(/inset 1px 0(?:px)? 0(?:px)? 0(?:px)? var\(--dept\)/)
      expect(thToday).toMatch(/inset -1px 0(?:px)? 0(?:px)? 0(?:px)? var\(--dept\)/)
      expect(thToday).toMatch(/inset 0(?:px)? 1px 0(?:px)? 0(?:px)? var\(--dept\)/)
      expect(thToday).not.toMatch(/inset 0(?:px)? -1px 0(?:px)? 0(?:px)? var\(--dept\)/)

      const tdToday = cssRuleDeclarations('[data-part="roster-grid"] td[data-today="true"]').join(' ')
      expect(tdToday).toMatch(/inset 1px 0(?:px)? 0(?:px)? 0(?:px)? var\(--dept\)/)
      expect(tdToday).toMatch(/inset -1px 0(?:px)? 0(?:px)? 0(?:px)? var\(--dept\)/)
      expect(tdToday).not.toMatch(/inset 0(?:px)? 1px 0(?:px)? 0(?:px)? var\(--dept\)/)
      expect(tdToday).not.toMatch(/inset 0(?:px)? -1px 0(?:px)? 0(?:px)? var\(--dept\)/)

      const lastTdToday = cssRuleDeclarations('[data-part="roster-grid"] tbody tr:last-child td[data-today="true"]').join(' ')
      expect(lastTdToday).toMatch(/inset 0(?:px)? -1px 0(?:px)? 0(?:px)? var\(--dept\)/)
    } finally {
      await unmount()
    }
  })

  it('shows + instantly on hover/focus and fades out with --dur-micro, while forwarding trigger props on EmptyCellButton', async () => {
    const onKeyDown = vi.fn()
    const { container, unmount } = await render(
      <RosterGrid>
        <RosterGrid.Viewport label="Haftalık çizelge">
          <RosterGrid.Body>
            <RosterGrid.Row person={<RosterGrid.PersonCell name="Emre Aydın" pointsLabel="10 puan" lastTaskLabel="Bugün" />}>
              <RosterGrid.Cell isEmpty>
                <RosterGrid.EmptyCellButton
                  label="Emre Aydın için 8 Ara tarihine ekle"
                  aria-haspopup="menu"
                  data-state="closed"
                  onKeyDown={onKeyDown}
                />
              </RosterGrid.Cell>
            </RosterGrid.Row>
          </RosterGrid.Body>
        </RosterGrid.Viewport>
      </RosterGrid>,
    )

    try {
      const btn = container.querySelector<HTMLButtonElement>('button[aria-label="Emre Aydın için 8 Ara tarihine ekle"]')!
      expect(btn.getAttribute('aria-haspopup')).toBe('menu')
      expect(btn.getAttribute('data-state')).toBe('closed')
      btn.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
      expect(onKeyDown).toHaveBeenCalledTimes(1)

      const plus = btn.querySelector('svg')!
      expect(plus).not.toBeNull()
      const cls = plus.getAttribute('class') ?? ''
      expect(cls).toContain('opacity-0')
      expect(cls).toContain('transition-opacity')
      expect(cls).toContain('duration-(--dur-micro)')
      // E5 spec: no + on touch, a tap opens the menu directly.
      expect(cls).toContain('pointer-coarse:hidden')
      expect(cls).toContain('group-hover/empty:opacity-100')
      expect(cls).toContain('group-hover/empty:duration-0')
      expect(cls).toContain('group-focus-visible/empty:opacity-100')
      expect(cls).toContain('group-focus-visible/empty:duration-0')
    } finally {
      await unmount()
    }
  })

  it('covers the full empty cell with a square inset-0 button while the inner spacer preserves row height (ADR-0043 madde 5)', async () => {
    const { container, unmount } = await render(
      <RosterGrid>
        <RosterGrid.Viewport range="week" label="Haftalık çizelge">
          <RosterGrid.Body>
            <RosterGrid.Row person={<RosterGrid.PersonCell name="Emre Aydın" pointsLabel="400 puan" lastTaskLabel="365 gün önce" />}>
              <RosterGrid.Cell isEmpty>
                <RosterGrid.EmptyCellButton label="Emre Aydın için 8 Ara tarihine ekle" />
              </RosterGrid.Cell>
            </RosterGrid.Row>
          </RosterGrid.Body>
        </RosterGrid.Viewport>
      </RosterGrid>,
    )

    try {
      const td = container.querySelector<HTMLTableCellElement>('td[data-part="roster-cell"][data-empty="true"]')!
      const innerDiv = td.querySelector<HTMLDivElement>(':scope > div')!
      const btn = td.querySelector<HTMLButtonElement>('button[aria-label="Emre Aydın için 8 Ara tarihine ekle"]')!

      // Containing block is the td (relative), not the padded inner div, so absolute inset-0 spans the full cell.
      expect(td.className.split(/\s+/)).toContain('relative')
      expect(innerDiv.className.split(/\s+/)).not.toContain('relative')
      expect(innerDiv.className.split(/\s+/)).toContain('min-h-11')

      const btnClasses = btn.className.split(/\s+/)
      expect(btnClasses).toContain('absolute')
      expect(btnClasses).toContain('inset-0')
      expect(btnClasses).not.toContain('h-full')
      expect(btnClasses).not.toContain('w-full')
      expect(btnClasses).not.toContain('min-h-11')
      expect(btnClasses).not.toContain('rounded-control')
      // Focus ring stays inside the cell bounds.
      expect(btnClasses).toContain('focus-visible:outline-2')
      expect(btnClasses).toContain('focus-visible:-outline-offset-2')
      expect(btnClasses).toContain('focus-visible:outline-ring')

      // PersonCell meta stays on a single line: points never shrink/wrap, lastTask truncates.
      const meta = container.querySelector<HTMLElement>('[data-slot="person-meta"]')!
      const metaClasses = meta.className.split(/\s+/)
      expect(metaClasses).toContain('flex-nowrap')
      expect(metaClasses).not.toContain('flex-wrap')
      const [pointsSpan, lastTaskSpan] = [...meta.querySelectorAll<HTMLSpanElement>(':scope > span')]
      expect(pointsSpan.className.split(/\s+/)).toContain('shrink-0')
      expect(pointsSpan.className.split(/\s+/)).toContain('whitespace-nowrap')
      expect(lastTaskSpan.className.split(/\s+/)).toContain('min-w-0')
      expect(lastTaskSpan.className.split(/\s+/)).toContain('truncate')
    } finally {
      await unmount()
    }
  })

  it('anchors Menu onto EmptyCellButton via asChild, opens with Enter and Space, and returns focus on Escape (ADR-0043 madde 5)', async () => {
    const onSelect = vi.fn()
    const { container, unmount } = await render(
      <RosterGrid>
        <RosterGrid.Viewport range="week" label="Haftalık çizelge">
          <RosterGrid.Body>
            <RosterGrid.Row person={<RosterGrid.PersonCell name="Emre Aydın" pointsLabel="400 puan" lastTaskLabel="3 gün önce" />}>
              <RosterGrid.Cell isEmpty>
                <Menu
                  title="Emre Aydın, 8 Aralık"
                  align="start"
                  trigger={<RosterGrid.EmptyCellButton label="Emre Aydın için 8 Ara tarihine ekle" />}
                  items={[
                    { key: 'task', label: 'Görev oluştur', onSelect },
                    { key: 'exam', label: 'Sınav ekle', onSelect: () => undefined },
                  ]}
                />
              </RosterGrid.Cell>
            </RosterGrid.Row>
          </RosterGrid.Body>
        </RosterGrid.Viewport>
      </RosterGrid>,
    )

    const press = async (target: Element, key: string) => {
      await act(async () => {
        target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }))
      })
      await flush()
    }

    try {
      const btn = container.querySelector<HTMLButtonElement>('button[aria-label="Emre Aydın için 8 Ara tarihine ekle"]')!
      expect(btn.getAttribute('aria-haspopup')).toBe('menu')

      // Open with Enter, verify menu opens, press Escape, verify focus returns to the empty cell button.
      btn.focus()
      await press(btn, 'Enter')
      const menuAfterEnter = getByRole('menu')
      expect(menuAfterEnter).toBeDefined()
      expect(btn.getAttribute('data-state')).toBe('open')

      await press(document.activeElement!, 'Escape')
      expect(queryAllByRole('menu')).toHaveLength(0)
      expect(document.activeElement).toBe(btn)

      // Open with Space, verify menu opens, press Escape, verify focus returns to the empty cell button.
      await press(btn, ' ')
      const menuAfterSpace = getByRole('menu')
      expect(menuAfterSpace).toBeDefined()
      expect(btn.getAttribute('data-state')).toBe('open')

      await press(document.activeElement!, 'Escape')
      expect(queryAllByRole('menu')).toHaveLength(0)
      expect(document.activeElement).toBe(btn)
    } finally {
      await unmount()
    }
  })

  it('renders month chips with letter, status icon, accessible full name + status, and >= 32 px month column CSS', async () => {
    const { container, unmount } = await render(
      <RosterGrid>
        <RosterGrid.Viewport range="month" label="Aylık çizelge">
          <RosterGrid.Header corner="Görevlendirme sırası">
            <RosterGrid.ColumnHeader day="2026-12-08" weekday="Sal" dayNumber={8} compact onSelect={() => {}} />
          </RosterGrid.Header>
          <RosterGrid.Body>
            <RosterGrid.Row person={<RosterGrid.PersonCell name="Emre Aydın" pointsLabel="10 puan" lastTaskLabel="Bugün" />}>
              <RosterGrid.Cell>
                <RosterGrid.Item
                  kind="exam"
                  status="accepted"
                  letter="S"
                  label="GMI 211"
                  title="GMI 211 Termodinamik I"
                  href="/calendar?date=2026-12-08&view=month&acik=exam:exam-211"
                />
                <RosterGrid.Item
                  kind="task"
                  status="pending"
                  letter="G"
                  label="MÜDEK raporu"
                  title="MÜDEK raporu"
                  href="/calendar?date=2026-12-08&view=month&acik=task:t-1"
                />
                <RosterGrid.Item
                  kind="lesson"
                  letter="D"
                  label="GMI 105 laboratuvar"
                  title="GMI 105 laboratuvar"
                  onClick={() => {}}
                />
                <RosterGrid.Item
                  kind="absence"
                  status="rejected"
                  letter="Y"
                  label="Görevli izin"
                  title="Görevli izin"
                />
              </RosterGrid.Cell>
            </RosterGrid.Row>
          </RosterGrid.Body>
        </RosterGrid.Viewport>
      </RosterGrid>,
    )

    try {
      const items = [...container.querySelectorAll('[data-part="roster-item"]')]
      expect(items).toHaveLength(4)

      expect(items[0].textContent).toBe('S')
      expect(items[0].getAttribute('aria-label')).toBe('GMI 211 Termodinamik I, kabul etti')
      expect(items[0].querySelector('[data-status-icon="accepted"] svg')).not.toBeNull()

      expect(items[1].textContent).toBe('G')
      expect(items[1].getAttribute('aria-label')).toBe('MÜDEK raporu, yanıt bekliyor')
      expect(items[1].querySelector('[data-status-icon="pending"] svg')).not.toBeNull()

      expect(items[2].textContent).toBe('D')
      expect(items[2].getAttribute('aria-label')).toBe('GMI 105 laboratuvar')
      expect(items[2].querySelector('[data-status-icon]')).toBeNull()

      expect(items[3].textContent).toBe('Y')
      expect(items[3].getAttribute('aria-label')).toBe('Görevli izin, reddetti')
      expect(items[3].querySelector('[data-status-icon="rejected"] svg')).not.toBeNull()

      const monthDayRule = cssRuleDeclarations('[data-part="roster-viewport"][data-range="month"] th[data-day]').join(' ')
      expect(monthDayRule).toMatch(/min-width:\s*2\.5rem/)
      const monthCellRule = cssRuleDeclarations('[data-part="roster-viewport"][data-range="month"] td[data-part="roster-cell"]').join(' ')
      expect(monthCellRule).toMatch(/min-width:\s*2\.5rem/)
      expect(monthCellRule).toMatch(/padding:\s*0\.25rem/)
    } finally {
      await unmount()
    }
  })

  it('keeps high-contrast inverse day number colour on selected today in DayStrip', async () => {
    const { container, unmount } = await render(
      <RosterGrid.DayStrip
        label="7 ile 13 Aralık 2026"
        onSelect={() => {}}
        days={[
          { day: '2026-12-07', weekday: 'Pzt', dayNumber: 7, ariaLabel: '7 Aralık Pazartesi' },
          { day: '2026-12-08', weekday: 'Sal', dayNumber: 8, isToday: true, isSelected: true, hasWork: true, ariaLabel: '8 Aralık Salı' },
          { day: '2026-12-09', weekday: 'Çar', dayNumber: 9, ariaLabel: '9 Aralık Çarşamba' },
        ]}
      />,
    )

    try {
      const selectedTodayBtn = container.querySelector<HTMLButtonElement>('button[data-day="2026-12-08"]')!
      const selectedTodayNum = selectedTodayBtn.querySelector('[data-numeric="true"]')!
      expect(selectedTodayBtn.className).toContain('bg-ink')
      expect(selectedTodayNum.className).toContain('text-on-accent')
      expect(selectedTodayNum.className).toContain('font-semibold')
      expect(selectedTodayNum.className).not.toContain('text-dept-ink')

      const normalNum = container.querySelector('button[data-day="2026-12-07"] [data-numeric="true"]')!
      expect(normalNum.className).toContain('text-ink')
      expect(normalNum.className).not.toContain('text-dept-ink')
      expect(normalNum.className).not.toContain('text-on-accent')
    } finally {
      await unmount()
    }

    const second = await render(
      <RosterGrid.DayStrip
        label="7 ile 13 Aralık 2026"
        onSelect={() => {}}
        days={[
          { day: '2026-12-08', weekday: 'Sal', dayNumber: 8, isToday: true, isSelected: false, ariaLabel: '8 Aralık Salı' },
          { day: '2026-12-09', weekday: 'Çar', dayNumber: 9, isToday: false, isSelected: true, ariaLabel: '9 Aralık Çarşamba' },
        ]}
      />,
    )

    try {
      const unselectedTodayBtn = second.container.querySelector<HTMLButtonElement>('button[data-day="2026-12-08"]')!
      const unselectedTodayNum = unselectedTodayBtn.querySelector('[data-numeric="true"]')!
      expect(unselectedTodayBtn.className).toContain('ring-dept')
      expect(unselectedTodayNum.className).toContain('text-dept-ink')
      expect(unselectedTodayNum.className).toContain('font-semibold')
      expect(unselectedTodayNum.className).not.toContain('text-on-accent')

      const selectedOtherNum = second.container.querySelector('button[data-day="2026-12-09"] [data-numeric="true"]')!
      expect(selectedOtherNum.className).toContain('text-on-accent')
      expect(selectedOtherNum.className).not.toContain('text-dept-ink')
    } finally {
      await second.unmount()
    }
  })

  it('preserves 7 touch targets (>= 44 px) and arrow/Home/End navigation in DayStrip (regression)', async () => {
    const days = [
      { day: '2026-12-07', weekday: 'Pzt', dayNumber: 7, ariaLabel: '7 Aralık Pazartesi' },
      { day: '2026-12-08', weekday: 'Sal', dayNumber: 8, isToday: true, isSelected: true, ariaLabel: '8 Aralık Salı' },
      { day: '2026-12-09', weekday: 'Çar', dayNumber: 9, ariaLabel: '9 Aralık Çarşamba' },
      { day: '2026-12-10', weekday: 'Per', dayNumber: 10, ariaLabel: '10 Aralık Perşembe' },
      { day: '2026-12-11', weekday: 'Cum', dayNumber: 11, ariaLabel: '11 Aralık Cuma' },
      { day: '2026-12-12', weekday: 'Cmt', dayNumber: 12, ariaLabel: '12 Aralık Cumartesi' },
      { day: '2026-12-13', weekday: 'Paz', dayNumber: 13, ariaLabel: '13 Aralık Pazar' },
    ]
    const { container, unmount } = await render(<RosterGrid.DayStrip label="7–13 Aralık 2026" days={days} onSelect={() => {}} />)

    try {
      const buttons = [...container.querySelectorAll<HTMLButtonElement>('[data-part="day-strip"] button[data-day]')]
      expect(buttons).toHaveLength(7)
      for (const btn of buttons) {
        expect(btn.className.split(/\s+/)).toEqual(expect.arrayContaining(['min-h-11', 'min-w-11']))
      }

      const pressKey = async (key: string) => {
        await act(async () => {
          document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }))
        })
      }

      buttons[1].focus()
      await pressKey('ArrowRight')
      expect(document.activeElement).toBe(buttons[2])
      await pressKey('ArrowLeft')
      expect(document.activeElement).toBe(buttons[1])
      await pressKey('End')
      expect(document.activeElement).toBe(buttons[6])
      await pressKey('Home')
      expect(document.activeElement).toBe(buttons[0])
    } finally {
      await unmount()
    }
  })

  it('renders an open grid without outer top/left borders and zero left padding on sticky corner and person cells (ADR-0043 madde 3)', async () => {
    const { container, unmount } = await render(
      <RosterGrid>
        <RosterGrid.Viewport range="week" label="Haftalık çizelge">
          <RosterGrid.Header corner="Görevlendirme sırası">
            <RosterGrid.ColumnHeader day="2026-12-08" weekday="Sal" dayNumber={8} isToday />
          </RosterGrid.Header>
          <RosterGrid.Body>
            <RosterGrid.Row person={<RosterGrid.PersonCell name="Emre Aydın" pointsLabel="10 puan" lastTaskLabel="Bugün" />}>
              <RosterGrid.Cell isToday />
            </RosterGrid.Row>
          </RosterGrid.Body>
        </RosterGrid.Viewport>
      </RosterGrid>,
    )

    try {
      const viewport = container.querySelector('[data-part="roster-viewport"]')!
      const vpClasses = viewport.className.split(/\s+/)
      expect(vpClasses).not.toContain('border-t')
      expect(vpClasses).not.toContain('border-l')

      const corner = container.querySelector('th[data-slot="roster-corner"]')!
      const cornerClasses = corner.className.split(/\s+/)
      expect(cornerClasses).toEqual(expect.arrayContaining(['sticky', 'top-0', 'left-0', 'bg-canvas', 'border-r', 'border-b', 'pl-0']))
      expect(cornerClasses).not.toContain('px-3')

      const person = container.querySelector('th[data-slot="roster-person"]')!
      const personClasses = person.className.split(/\s+/)
      expect(personClasses).toEqual(expect.arrayContaining(['sticky', 'left-0', 'bg-canvas', 'border-r', 'border-b', 'pl-0', 'z-10']))
      expect(personClasses).not.toContain('px-3')

      // Cell inner content with overlay stays below the sticky person column (z-10) during horizontal scroll.
      const cellWithOverlay = await render(
        <RosterGrid>
          <RosterGrid.Viewport range="month" label="Aylık çizelge">
            <RosterGrid.Body>
              <RosterGrid.Row person={<RosterGrid.PersonCell name="Ayşe Yıldırım" pointsLabel="12 puan" lastTaskLabel="Bugün" />}>
                <RosterGrid.Cell overlay={<button type="button" aria-label="Ekle" className="absolute inset-0 z-0" />}>
                  <RosterGrid.Item kind="exam" letter="S" label="GMI 211" />
                </RosterGrid.Cell>
              </RosterGrid.Row>
            </RosterGrid.Body>
          </RosterGrid.Viewport>
        </RosterGrid>,
      )
      try {
        const inner = cellWithOverlay.container.querySelector('td[data-part="roster-cell"] > div')!
        expect(inner.className.split(/\s+/)).toContain('z-1')
        expect(inner.className.split(/\s+/)).not.toContain('z-10')
      } finally {
        await cellWithOverlay.unmount()
      }

      // 1280–1439 narrow media rule also keeps start padding at 0.
      const narrowMedia = '(min-width: 1280px) and (max-width: 1439.98px)'
      const narrowCorner = cssRuleDeclarations('[data-part="roster-viewport"][data-range="week"] th[data-slot="roster-corner"]', narrowMedia).join(' ')
      const narrowPerson = cssRuleDeclarations('[data-part="roster-viewport"][data-range="week"] th[data-slot="roster-person"]', narrowMedia).join(' ')
      expect(narrowCorner).toMatch(/padding-inline:\s*0(?:px)?\s+0\.625rem|padding-inline-start:\s*0(?:px)?/)
      expect(narrowPerson).toMatch(/padding-inline:\s*0(?:px)?\s+0\.625rem|padding-inline-start:\s*0(?:px)?/)
    } finally {
      await unmount()
    }
  })

  it('renders kind legend items with KIND_TONE work-box styling and shows letters in month range (ADR-0043 madde 6)', async () => {
    const week = await render(<RosterGrid.Legend range="week" />)
    try {
      const items = [...week.container.querySelectorAll('[data-part="roster-legend"] [data-legend-item]')]
      expect(items.map((el) => el.textContent?.trim())).toEqual([
        'Sınav',
        'Görev',
        'Ders',
        'Yokluk',
        'kabul etti',
        'yanıt ya da onay bekliyor',
        'reddetti',
      ])
      // Kind items are styled directly as work boxes from KIND_TONE (no separate 12px swatch span).
      expect(items[0].className).toContain('bg-kind-exam-bg')
      expect(items[0].className).toContain('text-kind-exam-ink')
      expect(items[0].className).toContain('rounded-control')
      expect(items[0].querySelector('span[aria-hidden="true"]')).toBeNull()
      expect(items[1].className).toContain('bg-kind-task-bg')
      expect(items[1].className).toContain('text-kind-task-ink')
      expect(items[2].className).toContain('bg-kind-lesson-bg')
      expect(items[2].className).toContain('text-kind-lesson-ink')
      expect(items[3].className).toContain('bg-kind-absence-hatch')
      expect(items[3].className).toContain('text-kind-absence-ink')
      // Status items keep their icons.
      expect(items[4].querySelector('[data-status-icon="accepted"] svg')).not.toBeNull()
      expect(items[5].querySelector('[data-status-icon="pending"] svg')).not.toBeNull()
      expect(items[6].querySelector('[data-status-icon="rejected"] svg')).not.toBeNull()
    } finally {
      await week.unmount()
    }

    const month = await render(<RosterGrid.Legend range="month" />)
    try {
      const items = [...month.container.querySelectorAll('[data-part="roster-legend"] [data-legend-item]')]
      expect(items.map((el) => el.textContent?.trim())).toEqual([
        'S Sınav',
        'G Görev',
        'D Ders',
        'Y Yokluk',
        'kabul etti',
        'yanıt ya da onay bekliyor',
        'reddetti',
      ])
      expect(items[0].className).toContain('bg-kind-exam-bg')
      expect(items[0].className).toContain('text-kind-exam-ink')
    } finally {
      await month.unmount()
    }
  })

  it('renders multi-hour continuation pieces without visible text, preserving accessible name, kind tone, per-hour cells (no colSpan), and add buttons (ADR-0043 madde 8)', async () => {
    const { container, unmount } = await render(
      <RosterGrid>
        <RosterGrid.Viewport range="day" label="8 Aralık Salı">
          <RosterGrid.Header corner="Görevlendirme sırası">
            <RosterGrid.ColumnHeader label={<span>09:00</span>} />
            <RosterGrid.ColumnHeader label={<span>10:00</span>} />
            <RosterGrid.ColumnHeader label={<span>11:00</span>} />
          </RosterGrid.Header>
          <RosterGrid.Body>
            <RosterGrid.Row person={<RosterGrid.PersonCell name="Emre Aydın" pointsLabel="10 puan" lastTaskLabel="Bugün" />}>
              <RosterGrid.Cell overlay={<button type="button" aria-label="Emre Aydın için 8 Ara 09:00 saatine ekle" />}>
                <RosterGrid.Item
                  kind="exam"
                  status="accepted"
                  label="GMI 211"
                  title="GMI 211 Termodinamik I"
                  href="/calendar?view=day&date=2026-12-08&acik=exam:ex-1"
                  span="start"
                />
              </RosterGrid.Cell>
              <RosterGrid.Cell overlay={<button type="button" aria-label="Emre Aydın için 8 Ara 10:00 saatine ekle" />}>
                <RosterGrid.Item
                  kind="exam"
                  status="accepted"
                  label="GMI 211"
                  title="GMI 211 Termodinamik I"
                  href="/calendar?view=day&date=2026-12-08&acik=exam:ex-1"
                  span="middle"
                />
                <RosterGrid.Item
                  kind="lesson"
                  label="GMI 105 lab"
                  title="GMI 105 laboratuvar"
                  span="single"
                />
              </RosterGrid.Cell>
              <RosterGrid.Cell overlay={<button type="button" aria-label="Emre Aydın için 8 Ara 11:00 saatine ekle" />}>
                <RosterGrid.Item
                  kind="exam"
                  status="accepted"
                  label="GMI 211"
                  title="GMI 211 Termodinamik I"
                  href="/calendar?view=day&date=2026-12-08&acik=exam:ex-1"
                  span="end"
                />
              </RosterGrid.Cell>
            </RosterGrid.Row>
          </RosterGrid.Body>
        </RosterGrid.Viewport>
      </RosterGrid>,
    )

    try {
      // Hour cells are preserved; no colSpan is used anywhere.
      const cells = [...container.querySelectorAll('td[data-part="roster-cell"]')]
      expect(cells).toHaveLength(3)
      for (const cell of cells) {
        expect(cell.getAttribute('colspan')).toBeNull()
      }

      // Every hour cell keeps its add button, including covered continuation hours.
      expect(getByRole('button', { name: 'Emre Aydın için 8 Ara 09:00 saatine ekle', within: container })).toBeDefined()
      expect(getByRole('button', { name: 'Emre Aydın için 8 Ara 10:00 saatine ekle', within: container })).toBeDefined()
      expect(getByRole('button', { name: 'Emre Aydın için 8 Ara 11:00 saatine ekle', within: container })).toBeDefined()

      const startItem = cells[0].querySelector('[data-part="roster-item"]')!
      const middleItem = cells[1].querySelectorAll('[data-part="roster-item"]')[0]!
      const concurrentItem = cells[1].querySelectorAll('[data-part="roster-item"]')[1]!
      const endItem = cells[2].querySelector('[data-part="roster-item"]')!

      // Start piece keeps label + icon and drops inner right corner/padding.
      expect(startItem.getAttribute('data-span')).toBe('start')
      expect(startItem.querySelector('[data-slot="item-label"]')?.textContent).toBe('GMI 211')
      expect(startItem.querySelector('[data-status-icon="accepted"] svg')).not.toBeNull()
      expect(startItem.className).toContain('bg-kind-exam-bg')
      expect(startItem.className).toContain('rounded-r-none')

      // Middle and end continuation pieces are visually textless/iconless, keep kind color and full accessible name.
      for (const [piece, expectedSpan, expectedRadius] of [
        [middleItem, 'middle', 'rounded-none'],
        [endItem, 'end', 'rounded-l-none'],
      ] as const) {
        expect(piece.getAttribute('data-span')).toBe(expectedSpan)
        expect(piece.textContent?.trim()).toBe('')
        expect(piece.querySelector('[data-slot="item-label"]')).toBeNull()
        expect(piece.querySelector('[data-status-icon]')).toBeNull()
        expect(piece.getAttribute('aria-label')).toBe('GMI 211 Termodinamik I, kabul etti')
        expect(piece.className).toContain('bg-kind-exam-bg')
        expect(piece.className).toContain(expectedRadius)
      }

      // Concurrent single-hour item sits beneath the continuation piece with normal label and no data-span.
      expect(concurrentItem.getAttribute('data-span')).toBeNull()
      expect(concurrentItem.querySelector('[data-slot="item-label"]')?.textContent).toBe('GMI 105 lab')
    } finally {
      await unmount()
    }
  })
})
