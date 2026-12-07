import { act, StrictMode, useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { RecordActions, RecordContainer, RecordMenu } from '@/components/design-system/record-container'
import { DecisionDialog } from '@/components/design-system/decision-dialog'
import { HoverPreview } from '@/components/design-system/hover-preview'
import { Menu } from '@/components/design-system/menu'
import { click, flush, render, type Rendered } from '@/test/render'
import { getByRole, nav, queryAllByRole, renderArrived } from '@/test/screen'

let view: Rendered
afterEach(async () => { await view?.unmount(); vi.unstubAllGlobals(); vi.restoreAllMocks() })

// Canvas M 02: the task list stays on the left, the record opens in the Peek panel on the right.
const tasks = [
  { id: 't1', title: 'MÜDEK öz değerlendirme raporu tablo girişi' },
  { id: 't2', title: 'Staj defteri ön kontrolü, üçüncü grup' },
]
const panelName = (title: string) => `Kayıt: ${title}`

function Harness({ inside }: { inside?: React.ReactNode }) {
  const [openId, setOpenId] = useState<string | null>(null)
  const open = tasks.find((task) => task.id === openId)
  return (
    <>
      <main>
        <h1>Görevler</h1>
        <label>Ara<input type="search" /></label>
        <ul>
          {tasks.map((task) => (
            <li key={task.id}><button type="button" onClick={() => setOpenId(task.id)}>{task.title}</button></li>
          ))}
        </ul>
      </main>
      {open && (
        <RecordContainer mode="panel" title={open.title} recordKey={open.id} onClose={() => setOpenId(null)}>
          <h2>{open.title}</h2>
          <p>Teslim 27 Kasım 2026 Cuma</p>
          {inside}
        </RecordContainer>
      )}
    </>
  )
}

const row = (title: string) => getByRole('button', { name: title })
const panels = () => queryAllByRole('complementary')

async function key(target: Element, k: string) {
  await act(async () => { target.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true })) })
}

async function openRow(title: string) {
  row(title).focus()
  await click(row(title))
  await flush()
}

// The browser reports the exit animation the stylesheet gives the closing panel; jsdom reports none.
function exitAnimates() {
  const real = window.getComputedStyle
  vi.spyOn(window, 'getComputedStyle').mockImplementation((el, pseudo) => {
    const style = real(el, pseudo)
    return (el as Element).matches?.('[data-part="record-panel"], [data-part="record-page"]') ? ({ ...style, animationName: 'ds-slide-out' } as CSSStyleDeclaration) : style
  })
}

describe('RecordContainer', () => {
  it('panel mode keeps the list usable and moves focus into the panel', async () => {
    view = await render(<Harness />)
    await openRow(tasks[0].title)

    const panel = getByRole('complementary', { name: panelName(tasks[0].title) })
    expect(panel.getAttribute('aria-modal')).toBeNull()
    // A landmark of its own beside the main one, never nested in it.
    expect(panel.closest('main')).toBeNull()
    expect(panel.contains(document.activeElement)).toBe(true)
    expect(document.activeElement?.textContent).toBe(tasks[0].title)

    // The list behind is not hidden from anyone and still answers a press: the next row replaces the record.
    const list = document.querySelector('main')!
    expect(list.closest('[inert], [aria-hidden="true"]')).toBeNull()
    await openRow(tasks[1].title)
    expect(getByRole('complementary', { name: panelName(tasks[1].title) }).contains(document.activeElement)).toBe(true)
    expect(document.activeElement?.textContent).toBe(tasks[1].title)
  })

  it('Escape closes the panel and focus returns to the opening row', async () => {
    view = await render(<Harness />)
    await openRow(tasks[1].title)
    expect(panels()[0].contains(document.activeElement)).toBe(true)

    await key(document.activeElement!, 'Escape')
    await flush()
    expect(panels()).toHaveLength(0)
    expect(document.activeElement).toBe(row(tasks[1].title))
  })

  it('Escape closes the inner record panel before the outer record panel', async () => {
    function InnerRecord() {
      const [open, setOpen] = useState(false)
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>Kişi kaydını aç</button>
          {open && <RecordContainer mode="panel" title="Kişi" onClose={() => setOpen(false)}><h2>Kişi</h2></RecordContainer>}
        </>
      )
    }
    view = await render(<Harness inside={<InnerRecord />} />)
    await openRow(tasks[0].title)
    const opener = getByRole('button', { name: 'Kişi kaydını aç' })
    opener.focus()
    await click(opener)
    expect(panels()).toHaveLength(2)

    await key(document.activeElement!, 'Escape')
    await flush()
    expect(panels()).toEqual([getByRole('complementary', { name: panelName(tasks[0].title) })])
    expect(document.activeElement).toBe(opener)

    await key(document.activeElement!, 'Escape')
    await flush()
    expect(panels()).toHaveLength(0)
    expect(document.activeElement).toBe(row(tasks[0].title))
  })

  it('the close button closes the panel', async () => {
    view = await render(<Harness />)
    await openRow(tasks[0].title)
    await click(getByRole('button', { name: 'Paneli kapat (Esc)' }))
    await flush()
    expect(panels()).toHaveLength(0)
    expect(document.activeElement).toBe(row(tasks[0].title))
  })

  it('focus stays in the list when it was outside the panel on close', async () => {
    view = await render(<Harness />)
    await openRow(tasks[0].title)
    row(tasks[1].title).focus()
    await key(document.activeElement!, 'Escape')
    await flush()
    expect(panels()).toHaveLength(0)
    expect(document.activeElement).toBe(row(tasks[1].title))
  })

  it('Escape while typing in a list text field does not close the panel', async () => {
    view = await render(<Harness />)
    await openRow(tasks[0].title)
    const search = document.querySelector('input')!
    search.focus()
    await key(search, 'Escape')
    await flush()
    expect(panels()).toHaveLength(1)
    expect(document.activeElement).toBe(search)
  })

  it('Escape with the preview card open closes only the preview', async () => {
    vi.stubGlobal('matchMedia', (query: string) => ({ matches: true, media: query, addEventListener: () => {}, removeEventListener: () => {} }))
    view = await render(<Harness inside={<HoverPreview trigger={<a href="/points?peek=person:p3">Can Öztürk</a>}><p>10 puan, sıra 3 / 10</p></HoverPreview>} />)
    await openRow(tasks[0].title)
    const name = getByRole('link', { name: 'Can Öztürk' })
    // Keyboard focus (a Tab first): a click that focuses the link opens no preview (ui-sdk hover card).
    await act(async () => { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true })); name.focus(); await new Promise((r) => setTimeout(r, 450)) })
    expect(queryAllByRole('tooltip')).toHaveLength(1)

    await key(name, 'Escape')
    await flush()
    expect(queryAllByRole('tooltip')).toHaveLength(0)
    expect(panels()).toHaveLength(1)
  })

  it('Escape in an open dialog leaves the panel open', async () => {
    function WithDialog() {
      const [open, setOpen] = useState(false)
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>Reddet…</button>
          <DecisionDialog open={open} onOpenChange={setOpen} title="Neden reddediyorsunuz?" actions={{ primary: { label: 'Reddet', onClick: () => undefined } }} />
        </>
      )
    }
    view = await render(<Harness inside={<WithDialog />} />)
    await openRow(tasks[0].title)
    const opener = getByRole('button', { name: 'Reddet…' })
    opener.focus()
    await click(opener)
    await flush()
    expect(queryAllByRole('alertdialog')).toHaveLength(1)

    await key(document.activeElement!, 'Escape')
    await flush()
    expect(queryAllByRole('alertdialog')).toHaveLength(0)
    expect(panels()).toHaveLength(1)
  })

  it('Escape in an open menu leaves the panel open', async () => {
    const items = [{ label: 'Bağlantıyı kopyala', onSelect: () => undefined }]
    view = await render(<Harness inside={<Menu trigger={<button type="button">Diğer işlemler</button>} items={items} />} />)
    await openRow(tasks[0].title)
    const trigger = getByRole('button', { name: 'Diğer işlemler' })
    trigger.focus()
    await key(trigger, 'Enter')
    await flush()
    expect(queryAllByRole('menu')).toHaveLength(1)

    await key(document.activeElement!, 'Escape')
    await flush()
    expect(queryAllByRole('menu')).toHaveLength(0)
    expect(panels()).toHaveLength(1)
  })

  // ADR-0017 3-B: the record's own actions sit in the panel head, before the close button, never in the body.
  const actions = (onDelete = vi.fn()) => (
    <RecordActions>
      <button type="button" aria-label="Sınavı düzenle">✎</button>
      <RecordMenu label="Sınav işlemleri" items={[{ label: 'Sınavı sil', danger: true, onSelect: onDelete }]} />
    </RecordActions>
  )
  const headOf = (el: Element) => el.closest('[data-slot="record-head"]')

  it('puts the record actions in the panel head, in order before the close button', async () => {
    view = await render(<Harness inside={actions()} />)
    await openRow(tasks[0].title)
    const panel = panels()[0]
    const edit = getByRole('button', { name: 'Sınavı düzenle' })
    const more = getByRole('button', { name: 'Sınav işlemleri' })
    const close = getByRole('button', { name: 'Paneli kapat (Esc)' })
    expect(headOf(edit)).toBe(headOf(close))
    expect(headOf(more)).toBe(headOf(close))
    expect(panel.querySelector('h2')!.compareDocumentPosition(edit) & Node.DOCUMENT_POSITION_PRECEDING).toBeTruthy()
    const order = [...panel.querySelectorAll<HTMLElement>('button')]
    expect(order.indexOf(edit)).toBeLessThan(order.indexOf(more))
    expect(order.indexOf(more)).toBeLessThan(order.indexOf(close))
  })

  it('the "•••" menu holds delete in the danger colour; choosing it runs the action and Escape leaves the panel open', async () => {
    const onDelete = vi.fn()
    view = await render(<Harness inside={actions(onDelete)} />)
    await openRow(tasks[0].title)
    const more = getByRole('button', { name: 'Sınav işlemleri' })
    more.focus()
    await click(more)
    await flush()
    const item = getByRole('menuitem', { name: 'Sınavı sil' })
    expect(item.hasAttribute('data-destructive')).toBe(true)
    expect(item.className).toContain('text-danger')

    await key(document.activeElement!, 'Escape')
    await flush()
    expect(queryAllByRole('menuitem')).toHaveLength(0)
    expect(panels()).toHaveLength(1)

    await click(more)
    await flush()
    await click(getByRole('menuitem', { name: 'Sınavı sil' }))
    await flush()
    expect(onDelete).toHaveBeenCalledTimes(1)
  })

  it('puts the record actions in the head row of a record page', async () => {
    view = await render(
      <RecordContainer mode="page" backHref="/tasks" backLabel="Görevler">
        <h1>{tasks[0].title}</h1>
        {actions()}
      </RecordContainer>,
    )
    const edit = getByRole('button', { name: 'Sınavı düzenle' })
    const head = headOf(edit)!
    expect(head).not.toBeNull()
    expect(head.contains(document.querySelector('h1'))).toBe(false)
    expect(head.compareDocumentPosition(document.querySelector('h1')!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('open={false} closes the panel it keeps drawing and returns focus', async () => {
    function Kept() {
      const [open, setOpen] = useState(false)
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>{tasks[0].title}</button>
          <RecordContainer mode="panel" title={tasks[0].title} open={open} onClose={() => setOpen(false)}>
            <h2>{tasks[0].title}</h2>
          </RecordContainer>
        </>
      )
    }
    view = await render(<Kept />)
    expect(panels()).toHaveLength(0)
    await openRow(tasks[0].title)
    expect(panels()[0].contains(document.activeElement)).toBe(true)
    await key(document.activeElement!, 'Escape')
    await flush()
    expect(panels()).toHaveLength(0)
    expect(document.activeElement).toBe(row(tasks[0].title))
  })

  it('a panel playing its exit is inert, so Tab cannot reach it', async () => {
    exitAnimates()
    function Kept() {
      const [open, setOpen] = useState(false)
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>{tasks[0].title}</button>
          <RecordContainer mode="panel" title={tasks[0].title} open={open} onClose={() => setOpen(false)}>
            <h2>{tasks[0].title}</h2>
          </RecordContainer>
        </>
      )
    }
    view = await render(<Kept />)
    await openRow(tasks[0].title)
    expect(panels()[0].hasAttribute('inert')).toBe(false)
    await click(getByRole('button', { name: 'Paneli kapat (Esc)' }))
    await flush()
    expect(panels()).toHaveLength(1)
    expect(panels()[0].getAttribute('data-state')).toBe('closed')
    expect(panels()[0].hasAttribute('inert')).toBe(true)
    expect(document.activeElement).toBe(row(tasks[0].title))
  })

  it('focus goes to returnFocus when the opening row is gone, and a re-render never pulls focus out', async () => {
    function Deleting() {
      const [rows, setRows] = useState(tasks)
      const [openId, setOpenId] = useState<string | null>(null)
      const [, setTick] = useState(0)
      return (
        <>
          <main><h1 tabIndex={-1}>Görevler</h1>{rows.map((task) => <button key={task.id} type="button" onClick={() => setOpenId(task.id)}>{task.title}</button>)}</main>
          {openId && (
            <RecordContainer mode="panel" title="Kayıt" recordKey={openId} onClose={() => setOpenId(null)} returnFocus={() => document.querySelector('h1')}>
              <h2>Kayıt</h2>
              <button type="button" onClick={() => setTick((n) => n + 1)}>Yenile</button>
              <button type="button" onClick={() => { setRows((all) => all.filter((task) => task.id !== openId)); setOpenId(null) }}>Görevi sil</button>
            </RecordContainer>
          )}
        </>
      )
    }
    view = await render(<Deleting />)
    await openRow(tasks[0].title)
    const refresh = getByRole('button', { name: 'Yenile' })
    refresh.focus()
    await click(refresh)
    expect(document.activeElement).toBe(refresh)

    const remove = getByRole('button', { name: 'Görevi sil' })
    remove.focus()
    await click(remove)
    await flush()
    expect(document.activeElement).toBe(document.querySelector('h1'))
  })

  it('under StrictMode a record opened by a deep link keeps focus inside, and a real close still gives it back', async () => {
    function Deep() {
      const [open, setOpen] = useState(true)
      return (
        <>
          <main><h1 tabIndex={-1}>Görevler</h1></main>
          <RecordContainer mode="panel" open={open} title="Kayıt" recordKey="t1" onClose={() => setOpen(false)}>
            <h2>Kayıt</h2>
          </RecordContainer>
        </>
      )
    }
    view = await render(<StrictMode><Deep /></StrictMode>)
    await flush()
    expect(panels()[0].contains(document.activeElement)).toBe(true)

    await key(document.activeElement!, 'Escape')
    await flush()
    expect(document.activeElement).toBe(document.querySelector('h1'))
  })

  // Phone (ADR-0013 madde 4): a record page shows its way back in the top bar's middle, where list pages show their title.
  it('puts a record page\'s way back in the phone bar', async () => {
    view = await render(
      <RecordContainer mode="page" backHref="/tasks" backLabel="Görevler">
        <h1>{tasks[0].title}</h1>
      </RecordContainer>,
    )
    const back = [...document.querySelectorAll('a')].find((a) => a.textContent === 'Görevler')!
    expect(back.className).toContain('max-lg:fixed')
  })

  // ADR-0006 madde 8, DESIGN.md "Entity link": the way back often carries a person's or a task's name ("‹ Can Öztürk"),
  // and names are ink; cyan stays for the main button, the selected nav item, the focus card and links inside prose.
  it('writes the way back in ink, not the department colour', async () => {
    view = await render(
      <RecordContainer mode="page" backHref="/people/u-can" backLabel="Can Öztürk">
        <h1>{tasks[0].title}</h1>
      </RecordContainer>,
    )
    const back = [...document.querySelectorAll('a')].find((a) => a.textContent === 'Can Öztürk')!
    expect(back.className.split(' ')).toContain('text-ink')
    expect(back.className).not.toMatch(/text-dept/)
  })

  it('skips the open animation when the page loaded with the record open, and plays it after a press', async () => {
    vi.stubGlobal('navigator', { ...navigator, userActivation: { hasBeenActive: false, isActive: false } })
    view = await render(
      <RecordContainer mode="page" backHref="/tasks" backLabel="Görevler">
        <h1>{tasks[0].title}</h1>
      </RecordContainer>,
    )
    expect(document.querySelector('[data-part="record-page"]')?.hasAttribute('data-instant')).toBe(true)
    await view.unmount()

    vi.stubGlobal('navigator', { ...navigator, userActivation: { hasBeenActive: true, isActive: true } })
    view = await render(<Harness />)
    await openRow(tasks[0].title)
    expect(panels()[0].hasAttribute('data-instant')).toBe(false)
  })

  it('a panel that loaded open slides in when it is opened again', async () => {
    vi.stubGlobal('navigator', { ...navigator, userActivation: { hasBeenActive: false, isActive: false } })
    function Loaded() {
      const [open, setOpen] = useState(true)
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>{tasks[0].title}</button>
          <RecordContainer mode="panel" title={tasks[0].title} open={open} onClose={() => setOpen(false)}>
            <h2>{tasks[0].title}</h2>
          </RecordContainer>
        </>
      )
    }
    view = await render(<Loaded />)
    expect(panels()[0].hasAttribute('data-instant')).toBe(true)
    await click(getByRole('button', { name: 'Paneli kapat (Esc)' }))
    await flush()
    expect(panels()).toHaveLength(0)

    vi.stubGlobal('navigator', { ...navigator, userActivation: { hasBeenActive: true, isActive: true } })
    await openRow(tasks[0].title)
    expect(panels()[0].hasAttribute('data-instant')).toBe(false)
  })

  it('page mode renders a back link with the list name', async () => {
    view = await render(
      <RecordContainer mode="page" backHref="/tasks" backLabel="Görevler">
        <h1>{tasks[0].title}</h1>
      </RecordContainer>,
    )
    const back = getByRole('link', { name: 'Görevler' })
    expect(back.getAttribute('href')).toBe('/tasks')
    expect(panels()).toHaveLength(0)
  })

  it('page mode back goes to the list at the start of the exit', async () => {
    exitAnimates()
    view = await render(
      <RecordContainer mode="page" backHref="/tasks" backLabel="Görevler">
        <h1>{tasks[0].title}</h1>
      </RecordContainer>,
    )
    await click(getByRole('link', { name: 'Görevler' }))
    expect(nav.push).toHaveBeenCalledWith('/tasks')
    expect(nav.back).not.toHaveBeenCalled()
    expect(document.querySelector('[data-part="record-page"]')?.getAttribute('data-state')).toBe('closed')
  })

  it('page mode back returns through history when the list is the previous page', async () => {
    // The screen test harness unmounts this view itself.
    await renderArrived(
      <RecordContainer mode="page" backHref="/tasks" backLabel="Görevler">
        <h1>{tasks[0].title}</h1>
      </RecordContainer>,
      { path: '/tasks/t1', from: '/tasks' },
    )
    await click(getByRole('link', { name: 'Görevler' }))
    expect(nav.back).toHaveBeenCalledTimes(1)
    expect(nav.push).not.toHaveBeenCalled()
  })

  it('page mode stays on screen when the navigation fails', async () => {
    exitAnimates()
    nav.push.mockImplementation(() => { throw new Error('offline') })
    view = await render(
      <RecordContainer mode="page" backHref="/tasks" backLabel="Görevler">
        <h1>{tasks[0].title}</h1>
      </RecordContainer>,
    )
    await click(getByRole('link', { name: 'Görevler' }))
    await flush()
    expect(document.querySelector('[data-part="record-page"]')?.getAttribute('data-state')).toBe('open')
  })

  // jsdom has no layout: these pin the CSS contract that globals.css (keyboard, short screen) and the touch rule act on.
  it('the desktop Peek floats as one surface: no hard-coded edges, no square side line', async () => {
    view = await render(<Harness />)
    await openRow(tasks[0].title)
    const panel = getByRole('complementary', { name: panelName(tasks[0].title) })
    const classes = panel.className.split(/\s+/)
    expect(classes).toContain('lg:surface-float')
    for (const old of ['top-12', 'right-0', 'bottom-0', 'border-l']) expect(classes).not.toContain(old)
    expect(panel.querySelector('div')!.className).toContain('h-(--panel-head)')
  })

  it('page mode action bar sits inside the desktop panel, not fixed to the screen edge', async () => {
    view = await render(
      <RecordContainer mode="page" backHref="/tasks" backLabel="Görevler" footer={<button type="button">Reddet</button>}>
        <h1>{tasks[0].title}</h1>
      </RecordContainer>,
    )
    const classes = document.querySelector<HTMLElement>('[data-part="record-footer"]')!.className.split(/\s+/)
    expect(classes).toContain('lg:sticky')
    expect(classes).toContain('lg:bottom-0')
    expect(classes).toContain('lg:-mx-8')
    for (const old of ['lg:left-60', 'lg:fixed']) expect(classes).not.toContain(old)
  })

  it('page mode action bar stands on the tab bar space plus the keyboard, and pads the home indicator itself when alone', async () => {
    view = await render(
      <RecordContainer mode="page" backHref="/tasks" backLabel="Görevler" footer={<button type="button">Reddet</button>}>
        <h1>{tasks[0].title}</h1>
      </RecordContainer>,
    )
    const footer = document.querySelector<HTMLElement>('[data-part="record-footer"]')!
    expect(footer.className).toContain('bottom-[calc(var(--phone-tabs-space)+var(--keyboard-inset))]')
    expect(footer.className).toContain('var(--phone-footer-safe)')
  })

  it('back link and panel close keep a 44 px target with any touch pointer; only a mouse-only desktop shrinks them', async () => {
    view = await render(<Harness />)
    await openRow(tasks[0].title)
    const close = getByRole('button', { name: 'Paneli kapat (Esc)' })
    expect(close.className).toContain('any-pointer-coarse:size-11')
    await view.unmount()
    view = await render(
      <RecordContainer mode="page" backHref="/tasks" backLabel="Görevler"><h1>{tasks[0].title}</h1></RecordContainer>,
    )
    const back = getByRole('link', { name: 'Görevler' })
    expect(back.className).toContain('min-h-11')
    expect(back.className).not.toMatch(/(^|\s)lg:min-h-8/)
    expect(back.className).toContain('lg:not-any-pointer-coarse:min-h-8')
  })
})
