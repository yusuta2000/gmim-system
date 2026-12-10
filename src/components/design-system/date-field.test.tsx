import { act, useState } from 'react'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { DateField } from '@/components/design-system/date-field'
import { click, flush, render, type Rendered } from '@/test/render'

const views: Rendered[] = []
afterEach(async () => {
  for (const view of views.splice(0)) await view.unmount()
})
const show = async (ui: React.ReactElement) => {
  const view = await render(ui)
  views.push(view)
  return view.container
}

async function key(target: Element, k: string, init: KeyboardEventInit = {}) {
  await act(async () => {
    target.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...init }))
  })
}

describe('DateField', () => {
  it('renders Field label, 16px touch text, focus ring classes on the frame, and Field error wiring', async () => {
    const validHost = await show(<DateField value="2026-12-10" onChange={() => undefined} />)
    const input = validHost.querySelector('input')!
    const frame = input.parentElement!
    expect(validHost.querySelector('label')?.textContent).toBe('Tarih')
    expect(input.className).toContain('any-pointer-coarse:text-base')
    expect(frame.className).toContain('has-[input:focus-visible]:outline-2')
    expect(frame.className).toContain('has-[input:focus-visible]:outline-offset-2')
    expect(frame.className).toContain('has-[input:focus-visible]:outline-ring')

    const errHost = await show(<DateField value="" onChange={() => undefined} error="Tarih seçin." />)
    const errInput = errHost.querySelector('input')!
    expect(errInput.getAttribute('aria-invalid')).toBe('true')
    expect(errInput.parentElement!.className).toContain('border-danger')
    expect(errHost.querySelector('[role="alert"]')?.textContent).toBe('Tarih seçin.')
  })

  it('opens the calendar when clicking the frame or pressing ArrowDown, selects a day via onChange, and closes on Escape returning focus to the input', async () => {
    const onChange = vi.fn()
    function Harness() {
      const [val, setVal] = useState('2026-12-10')
      return (
        <DateField
          value={val}
          onChange={(next) => {
            setVal(next)
            onChange(next)
          }}
        />
      )
    }
    const host = await show(<Harness />)
    const input = host.querySelector('input')!
    input.focus()

    await key(input, 'ArrowDown')
    await flush()
    const day15 = document.querySelector<HTMLButtonElement>('[data-date="2026-12-15"]')
    expect(day15).not.toBeNull()

    await key(day15!, 'Escape')
    await flush()
    expect(document.querySelector('[data-date="2026-12-15"]')).toBeNull()
    expect(document.activeElement).toBe(input)

    // Clicking anywhere on the frame opens the calendar.
    await click(input.parentElement!)
    await flush()
    const targetDay = document.querySelector<HTMLButtonElement>('[data-date="2026-12-15"]')
    expect(targetDay).not.toBeNull()
    await click(targetDay!)
    await flush()
    expect(onChange).toHaveBeenCalledWith('2026-12-15')
  })

  it('allows focus to move to the next stop inside a Radix Dialog focus trap without bouncing back', async () => {
    function DialogHarness() {
      const [date, setDate] = useState('2026-12-10')
      return (
        <DialogPrimitive.Root open>
          <DialogPrimitive.Portal>
            <DialogPrimitive.Content aria-describedby={undefined}>
              <DialogPrimitive.Title>Görev penceresi</DialogPrimitive.Title>
              <DateField value={date} onChange={setDate} />
              <button type="button" data-next-stop="">Başlangıç saati</button>
            </DialogPrimitive.Content>
          </DialogPrimitive.Portal>
        </DialogPrimitive.Root>
      )
    }

    await show(<DialogHarness />)
    await flush()
    const input = document.querySelector<HTMLInputElement>('input')!
    const nextBtn = document.querySelector<HTMLButtonElement>('[data-next-stop]')!

    input.focus()
    await act(async () => {
      nextBtn.focus()
      await new Promise((resolve) => setTimeout(resolve, 10))
    })
    expect(document.activeElement).toBe(nextBtn)
  })
})
