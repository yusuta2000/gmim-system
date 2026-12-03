import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { Status } from '@/components/design-system/status'

function draw(ui: React.ReactElement) {
  const host = document.createElement('div')
  host.innerHTML = renderToStaticMarkup(ui)
  return host.firstElementChild as HTMLElement
}

describe('Status', () => {
  it('boxes only waiting statuses and renders finished ones as colored text', () => {
    // Brief §9.5: a status that asks someone to act is a small tag; a finished one is coloured text, no box.
    const waiting = draw(<Status status="assigned" perspective="self" />)
    expect(waiting.textContent).toBe('Yanıtınızı bekliyor')
    expect(waiting.hasAttribute('data-tag')).toBe(true)
    expect(waiting.dataset.status).toBe('assigned')

    const pending = draw(<Status status="pending" perspective="manager" />)
    expect(pending.textContent).toBe('Onay bekliyor')
    expect(pending.hasAttribute('data-tag')).toBe(true)

    for (const [status, origin, text] of [
      ['approved', 'report', 'Onaylandı'],
      ['approved', 'assignment', 'Kabul ettiniz'],
      ['rejected', 'assignment', 'Reddettiniz'],
      ['completed', 'report', 'Tamamlandı'],
    ] as const) {
      const finished = draw(<Status status={status} perspective="self" origin={origin} />)
      expect(finished.textContent).toBe(text)
      expect(finished.hasAttribute('data-tag')).toBe(false)
      expect(finished.dataset.status).toBe(status)
    }
  })

  it('pairs every status word with its status colour, boxed in the tag variant and bare in the text variant', () => {
    for (const [status, ink] of [
      ['assigned', 'text-status-assigned-ink'],
      ['pending', 'text-status-pending-ink'],
      ['approved', 'text-status-approved-ink'],
      ['completed', 'text-status-approved-ink'],
      ['rejected', 'text-status-rejected-ink'],
    ] as const) {
      const text = draw(<Status status={status} perspective="self" variant="text" />)
      expect(text.classList.contains(ink)).toBe(true)
      expect(text.classList.contains('text-label')).toBe(true)
      expect(text.hasAttribute('data-tag')).toBe(false)
      expect(text.textContent).not.toBe('')

      const tag = draw(<Status status={status} perspective="self" variant="tag" />)
      expect(tag.classList.contains(ink)).toBe(true)
      expect(tag.classList.contains(`bg-status-${status === 'completed' ? 'approved' : status}-bg`)).toBe(true)
      expect(tag.hasAttribute('data-tag')).toBe(true)
    }
  })

  it('shows a custom word in the status colour (gap counts such as "2 eksik")', () => {
    const gap = draw(<Status status="pending" variant="text" label="2 eksik" />)
    expect(gap.textContent).toBe('2 eksik')
    expect(gap.classList.contains('text-status-pending-ink')).toBe(true)
  })
})
