import { createElement as h, type ReactNode } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import PortalLoading from '@/app/(portal)/loading'
import { flush, render, type Rendered } from '@/test/render'
import { LOADING } from '@/test/copy'

// Target sizes (44 px) cannot be measured without layout; the screen check (`ekran.mjs`, minTargetPx) measures them in a browser.
let view: Rendered
afterEach(async () => { await view?.unmount() })
const show = async (ui: ReactNode) => { view = await render(ui as React.ReactElement); await flush() }
const byRole = (role: string) => [...document.querySelectorAll(`[role="${role}"]`)]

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
