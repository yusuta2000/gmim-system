import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { act } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { HoverPreview } from '@/components/design-system/hover-preview'
import { render, type Rendered } from '@/test/render'
import { getByRole, queryAllByRole } from '@/test/screen'

let view: Rendered
afterEach(async () => { await view?.unmount(); vi.unstubAllGlobals() })

// A desktop mouse matches `(min-width: 1024px) and (pointer: fine)`; a phone or a tablet finger does not.
function pointer(fine: boolean) {
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: fine, media: query, addEventListener: () => {}, removeEventListener: () => {} }))
}

// Canvas M 17: the person preview over a name in the Peek.
const preview = () => (
  <HoverPreview trigger={<a href="/points?peek=person:p3">Can Öztürk</a>}>
    <p>Can Öztürk</p>
    <p>10 puan, sıra 3 / 10</p>
  </HoverPreview>
)

// Keyboard focus shows interest the same way the mouse resting does, after the open delay (400 ms, brief §1). The focus
// comes from a key (Tab), as a click that focuses the link opens nothing.
async function showInterest(trigger: HTMLElement) {
  await act(async () => {
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }))
    trigger.focus()
    await new Promise((r) => setTimeout(r, 450))
  })
}

describe('HoverPreview', () => {
  it('links content with aria-describedby and sets no aria-expanded on the trigger', async () => {
    pointer(true)
    view = await render(preview())
    const trigger = getByRole('link', { name: 'Can Öztürk' })
    await showInterest(trigger)

    const card = getByRole('tooltip')
    expect(card.textContent).toContain('10 puan, sıra 3 / 10')
    expect(card.className).toContain('surface-float')
    expect(trigger.getAttribute('aria-describedby')).toBe(card.id)
    expect(trigger.hasAttribute('aria-expanded')).toBe(false)
    expect(trigger.getAttribute('href')).toBe('/points?peek=person:p3')
    // Interest alone never moves focus (WCAG 3.2.1).
    expect(document.activeElement).toBe(trigger)
  })

  // DESIGN.md "Önizleme kartı" (mutabakat #5/#59, #61): 360 px, on the @ui-sdk/react hover card (ADR-0004).
  it('is a 360 px card on the ui-sdk hover card', async () => {
    pointer(true)
    view = await render(preview())
    await showInterest(getByRole('link', { name: 'Can Öztürk' }))
    const card = getByRole('tooltip')
    // The width is a shell token like --peek-w (E3.6 review 15), named in DESIGN.md.
    expect(card.className.split(' ')).toContain('w-(--preview-w)')
    expect(readFileSync(join(process.cwd(), 'src/app/globals.css'), 'utf8')).toMatch(/--preview-w:\s*22\.5rem;/)
    expect(readFileSync(join(process.cwd(), 'DESIGN.md'), 'utf8')).toMatch(/360 px kart \(`--preview-w`\)/)
    expect(card.getAttribute('data-slot')).toBe('hover-card-content')
    expect(card.getAttribute('data-part')).toBe('hover-preview')
  })

  it('does not render on a coarse pointer', async () => {
    pointer(false)
    view = await render(preview())
    const trigger = getByRole('link', { name: 'Can Öztürk' })
    await showInterest(trigger)

    expect(queryAllByRole('tooltip')).toHaveLength(0)
    expect(trigger.hasAttribute('aria-describedby')).toBe(false)
    expect(trigger.getAttribute('href')).toBe('/points?peek=person:p3')
  })

  it('closes on Escape and keeps focus on the link', async () => {
    pointer(true)
    view = await render(preview())
    const trigger = getByRole('link', { name: 'Can Öztürk' })
    await showInterest(trigger)
    expect(queryAllByRole('tooltip')).toHaveLength(1)

    await act(async () => { trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })) })
    await act(async () => { await new Promise((r) => setTimeout(r, 0)) })
    expect(queryAllByRole('tooltip')).toHaveLength(0)
    expect(document.activeElement).toBe(trigger)
  })
})
