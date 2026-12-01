import { describe, expect, it, vi } from 'vitest'
import { ErrorBlock } from '@/components/design-system/error-block'
import { click, render } from '@/test/render'

describe('ErrorBlock', () => {
  it('calls onRetry from the Yeniden dene button', async () => {
    const onRetry = vi.fn()
    const { container, unmount } = await render(<ErrorBlock message="Görevler yüklenemedi." onRetry={onRetry} />)
    const alert = container.querySelector('[role="alert"]')!
    expect(alert.textContent).toContain('Görevler yüklenemedi.')
    const button = [...container.querySelectorAll('button')].find((b) => b.textContent === 'Yeniden dene')!
    await click(button)
    expect(onRetry).toHaveBeenCalledTimes(1)
    await unmount()
  })
})
