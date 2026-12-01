import { useState } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { NotificationPanel } from '@/components/app-shell/notification-panel'
import { click, flush, render, type Rendered } from '@/test/render'
import { getByRole, queryAllByRole } from '@/test/screen'

let view: Rendered
afterEach(async () => { await view?.unmount() })

function Harness() {
  const [open, setOpen] = useState(false)
  return (
    <NotificationPanel
      trigger={<button type="button">Bildirimler (1)</button>}
      open={open}
      onOpenChange={setOpen}
      state={{ kind: 'ready', items: [] }}
      hrefFor={() => null}
      onPress={() => undefined}
      unreadCount={0}
      onMarkAllRead={() => undefined}
      markingAll={false}
    />
  )
}

describe('NotificationPanel (T07)', () => {
  it('has a visible Kapat of at least 44 px in its title row that closes it and gives focus back to the bell', async () => {
    view = await render(<Harness />)
    const bell = getByRole('button', { name: 'Bildirimler (1)' })
    bell.focus()
    await click(bell)
    await flush()
    const panel = getByRole('dialog', { name: 'Bildirimler' })
    const header = panel.querySelector<HTMLElement>('[data-part="sheet-header"]')!
    expect(header.contains(getByRole('heading', { name: 'Bildirimler', within: panel }))).toBe(true)
    const close = getByRole('button', { name: 'Kapat', within: header })
    expect(close.className).toContain('min-h-11')

    await click(close)
    await flush()
    expect(queryAllByRole('dialog')).toHaveLength(0)
    expect(document.activeElement).toBe(bell)
  })

  it('draws no drag handle it cannot honour, and is a sheet that notices move above', async () => {
    view = await render(<Harness />)
    await click(getByRole('button', { name: 'Bildirimler (1)' }))
    await flush()
    const panel = getByRole('dialog', { name: 'Bildirimler' })
    expect(panel.querySelector('[aria-hidden="true"].rounded-tag')).toBeNull()
    expect(panel.hasAttribute('data-sheet')).toBe(true)
  })
})
