import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

const portal = { user: { id: 'admin-1', name: 'Zeynep Arslan', role: 'admin', department: 'GMIM' }, department: 'GMIM' }
vi.mock('@/components/app-shell/portal-context', () => ({ usePortalContext: () => portal, useOptionalPortalContext: () => portal, portalHref: (href: string) => href }))
vi.mock('next/navigation', () => ({ usePathname: () => '/people', useSearchParams: () => new URLSearchParams(), useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn() }) }))

import { PeopleScreen } from '@/features/people/components/people-screen'
import { act } from 'react'
import { flush, render, type Rendered } from '@/test/render'

const person = (id: string, name: string, role: string) => ({ id, name, email: `${id}@example.test`, faculty: 'DZ', department: 'GMIM', role, isActive: true, permanentDuties: [] })
const people = [
  person('dekan', 'Özcan Dekan', 'dekan'),
  person('baskan-1', 'Bölüm Başkanı', 'baskan'),
  person('admin-1', 'Zeynep Arslan', 'admin'),
  person('admin-2', 'İkinci Temsilci', 'admin'),
  person('user-1', 'Ada Yılmaz', 'user'),
]

let view: Rendered
beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify(people), { status: 200 })))
})
afterEach(async () => { await view?.unmount(); vi.unstubAllGlobals() })

async function show(role: string) {
  portal.user = { ...portal.user, role }
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  view = await render(<QueryClientProvider client={client}><PeopleScreen /></QueryClientProvider>)
  await flush()
  await flush()
}

// The account actions in one person's "⋯" menu (none when the row has no menu), opened from the keyboard.
async function accountButtons(name: string, labels = ['Pasife al', 'Parola sıfırla']) {
  const trigger = [...document.querySelectorAll('button')].find((b) => b.getAttribute('aria-label') === `${name} için işlemler`)
  if (!trigger) return []
  trigger.focus()
  await act(async () => { trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })) })
  await flush()
  const entries = [...document.querySelectorAll('[role="menuitem"]')].map((item) => item.textContent).filter((label) => labels.includes(label ?? ''))
  await act(async () => { document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })) })
  await flush()
  return entries
}

describe('people screen account buttons (ADR-0002 addendum 2026-12-01)', () => {
  it('shows a Temsilci the password and passive buttons only for Ar.Gör accounts', async () => {
    await show('admin')
    expect(await accountButtons('Ada Yılmaz')).toEqual(['Parola sıfırla', 'Pasife al'])
    for (const name of ['Özcan Dekan', 'Bölüm Başkanı', 'Zeynep Arslan', 'İkinci Temsilci']) expect(await accountButtons(name)).toEqual([])
  })

  it('shows the Bölüm Başkanı the buttons for Temsilci and Ar.Gör accounts', async () => {
    await show('baskan')
    for (const name of ['Zeynep Arslan', 'İkinci Temsilci', 'Ada Yılmaz']) expect(await accountButtons(name)).toEqual(['Parola sıfırla', 'Pasife al'])
    for (const name of ['Özcan Dekan', 'Bölüm Başkanı']) expect(await accountButtons(name)).toEqual([])
  })

  // Dekan and Başkan rows sit in their own section without a menu, for every viewer.
  it('shows the Dekan the buttons for every Temsilci and Ar.Gör account', async () => {
    await show('dekan')
    for (const name of ['Zeynep Arslan', 'İkinci Temsilci', 'Ada Yılmaz']) expect(await accountButtons(name)).toEqual(['Parola sıfırla', 'Pasife al'])
    for (const name of ['Özcan Dekan', 'Bölüm Başkanı']) expect(await accountButtons(name)).toEqual([])
  })

  // Decision 21, loosened 2026-12-03: a Temsilci may demote another Temsilci; password and passive stay rank-bound.
  const roleLabels = ['Temsilci yap', 'Temsilciliği kaldır']
  it('lets a Temsilci promote an Ar.Gör and demote another Temsilci', async () => {
    await show('admin')
    expect(await accountButtons('Ada Yılmaz', roleLabels)).toEqual(['Temsilci yap'])
    expect(await accountButtons('İkinci Temsilci', roleLabels)).toEqual(['Temsilciliği kaldır'])
    expect(await accountButtons('İkinci Temsilci', ['Parola sıfırla', 'Pasife al'])).toEqual([])
  })

  it('lets the Bölüm Başkanı and the Dekan demote a Temsilci', async () => {
    for (const viewer of ['baskan', 'dekan'] as const) {
      await show(viewer)
      expect(await accountButtons('İkinci Temsilci', roleLabels)).toEqual(['Temsilciliği kaldır'])
    }
  })
})
