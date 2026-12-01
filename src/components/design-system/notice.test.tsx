import { act } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { render, click, type Rendered } from '@/test/render'
import { getByRole, queryAllByRole } from '@/test/screen'

// The test setup replaces sonner's toast with a recorder for screen tests; this part needs the real one.
vi.unmock('sonner')
const { NoticeHost, notify } = await import('@/components/design-system/notice')
const { toast } = await import('sonner')

let view: Rendered
afterEach(async () => { await act(async () => { toast.dismiss() }); await view?.unmount() })

async function show(text: string, options?: Parameters<typeof notify>[1]) {
  view = await render(<NoticeHost />)
  await act(async () => { notify(text, options); await new Promise((r) => setTimeout(r, 0)) })
}

const notice = () => document.querySelector('[data-part="notice"]')

describe('notify and NoticeHost', () => {
  it('shows the text without an undo button by default', async () => {
    await show('Kabul edildi, 5 puan eklendi.')
    expect(notice()?.textContent).toBe('Kabul edildi, 5 puan eklendi.')
    expect(queryAllByRole('button', { within: notice() })).toHaveLength(0)
  })

  it('shows Geri al only when an undo handler is given', async () => {
    const undo = vi.fn()
    await show('3 kayıt onaylandı, 11 puan eklendi.', { undo })
    await click(getByRole('button', { name: 'Geri al', within: notice() }))
    expect(undo).toHaveBeenCalledTimes(1)
  })

  it('announces politely', async () => {
    await show('Kabul edildi, 5 puan eklendi.')
    const region = notice()!.closest('[aria-live]')
    expect(region?.getAttribute('aria-live')).toBe('polite')
    expect(region?.getAttribute('aria-label')).toMatch(/^Bildirimler/)
  })

  it('follows the theme the page shows, not the system setting', async () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener: () => {}, removeEventListener: () => {}, addListener: () => {}, removeListener: () => {} }))
    await show('Kaydedildi')
    const theme = () => document.querySelector('[data-sonner-theme]')?.getAttribute('data-sonner-theme')
    expect(theme()).toBe('light')
    await act(async () => { document.documentElement.classList.add('dark') })
    expect(theme()).toBe('dark')
    document.documentElement.classList.remove('dark')
    vi.unstubAllGlobals()
  })
})
