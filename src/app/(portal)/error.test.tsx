import { afterEach, describe, expect, it, vi } from 'vitest'
import PortalError from '@/app/(portal)/error'
import { click, render, type Rendered } from '@/test/render'

let view: Rendered
afterEach(async () => { await view?.unmount() })

describe('portal error boundary', () => {
  it('error boundary renders a retry block without a second main', async () => {
    const reset = vi.fn()
    const error = Object.assign(new Error('TypeError: cannot read properties of undefined at PointsScreen'), { digest: 'abc' })
    view = await render(<PortalError error={error} reset={reset} />)

    // The shell already has the page's <main>; the boundary renders inside it.
    expect(view.container.querySelector('main')).toBeNull()
    expect(view.container.querySelector('[role="alert"] h1')?.textContent).toBe('Bu sayfa açılamadı')
    expect(view.container.textContent).not.toContain('TypeError')
    const buttons = [...view.container.querySelectorAll('button')]
    expect(buttons.map((b) => b.textContent)).toEqual(['Yeniden dene'])
    await click(buttons[0])
    expect(reset).toHaveBeenCalledOnce()
  })
})
