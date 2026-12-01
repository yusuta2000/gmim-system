import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { ActionBar } from '@/components/design-system/action-bar'
import { click, render } from '@/test/render'

function draw(ui: React.ReactElement) {
  const host = document.createElement('div')
  host.innerHTML = renderToStaticMarkup(ui)
  return host
}

describe('ActionBar', () => {
  it('renders at most one primary button', () => {
    const host = draw(
      <ActionBar
        note="Size atandı, yanıtınız bekleniyor"
        secondary={{ label: 'Reddet', onClick: () => undefined }}
        primary={{ label: 'Kabul et', onClick: () => undefined }}
      />,
    )
    const buttons = [...host.querySelectorAll('button')]
    expect(buttons.map((b) => b.textContent)).toEqual(['Reddet', 'Kabul et'])
    expect(host.querySelectorAll('[data-emphasis="primary"]')).toHaveLength(1)
    expect(host.querySelector('[data-emphasis="primary"]')?.textContent).toBe('Kabul et')
    expect(host.textContent).toContain('Size atandı, yanıtınız bekleniyor')
  })

  it('shows a busy state while the action is pending', async () => {
    const onClick = vi.fn()
    const { container, unmount } = await render(
      <ActionBar secondary={{ label: 'Reddet', onClick: () => undefined }} primary={{ label: 'Kabul et', onClick, pending: true }} />,
    )
    const primary = container.querySelector<HTMLButtonElement>('[data-emphasis="primary"]')!
    // Invariant 11: while the request runs the button says so and cannot be pressed twice.
    expect(primary.textContent).toBe('Gönderiliyor')
    expect(primary.getAttribute('aria-busy')).toBe('true')
    expect(primary.disabled).toBe(true)
    // The other choice waits too: a second decision must not start while the first is in flight.
    expect(container.querySelector<HTMLButtonElement>('[data-emphasis="secondary"]')!.disabled).toBe(true)
    await click(primary)
    expect(onClick).not.toHaveBeenCalled()
    await unmount()
  })

  it('calls the action when pressed', async () => {
    const onClick = vi.fn()
    const { container, unmount } = await render(<ActionBar primary={{ label: '3 kaydı onayla', onClick }} />)
    await click(container.querySelector('button')!)
    expect(onClick).toHaveBeenCalledTimes(1)
    await unmount()
  })

  it('floats on one shadowed surface when asked', () => {
    expect(draw(<ActionBar primary={{ label: 'Kabul et', onClick: () => undefined }} floating />).querySelector('[data-part="action-bar"]')?.getAttribute('data-floating')).toBe('true')
    expect(draw(<ActionBar primary={{ label: 'Kabul et', onClick: () => undefined }} />).querySelector('[data-part="action-bar"]')?.hasAttribute('data-floating')).toBe(false)
  })
})
