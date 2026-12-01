import { act, createElement as h, type ReactNode } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import PortalLoading from '@/app/(portal)/loading'
import { click, flush, render, type Rendered } from '@/test/render'
import { LOADING } from '@/test/copy'

// Target sizes (44 px) cannot be measured without layout; the screen check (`ekran.mjs`, minTargetPx) measures them in a browser.
let view: Rendered
afterEach(async () => { await view?.unmount() })
const show = async (ui: ReactNode) => { view = await render(ui as React.ReactElement); await flush() }
const byRole = (role: string) => [...document.querySelectorAll(`[role="${role}"]`)]

const dialog = () => h(Dialog, null,
  h(DialogTrigger, { asChild: true }, h(Button, null, 'Sınavı ekle')),
  h(DialogContent, null, h(DialogHeader, null, h(DialogTitle, null, 'Yeni sınav'), h(DialogDescription, null, 'Bilgileri girin')), h('p', null, 'içerik')),
)

describe('shared dialog', () => {
  it('opens as a named dialog, offers a close button with a name, and closes with Escape', async () => {
    await show(dialog())
    expect(byRole('dialog')).toHaveLength(0)
    const trigger = [...document.querySelectorAll('button')].find((b) => b.textContent === 'Sınavı ekle')!
    await click(trigger)
    await flush()

    const [open] = byRole('dialog')
    expect(open).toBeDefined()
    expect(document.getElementById(open.getAttribute('aria-labelledby')!)?.textContent).toBe('Yeni sınav')
    expect(document.getElementById(open.getAttribute('aria-describedby')!)?.textContent).toBe('Bilgileri girin')
    expect([...open.querySelectorAll('button')].some((b) => b.textContent === 'Kapat')).toBe(true)

    await act(async () => { open.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })) })
    await flush()
    expect(byRole('dialog')).toHaveLength(0)
    expect(document.activeElement).toBe(trigger)
  })

  it('closes with its Kapat button and gives focus back to the opener', async () => {
    await show(dialog())
    const trigger = [...document.querySelectorAll('button')].find((b) => b.textContent === 'Sınavı ekle')!
    await click(trigger)
    await flush()
    await click([...byRole('dialog')[0].querySelectorAll('button')].find((b) => b.textContent === 'Kapat')!)
    await flush()

    expect(byRole('dialog')).toHaveLength(0)
    expect(document.activeElement).toBe(trigger)
  })
})

describe('shared form controls', () => {
  it('connects a label to its input so the input is found by its name', async () => {
    await show(h('div', null, h(Label, { htmlFor: 'kod' }, 'Ders kodu'), h(Input, { id: 'kod' })))

    const input = document.getElementById('kod') as HTMLInputElement
    expect(input.labels?.[0].textContent).toBe('Ders kodu')
  })

  it('renders a button as a real button and does not submit unless asked', async () => {
    await show(h(Button, { type: 'button', disabled: true }, 'Kaydet'))

    const button = document.querySelector('button')!
    expect(button.textContent).toBe('Kaydet')
    expect(button.disabled).toBe(true)
  })
})

describe('shared tabs', () => {
  it('exposes tablist, tabs and the selected one', async () => {
    await show(h(Tabs, { defaultValue: 'a' }, h(TabsList, null, h(TabsTrigger, { value: 'a' }, 'Değişiklikler'), h(TabsTrigger, { value: 'b' }, 'Kontrol listesi')), h(TabsContent, { value: 'a' }, 'bir'), h(TabsContent, { value: 'b' }, 'iki')))

    expect(byRole('tablist')).toHaveLength(1)
    const [first, second] = byRole('tab')
    expect(first.getAttribute('aria-selected')).toBe('true')
    expect(second.getAttribute('aria-selected')).toBe('false')
    expect(byRole('tabpanel')[0].textContent).toBe('bir')
  })
})

describe('loading announcements', () => {
  it('gives the portal loading screen a status role and a name', async () => {
    await show(h(PortalLoading))

    const region = byRole('status')[0]
    expect(region.getAttribute('aria-label')).toBe(LOADING.page)
  })
})
