import { act } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Menu } from '@/components/design-system/menu'
import { flush, render, type Rendered } from '@/test/render'
import { getByRole, queryAllByRole } from '@/test/screen'

let view: Rendered
afterEach(async () => { await view?.unmount() })

async function key(target: Element, k: string) {
  await act(async () => {
    target.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }))
  })
  await flush()
}

const items = (onSelect = vi.fn()) => [
  { label: 'Hesap', href: '/account' },
  'separator' as const,
  { label: 'Şifre değiştir', onSelect },
  { label: 'Çıkış yap', onSelect: () => undefined },
]

const trigger = () => getByRole('button', { name: 'Hesap menüsü: Zeynep Arslan' })

describe('Menu', () => {
  it('opens with Enter, moves with arrows, closes with Escape', async () => {
    view = await render(<Menu trigger={<button type="button" aria-label="Hesap menüsü: Zeynep Arslan">ZA</button>} items={items()} />)
    trigger().focus()
    await key(trigger(), 'Enter')

    const menu = getByRole('menu')
    const entries = queryAllByRole('menuitem', { within: menu })
    expect(menu.className).toContain('surface-float')
    expect(entries.map((e) => e.textContent)).toEqual(['Hesap', 'Şifre değiştir', 'Çıkış yap'])
    expect(document.activeElement).toBe(entries[0])

    await key(document.activeElement!, 'ArrowDown')
    expect(document.activeElement).toBe(entries[1])
    await key(document.activeElement!, 'ArrowUp')
    expect(document.activeElement).toBe(entries[0])

    await key(document.activeElement!, 'Escape')
    expect(queryAllByRole('menu')).toHaveLength(0)
    expect(document.activeElement).toBe(trigger())
  })

  it('lines up with the trigger start when asked (the account menu at the left of the sidebar)', async () => {
    view = await render(<Menu align="start" trigger={<button type="button" aria-label="Hesap menüsü: Zeynep Arslan">ZA</button>} items={items()} />)
    trigger().focus()
    await key(trigger(), 'Enter')
    expect(getByRole('menu').getAttribute('data-align')).toBe('start')
  })

  it('runs the chosen item and links the ones with an address', async () => {
    const onSelect = vi.fn()
    view = await render(<Menu trigger={<button type="button" aria-label="Hesap menüsü: Zeynep Arslan">ZA</button>} items={items(onSelect)} />)
    trigger().focus()
    await key(trigger(), 'Enter')
    expect(getByRole('menuitem', { name: 'Hesap' }).getAttribute('href')).toBe('/account')

    await key(document.activeElement!, 'ArrowDown')
    await key(document.activeElement!, 'Enter')
    expect(onSelect).toHaveBeenCalledTimes(1)
    expect(queryAllByRole('menu')).toHaveLength(0)
  })

  it('downloads a file through a plain link, never a prefetching route link', async () => {
    view = await render(<Menu trigger={<button type="button">İndir</button>} items={[{ label: 'Sıralamayı Excel olarak indir', href: '/api/export-excel?type=ranking', download: true }]} />)
    const button = getByRole('button', { name: 'İndir' })
    button.focus()
    await key(button, 'Enter')
    const link = getByRole('menuitem', { name: 'Sıralamayı Excel olarak indir' })
    expect(link.getAttribute('href')).toBe('/api/export-excel?type=ranking')
    expect(link.hasAttribute('download')).toBe(true)
  })

  it('renders an optional heading label above the menu items', async () => {
    view = await render(
      <Menu
        title="Emre Aydın, 8 Ara"
        trigger={<button type="button">Ekle</button>}
        items={[
          { key: 'task', label: 'Görev oluştur', onSelect: () => undefined },
          { key: 'exam', label: 'Sınav ekle', onSelect: () => undefined },
        ]}
      />,
    )
    const button = getByRole('button', { name: 'Ekle' })
    button.focus()
    await key(button, 'Enter')

    const menu = getByRole('menu')
    const heading = menu.querySelector('[data-slot="menu-title"]')
    expect(heading?.textContent).toBe('Emre Aydın, 8 Ara')
    expect(queryAllByRole('menuitem', { within: menu }).map((el) => el.textContent)).toEqual(['Görev oluştur', 'Sınav ekle'])
  })
})
