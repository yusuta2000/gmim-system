import { act } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Toaster } from '@/components/ui/sonner'
import { render, type Rendered } from '@/test/render'

let view: Rendered
afterEach(async () => { await view?.unmount(); document.documentElement.classList.remove('dark') })

const themeShown = () => document.querySelector('[data-sonner-theme]')?.getAttribute('data-sonner-theme')

describe('Toaster theme', () => {
  it('follows the theme the page shows (the gmim_theme class on <html>), not the system setting', async () => {
    // A system that prefers dark must not win over the page's own choice.
    vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener: () => {}, removeEventListener: () => {}, addListener: () => {}, removeListener: () => {} }))
    const { toast } = await vi.importActual<typeof import('sonner')>('sonner')
    view = await render(<Toaster />)
    await act(async () => { toast('Kaydedildi'); await new Promise((r) => setTimeout(r, 0)) })
    expect(themeShown()).toBe('light')

    await act(async () => { document.documentElement.classList.add('dark') })
    expect(themeShown()).toBe('dark')
    vi.unstubAllGlobals()
  })
})
