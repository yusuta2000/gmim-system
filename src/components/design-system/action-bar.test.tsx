import { act } from 'react'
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

  // Two presses in one tick happen before React draws the busy state; the button itself must refuse the second.
  const twice = (el: Element) => act(async () => {
    el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
    el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
  })

  it('takes one press while the primary action is still running, even two in the same tick', async () => {
    let finish!: () => void
    const onClick = vi.fn(() => new Promise<void>((resolve) => { finish = resolve }))
    const { container, unmount } = await render(<ActionBar primary={{ label: 'Görevi sil', onClick }} />)
    const primary = container.querySelector('[data-emphasis="primary"]')!
    await twice(primary)
    expect(onClick).toHaveBeenCalledTimes(1)
    await act(async () => { finish() })
    await click(primary)
    expect(onClick).toHaveBeenCalledTimes(2)
    await unmount()
  })

  it('is pressable again after a press that started nothing (no promise) or threw', async () => {
    let fail = true
    const onClick = vi.fn(() => { if (fail) { fail = false; throw new Error('Gerekçe boş') } })
    const { container, unmount } = await render(<ActionBar primary={{ label: 'Reddet', onClick }} />)
    const primary = container.querySelector('[data-emphasis="primary"]')!
    // React reports an error thrown in a click handler to the window; keep it out of the test run.
    const swallow = (event: ErrorEvent) => event.preventDefault()
    window.addEventListener('error', swallow)
    await click(primary)
    window.removeEventListener('error', swallow)
    await click(primary)
    await click(primary)
    expect(onClick).toHaveBeenCalledTimes(3)
    await unmount()
  })

  it('is pressable again when a failed request rejects', async () => {
    let fail!: () => void
    const onClick = vi.fn(() => new Promise<void>((_resolve, reject) => { fail = () => reject(new Error('İşlem tamamlanamadı')) }))
    const { container, unmount } = await render(<ActionBar primary={{ label: 'Puanı ekle', onClick }} />)
    const primary = container.querySelector('[data-emphasis="primary"]')!
    await click(primary)
    await act(async () => { fail() })
    await click(primary)
    expect(onClick).toHaveBeenCalledTimes(2)
    await unmount()
  })

  // T24 (375 px, "Şimdilik değiştirme"): jsdom has no layout, so this pins the CSS contract. A label is never cut; when two
  // labels do not fit one line the row wraps in reverse, which puts the primary (last in DOM and Tab order) on top.
  it('never truncates a label; a row that does not fit wraps with the primary on top', () => {
    const host = draw(
      <ActionBar secondary={{ label: 'Şimdilik değiştirme', onClick: () => undefined }} primary={{ label: 'Uygula', onClick: () => undefined }} />,
    )
    expect(host.querySelector('.truncate')).toBeNull()
    const row = host.querySelector('[data-emphasis="primary"]')!.parentElement!
    expect(row.className).toContain('flex-wrap-reverse')
    expect([...row.querySelectorAll('button')].map((b) => b.textContent)).toEqual(['Şimdilik değiştirme', 'Uygula'])
    for (const button of row.querySelectorAll('button')) expect(button.className).not.toContain('min-w-0')
  })
})
