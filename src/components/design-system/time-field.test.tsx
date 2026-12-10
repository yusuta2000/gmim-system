import { act, useState } from 'react'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { computeEndTime, parseTimeText, TIME_SLOTS, TimeField } from '@/components/design-system/time-field'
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

async function setInputValue(input: HTMLInputElement, value: string) {
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set
  await act(async () => {
    setter?.call(input, value)
    input.dispatchEvent(new Event('input', { bubbles: true }))
  })
}

describe('parseTimeText', () => {
  it('parses shorthand digits and separated times into HH:MM', () => {
    expect(parseTimeText('0830')).toBe('08:30')
    expect(parseTimeText('8')).toBe('08:00')
    expect(parseTimeText('930')).toBe('09:30')
    expect(parseTimeText('14.45')).toBe('14:45')
    expect(parseTimeText('9:5')).toBe('09:05')
    expect(parseTimeText('   ')).toBe('')
  })

  it('rejects out-of-range or non-time strings', () => {
    expect(parseTimeText('25:00')).toBeNull()
    expect(parseTimeText('12:60')).toBeNull()
    expect(parseTimeText('abc')).toBeNull()
  })
})

describe('computeEndTime', () => {
  it('adds duration hours to HH:MM and wraps across midnight', () => {
    expect(computeEndTime('09:00', 1.5)).toBe('10:30')
    expect(computeEndTime('23:00', 2)).toBe('01:00')
    expect(computeEndTime('', 2)).toBe('')
    expect(computeEndTime('09:00', null)).toBe('')
  })
})

describe('TIME_SLOTS', () => {
  it('covers 24 hours in 15-minute increments', () => {
    expect(TIME_SLOTS).toHaveLength(96)
    expect(TIME_SLOTS[0]).toBe('00:00')
    expect(TIME_SLOTS[1]).toBe('00:15')
    expect(TIME_SLOTS[95]).toBe('23:45')
  })
})

describe('TimeField', () => {
  it('uses numeric inputMode, 16px touch text, focus ring classes on the frame, and Field error wiring', async () => {
    const validHost = await show(<TimeField value="09:00" onChange={() => undefined} />)
    const validInput = validHost.querySelector('input')!
    const validFrame = validInput.parentElement!
    expect(validInput.getAttribute('inputmode')).toBe('numeric')
    expect(validInput.className).toContain('any-pointer-coarse:text-base')
    expect(validFrame.className).toContain('has-[input:focus-visible]:outline-2')
    expect(validFrame.className).toContain('has-[input:focus-visible]:outline-offset-2')
    expect(validFrame.className).toContain('has-[input:focus-visible]:outline-ring')

    const errHost = await show(<TimeField value="09:00" onChange={() => undefined} error="Başlangıç saatini seçin." />)
    const errInput = errHost.querySelector('input')!
    expect(errInput.getAttribute('aria-invalid')).toBe('true')
    expect(errInput.parentElement!.className).toContain('border-danger')
    expect(errHost.querySelector('[role="alert"]')?.textContent).toBe('Başlangıç saatini seçin.')
  })

  it('opens the slot list on ArrowDown, selects a slot via onChange, and closes on Escape returning focus to the input', async () => {
    const onChange = vi.fn()
    function Harness() {
      const [val, setVal] = useState('')
      return (
        <TimeField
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
    const slotBtn = document.querySelector<HTMLButtonElement>('button[data-time="09:30"]')
    expect(slotBtn).not.toBeNull()

    await key(slotBtn!, 'Escape')
    await flush()
    expect(document.querySelector('button[data-time="09:30"]')).toBeNull()
    expect(document.activeElement).toBe(input)

    await key(input, 'ArrowDown')
    await flush()
    await click(document.querySelector<HTMLButtonElement>('button[data-time="09:30"]')!)
    await flush()
    expect(onChange).toHaveBeenCalledWith('09:30')
    expect(input.value).toBe('09:30')
  })

  it('commits typed shorthand on blur without breaking Tab focus order inside a Radix Dialog focus trap', async () => {
    const onChange = vi.fn()
    function DialogHarness() {
      const [time, setTime] = useState('')
      return (
        <DialogPrimitive.Root open>
          <DialogPrimitive.Portal>
            <DialogPrimitive.Content aria-describedby={undefined}>
              <DialogPrimitive.Title>Görev penceresi</DialogPrimitive.Title>
              <TimeField
                value={time}
                onChange={(next) => {
                  setTime(next)
                  onChange(next)
                }}
              />
              <button type="button" data-next-stop="">Sonraki alan</button>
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
    await setInputValue(input, '0830')
    await act(async () => {
      nextBtn.focus()
      await new Promise((resolve) => setTimeout(resolve, 10))
    })

    expect(onChange).toHaveBeenCalledWith('08:30')
    expect(document.activeElement).toBe(nextBtn)
  })
})
