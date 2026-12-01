import { act, useState } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { RecordContainer } from '@/components/design-system/record-container'
import { click, flush, render, type Rendered } from '@/test/render'
import { getByRole, nav, queryAllByRole } from '@/test/screen'

let view: Rendered
afterEach(async () => { await view?.unmount() })

// Canvas M 02: the task list stays on the left, the record opens in the Peek panel on the right.
const tasks = [
  { id: 't1', title: 'MÜDEK öz değerlendirme raporu tablo girişi' },
  { id: 't2', title: 'Staj defteri ön kontrolü, üçüncü grup' },
]

function Harness() {
  const [openId, setOpenId] = useState<string | null>(null)
  const open = tasks.find((task) => task.id === openId)
  return (
    <>
      <main>
        <h1>Görevler</h1>
        <ul>
          {tasks.map((task) => (
            <li key={task.id}><button type="button" onClick={() => setOpenId(task.id)}>{task.title}</button></li>
          ))}
        </ul>
      </main>
      {open && (
        <RecordContainer mode="panel" recordKey={open.id} onClose={() => setOpenId(null)}>
          <h2>{open.title}</h2>
          <p>Teslim 27 Kasım 2026 Cuma</p>
        </RecordContainer>
      )}
    </>
  )
}

const row = (title: string) => getByRole('button', { name: title })

async function key(target: Element, k: string) {
  await act(async () => { target.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true })) })
}

async function openRow(title: string) {
  row(title).focus()
  await click(row(title))
  await flush()
}

describe('RecordContainer', () => {
  it('panel mode keeps the list usable and moves focus into the panel', async () => {
    view = await render(<Harness />)
    await openRow(tasks[0].title)

    const panel = getByRole('complementary', { name: 'Kayıt' })
    expect(panel.getAttribute('aria-modal')).toBeNull()
    expect(panel.contains(document.activeElement)).toBe(true)
    expect(document.activeElement?.textContent).toBe(tasks[0].title)

    // The list behind is not hidden from anyone and still answers a press: the next row replaces the record.
    const list = document.querySelector('main')!
    expect(list.closest('[inert], [aria-hidden="true"]')).toBeNull()
    await openRow(tasks[1].title)
    expect(getByRole('complementary', { name: 'Kayıt' }).textContent).toContain(tasks[1].title)
    expect(document.activeElement?.textContent).toBe(tasks[1].title)
    expect(getByRole('complementary', { name: 'Kayıt' }).contains(document.activeElement)).toBe(true)
  })

  it('Escape closes the panel and focus returns to the opening row', async () => {
    view = await render(<Harness />)
    await openRow(tasks[1].title)
    expect(getByRole('complementary', { name: 'Kayıt' }).contains(document.activeElement)).toBe(true)

    await key(document.activeElement!, 'Escape')
    await flush()
    expect(queryAllByRole('complementary')).toHaveLength(0)
    expect(document.activeElement).toBe(row(tasks[1].title))
  })

  it('the close button closes the panel', async () => {
    view = await render(<Harness />)
    await openRow(tasks[0].title)
    await click(getByRole('button', { name: 'Paneli kapat (Esc)' }))
    await flush()
    expect(queryAllByRole('complementary')).toHaveLength(0)
    expect(document.activeElement).toBe(row(tasks[0].title))
  })

  it('open={false} closes the panel it keeps drawing and returns focus', async () => {
    function Kept() {
      const [open, setOpen] = useState(false)
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>{tasks[0].title}</button>
          <RecordContainer mode="panel" open={open} onClose={() => setOpen(false)}>
            <h2>{tasks[0].title}</h2>
          </RecordContainer>
        </>
      )
    }
    view = await render(<Kept />)
    expect(queryAllByRole('complementary')).toHaveLength(0)
    await openRow(tasks[0].title)
    expect(getByRole('complementary', { name: 'Kayıt' }).contains(document.activeElement)).toBe(true)
    await key(document.activeElement!, 'Escape')
    await flush()
    expect(queryAllByRole('complementary')).toHaveLength(0)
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
            <RecordContainer mode="panel" recordKey={openId} onClose={() => setOpenId(null)} returnFocus={() => document.querySelector('h1')}>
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

  it('page mode renders a back link with the list name', async () => {
    view = await render(
      <RecordContainer mode="page" backHref="/tasks" backLabel="Görevler">
        <h1>MÜDEK öz değerlendirme raporu tablo girişi</h1>
      </RecordContainer>,
    )
    const back = getByRole('link', { name: 'Görevler' })
    expect(back.getAttribute('href')).toBe('/tasks')
    expect(queryAllByRole('complementary')).toHaveLength(0)
  })

  it('page mode back press returns to the list', async () => {
    view = await render(
      <RecordContainer mode="page" backHref="/tasks" backLabel="Görevler">
        <h1>MÜDEK öz değerlendirme raporu tablo girişi</h1>
      </RecordContainer>,
    )
    await click(getByRole('link', { name: 'Görevler' }))
    await flush()
    expect(nav.push).toHaveBeenCalledWith('/tasks')
  })
})
