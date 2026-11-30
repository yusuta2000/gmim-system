import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

const portal = { user: { id: 'admin-1', name: 'Zeynep Arslan', role: 'admin', department: 'GMIM' }, department: 'GMIM' }
vi.mock('@/components/app-shell/portal-context', () => ({ usePortalContext: () => portal, portalHref: (href: string) => href }))
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }))

import { PeopleScreen } from '@/features/people/components/people-screen'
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

// The account buttons on one person's card, by the name in its title.
function accountButtons(name: string) {
  const card = [...view.container.querySelectorAll('h3, [data-slot="card-title"], div')].find((el) => el.textContent === name)?.closest('[data-slot="card"]')
  expect(card, name).toBeTruthy()
  return [...card!.querySelectorAll('button')].map((b) => b.textContent?.trim()).filter((label) => label === 'Pasif yap' || label === 'Parola sıfırla')
}

describe('people screen account buttons (ADR-0002 addendum 2026-12-01)', () => {
  it('shows a Temsilci the password and passive buttons only for Ar.Gör accounts', async () => {
    await show('admin')
    expect(accountButtons('Ada Yılmaz')).toEqual(['Pasif yap', 'Parola sıfırla'])
    for (const name of ['Özcan Dekan', 'Bölüm Başkanı', 'Zeynep Arslan', 'İkinci Temsilci']) expect(accountButtons(name)).toEqual([])
  })

  it('shows the Bölüm Başkanı the buttons for Temsilci and Ar.Gör accounts', async () => {
    await show('baskan')
    for (const name of ['Zeynep Arslan', 'İkinci Temsilci', 'Ada Yılmaz']) expect(accountButtons(name)).toEqual(['Pasif yap', 'Parola sıfırla'])
    for (const name of ['Özcan Dekan', 'Bölüm Başkanı']) expect(accountButtons(name)).toEqual([])
  })

  // Dekan and Başkan cards sit in their own section without account buttons, for every viewer.
  it('shows the Dekan the buttons for every Temsilci and Ar.Gör account', async () => {
    await show('dekan')
    for (const name of ['Zeynep Arslan', 'İkinci Temsilci', 'Ada Yılmaz']) expect(accountButtons(name)).toEqual(['Pasif yap', 'Parola sıfırla'])
    for (const name of ['Özcan Dekan', 'Bölüm Başkanı']) expect(accountButtons(name)).toEqual([])
  })
})
