import { afterEach, describe, expect, it, vi } from 'vitest'
import { SegmentedSwitch } from '@/components/design-system/segmented-switch'
import { click, render, type Rendered } from '@/test/render'

let view: Rendered | undefined
afterEach(async () => { await view?.unmount(); view = undefined })

const options = [{ key: 'a', label: 'Ay' }, { key: 'b', label: 'Hafta' }] as const

describe('SegmentedSwitch', () => {
  it('marks only the current option pressed and reports a pressed option', async () => {
    const onChange = vi.fn()
    view = await render(<SegmentedSwitch label="Görünüm" options={options} value="a" onChange={onChange} />)
    const buttons = [...view.container.querySelectorAll('[aria-label="Görünüm"] button')] as HTMLButtonElement[]
    expect(buttons.map((b) => b.getAttribute('aria-pressed'))).toEqual(['true', 'false'])
    await click(buttons[1])
    expect(onChange).toHaveBeenCalledWith('b')
  })

  it('keeps a 44px target on coarse pointers in both sizes', async () => {
    view = await render(<SegmentedSwitch label="x" options={options} value="a" onChange={() => undefined} compact />)
    expect(view.container.querySelector('button')!.className).toContain('any-pointer-coarse:h-11')
    await view.unmount()
    view = await render(<SegmentedSwitch label="x" options={options} value="a" onChange={() => undefined} />)
    expect(view.container.querySelector('button')!.className).toContain('min-h-11')
  })
})
