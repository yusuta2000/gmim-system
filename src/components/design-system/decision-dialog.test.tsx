import { act, useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { DecisionDialog, type DecisionDialogProps } from '@/components/design-system/decision-dialog'
import { click, flush, render, type Rendered } from '@/test/render'
import { getByRole, queryAllByRole } from '@/test/screen'

let view: Rendered
afterEach(async () => { await view?.unmount() })

// Canvas demo (T 04, M 11): the reject reason on a record.
function Harness({ onConfirm = () => undefined, pending = false, withField = true, danger = false, onEscapeKeyDown }: { onConfirm?: () => void; pending?: boolean; withField?: boolean; danger?: boolean; onEscapeKeyDown?: DecisionDialogProps['onEscapeKeyDown'] }) {
  const [open, setOpen] = useState(false)
  const props: DecisionDialogProps = {
    open,
    onOpenChange: setOpen,
    title: 'Neden reddediyorsunuz?',
    description: 'Gerekçeniz temsilciye gider, temsilci başka birini atar.',
    actions: { primary: { label: 'Reddet', onClick: onConfirm, pending }, danger },
    onEscapeKeyDown,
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
    expect(dialog.className).toContain('lg:surface-float')
    expect(dialog.className).toContain('rounded-t-panel')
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

  it('stays open when onEscapeKeyDown handles the Escape, and closes on the next one', async () => {
    let handled = true
    view = await render(<Harness onEscapeKeyDown={(event) => { if (handled) event.preventDefault() }} />)
    await openFrom(trigger())

    await key(document.activeElement!, 'Escape')
    await flush()
    expect(queryAllByRole('dialog')).toHaveLength(1)

    handled = false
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

  // Characterization (ADR-0009 item 4): forms inside the dialog keep their own Enter-to-send after the body splits.
  it('Enter in a field of a form inside the dialog sends the form', async () => {
    const onSubmit = vi.fn()
    function FormDialog() {
      const [open, setOpen] = useState(false)
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>Yeni sınav…</button>
          <DecisionDialog open={open} onOpenChange={setOpen} title="Yeni sınav" actions={{ primary: { label: 'Sınavı kaydet', onClick: onSubmit } }}>
            <form onSubmit={(event) => { event.preventDefault(); onSubmit() }}>
              <label>Ders kodu<input name="courseCode" /></label>
              <button type="submit" hidden />
            </form>
          </DecisionDialog>
        </>
      )
    }
    view = await render(<FormDialog />)
    await openFrom(getByRole('button', { name: 'Yeni sınav…' }))
    const field = getByRole('textbox', { name: 'Ders kodu' })
    // jsdom does not run implicit submission on Enter; requestSubmit is what the browser does for it.
    await act(async () => { field.closest('form')!.requestSubmit() })
    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(getByRole('dialog', { name: 'Yeni sınav' }).contains(field)).toBe(true)
  })

  it('phone shape: a fixed header, a body that scrolls alone and a fixed foot with the decision; no fake drag handle', async () => {
    view = await render(<Harness />)
    await openFrom(trigger())
    const dialog = getByRole('dialog', { name: 'Neden reddediyorsunuz?' })
    const parts = [...dialog.children].map((child) => child.getAttribute('data-part'))
    expect(parts).toEqual(['dialog-header', 'dialog-body', 'dialog-footer'])
    expect(dialog.querySelector('[data-part="dialog-body"] textarea')).not.toBeNull()
    expect(getByRole('button', { name: 'Reddet', within: dialog.querySelector<HTMLElement>('[data-part="dialog-footer"]')! })).toBeTruthy()
    expect(dialog.querySelector('[aria-hidden="true"].rounded-tag')).toBeNull()
    // A notice moves above an open sheet (notice.tsx reads this).
    expect(dialog.hasAttribute('data-sheet')).toBe(true)
  })

  // P1: help and the password form (which draws its own send button) open the same body without a foot.
  function Footless({ onOpenChange }: { onOpenChange?: (open: boolean) => void }) {
    const [open, setOpen] = useState(false)
    return (
      <>
        <button type="button" onClick={() => setOpen(true)}>Yardım</button>
        <DecisionDialog open={open} onOpenChange={(next) => { onOpenChange?.(next); setOpen(next) }} title="Bu sayfada yardım">
          <p>Görevler listesi size atanan işleri gösterir.</p>
        </DecisionDialog>
      </>
    )
  }

  it('without actions: no foot, a visible Kapat in the header closes it and focus goes back to the opener', async () => {
    view = await render(<Footless />)
    await openFrom(getByRole('button', { name: 'Yardım' }))
    const dialog = getByRole('dialog', { name: 'Bu sayfada yardım' })
    expect(dialog.querySelector('[data-part="dialog-footer"]')).toBeNull()
    expect(queryAllByRole('button', { name: 'Vazgeç', within: dialog })).toHaveLength(0)
    const close = getByRole('button', { name: 'Kapat', within: dialog.querySelector<HTMLElement>('[data-part="dialog-header"]')! })
    expect(close.className).toContain('min-h-11')
    await click(close)
    await flush()
    expect(queryAllByRole('dialog')).toHaveLength(0)
    expect(document.activeElement).toBe(getByRole('button', { name: 'Yardım' }))
  })

  it('without actions: Escape closes it too', async () => {
    const onOpenChange = vi.fn()
    view = await render(<Footless onOpenChange={onOpenChange} />)
    await openFrom(getByRole('button', { name: 'Yardım' }))
    await key(document.activeElement!, 'Escape')
    await flush()
    expect(onOpenChange).toHaveBeenLastCalledWith(false)
    expect(queryAllByRole('dialog')).toHaveLength(0)
  })
})
