import { act, useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { DecisionDialog, type DecisionDialogProps } from '@/components/design-system/decision-dialog'
import { click, flush, render, type Rendered } from '@/test/render'
import { getByRole, queryAllByRole } from '@/test/screen'

let view: Rendered
afterEach(async () => { await view?.unmount() })

// Canvas demo (T 04, M 11): the reject reason on a record.
function Harness({ onConfirm = () => undefined, pending = false, withField = true, danger = false }: { onConfirm?: () => void; pending?: boolean; withField?: boolean; danger?: boolean }) {
  const [open, setOpen] = useState(false)
  const props: DecisionDialogProps = {
    open,
    onOpenChange: setOpen,
    title: 'Neden reddediyorsunuz?',
    description: 'Gerekçeniz temsilciye gider, temsilci başka birini atar.',
    actions: { primary: { label: 'Reddet', onClick: onConfirm, pending }, danger },
  }
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>Reddet…</button>
      <DecisionDialog {...props}>
        {withField ? <label>Gerekçe<textarea /></label> : null}
      </DecisionDialog>
    </>
  )
}

async function key(target: Element, k: string, init: KeyboardEventInit = {}) {
  await act(async () => { target.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...init })) })
}

async function openFrom(trigger: HTMLElement) {
  trigger.focus()
  await click(trigger)
  await flush()
}

const trigger = () => getByRole('button', { name: 'Reddet…' })

describe('DecisionDialog', () => {
  it('uses the title as the accessible name', async () => {
    view = await render(<Harness />)
    await openFrom(trigger())
    const dialog = getByRole('dialog', { name: 'Neden reddediyorsunuz?' })
    expect(dialog.getAttribute('aria-describedby')).toBeTruthy()
    expect(document.getElementById(dialog.getAttribute('aria-describedby')!)?.textContent).toBe('Gerekçeniz temsilciye gider, temsilci başka birini atar.')
  })

  it('closes on Escape and returns focus to the trigger', async () => {
    view = await render(<Harness />)
    await openFrom(trigger())
    const dialog = getByRole('dialog', { name: 'Neden reddediyorsunuz?' })
    expect(dialog.contains(document.activeElement)).toBe(true)

    await key(document.activeElement!, 'Escape')
    await flush()
    expect(queryAllByRole('dialog')).toHaveLength(0)
    expect(document.activeElement).toBe(trigger())
  })

  it('traps focus while open', async () => {
    view = await render(<Harness />)
    await openFrom(trigger())
    const dialog = getByRole('dialog', { name: 'Neden reddediyorsunuz?' })
    const buttons = queryAllByRole('button', { within: dialog })
    const last = buttons[buttons.length - 1]
    last.focus()
    await key(last, 'Tab')
    // Tab from the last control wraps inside the dialog, never to the page behind it.
    expect(dialog.contains(document.activeElement)).toBe(true)
    expect(document.activeElement).not.toBe(last)
  })

  it('Vazgeç closes without deciding; the primary action decides', async () => {
    const onConfirm = vi.fn()
    view = await render(<Harness onConfirm={onConfirm} />)
    await openFrom(trigger())
    await click(getByRole('button', { name: 'Vazgeç' }))
    await flush()
    expect(onConfirm).not.toHaveBeenCalled()
    expect(queryAllByRole('dialog')).toHaveLength(0)

    await openFrom(trigger())
    await click(getByRole('button', { name: 'Reddet' }))
    expect(onConfirm).toHaveBeenCalledTimes(1)
  })

  it('stays open and busy while the request runs (invariant 11)', async () => {
    view = await render(<Harness pending />)
    await openFrom(trigger())
    const dialog = getByRole('dialog', { name: 'Neden reddediyorsunuz?' })
    expect(getByRole('button', { name: 'Gönderiliyor', within: dialog }).getAttribute('aria-busy')).toBe('true')
    await key(document.activeElement!, 'Escape')
    await flush()
    expect(queryAllByRole('dialog')).toHaveLength(1)
  })

  it('is an alert dialog that first focuses Vazgeç when it only asks to confirm a dangerous action', async () => {
    view = await render(<Harness withField={false} danger />)
    await openFrom(trigger())
    const dialog = getByRole('alertdialog', { name: 'Neden reddediyorsunuz?' })
    expect(document.activeElement).toBe(getByRole('button', { name: 'Vazgeç', within: dialog }))
    expect(getByRole('button', { name: 'Reddet', within: dialog }).getAttribute('data-danger')).toBe('true')
  })

  // The opener can vanish while the dialog is open (a deleted row): focus must land somewhere meaningful, never on body.
  function Vanishing({ returnFocus }: { returnFocus?: () => HTMLElement | null }) {
    const [open, setOpen] = useState(false)
    const [row, setRow] = useState(true)
    return (
      <main>
        <h1>Görevler</h1>
        <ul aria-label="Görev listesi" tabIndex={-1} id="liste">{row && <li><button type="button" onClick={() => setOpen(true)}>Sil…</button></li>}</ul>
        <DecisionDialog
          open={open}
          onOpenChange={setOpen}
          title="Bu görev kaydı silinsin mi?"
          returnFocus={returnFocus}
          actions={{ danger: true, primary: { label: 'Görevi sil', onClick: () => { setRow(false); setOpen(false) } } }}
        />
      </main>
    )
  }

  it('returns focus to returnFocus when the opener is gone', async () => {
    view = await render(<Vanishing returnFocus={() => document.getElementById('liste')} />)
    await openFrom(getByRole('button', { name: 'Sil…' }))
    await click(getByRole('button', { name: 'Görevi sil' }))
    await flush()
    expect(document.activeElement).not.toBe(document.body)
    expect(document.activeElement).toBe(document.getElementById('liste'))
  })

  it('falls back to the page heading when the opener is gone and no target is given', async () => {
    view = await render(<Vanishing />)
    await openFrom(getByRole('button', { name: 'Sil…' }))
    await click(getByRole('button', { name: 'Görevi sil' }))
    await flush()
    expect(document.activeElement).not.toBe(document.body)
    expect(document.activeElement).toBe(getByRole('heading', { name: 'Görevler' }))
    expect(document.activeElement?.getAttribute('tabindex')).toBe('-1')
  })

  it('is not stuck after a press that started no request (a missing reason)', async () => {
    const onConfirm = vi.fn()
    view = await render(<Harness onConfirm={onConfirm} />)
    await openFrom(trigger())
    await click(getByRole('button', { name: 'Reddet' }))
    await click(getByRole('button', { name: 'Reddet' }))
    expect(onConfirm).toHaveBeenCalledTimes(2)
  })
})
