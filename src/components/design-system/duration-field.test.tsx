import { act, useState } from 'react'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  DurationField,
  EXAM_DURATION_OPTIONS,
  formatDurationLabel,
  parseDurationHours,
  TASK_DURATION_OPTIONS,
} from '@/components/design-system/duration-field'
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

describe('parseDurationHours', () => {
  it('parses Turkish comma decimals, dots, and saat suffix', () => {
    expect(parseDurationHours('1,5')).toBe(1.5)
    expect(parseDurationHours('2.5 saat')).toBe(2.5)
    expect(parseDurationHours('0,5')).toBe(0.5)
    expect(parseDurationHours('10')).toBe(10)
  })

  it('returns null for none, empty, zero, negative, or out-of-range values', () => {
    expect(parseDurationHours('none')).toBeNull()
    expect(parseDurationHours('')).toBeNull()
    expect(parseDurationHours('0')).toBeNull()
    expect(parseDurationHours('15')).toBeNull()
    expect(parseDurationHours('abc')).toBeNull()
  })
})

describe('formatDurationLabel', () => {
  it('formats hours with Turkish comma and Yok for empty/none', () => {
    expect(formatDurationLabel('1.5')).toBe('1,5 saat')
    expect(formatDurationLabel('2')).toBe('2 saat')
    expect(formatDurationLabel('none')).toBe('Yok')
    expect(formatDurationLabel('')).toBe('Yok')
  })
})

describe('DurationField', () => {
  it('renders task and exam option lists passed from outside with decimal inputMode, 16px touch text, and focus ring classes', async () => {
    const taskHost = await show(
      <DurationField value="none" onChange={() => undefined} options={TASK_DURATION_OPTIONS} />,
    )
    const input = taskHost.querySelector('input')!
    const frame = input.parentElement!
    expect(input.getAttribute('inputmode')).toBe('decimal')
    expect(input.className).toContain('any-pointer-coarse:text-base')
    expect(frame.className).toContain('has-[input:focus-visible]:outline-2')
    expect(frame.className).toContain('has-[input:focus-visible]:outline-offset-2')
    expect(frame.className).toContain('has-[input:focus-visible]:outline-ring')
    expect(input.value).toBe('Yok')

    const errHost = await show(
      <DurationField value="" onChange={() => undefined} options={EXAM_DURATION_OPTIONS} error="Süreyi seçin." />,
    )
    expect(errHost.querySelector('input')!.getAttribute('aria-invalid')).toBe('true')
    expect(errHost.querySelector('[role="alert"]')?.textContent).toBe('Süreyi seçin.')
  })

  it('opens on ArrowDown, closes on Escape returning focus to the input, and selects an option via onChange', async () => {
    const onChange = vi.fn()
    function Harness() {
      const [val, setVal] = useState('2')
      return (
        <DurationField
          value={val}
          options={EXAM_DURATION_OPTIONS}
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
    const optBtn = document.querySelector<HTMLButtonElement>('button[data-duration="1.5"]')
    expect(optBtn).not.toBeNull()

    await key(optBtn!, 'Escape')
    await flush()
    expect(document.querySelector('button[data-duration="1.5"]')).toBeNull()
    expect(document.activeElement).toBe(input)

    await key(input, 'ArrowDown')
    await flush()
    await click(document.querySelector<HTMLButtonElement>('button[data-duration="1.5"]')!)
    await flush()
    expect(onChange).toHaveBeenCalledWith('1.5')
    expect(input.value).toBe('1,5 saat')
  })

  it('parses typed "1,5" on blur inside a Radix Dialog focus trap without stealing focus from the next stop', async () => {
    const onChange = vi.fn()
    function DialogHarness() {
      const [duration, setDuration] = useState('2')
      return (
        <DialogPrimitive.Root open>
          <DialogPrimitive.Portal>
            <DialogPrimitive.Content aria-describedby={undefined}>
              <DialogPrimitive.Title>Görev penceresi</DialogPrimitive.Title>
              <DurationField
                value={duration}
                options={EXAM_DURATION_OPTIONS}
                onChange={(next) => {
                  setDuration(next)
                  onChange(next)
                }}
              />
              <button type="button" data-next-stop="">Kişi alanı</button>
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
    await setInputValue(input, '1,5')
    await act(async () => {
      nextBtn.focus()
      await new Promise((resolve) => setTimeout(resolve, 10))
    })

    expect(onChange).toHaveBeenCalledWith('1.5')
    expect(input.value).toBe('1,5 saat')
    expect(document.activeElement).toBe(nextBtn)
  })
})
