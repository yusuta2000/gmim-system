import { act } from 'react'
import { afterEach, vi } from 'vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { PortalContextProvider } from '@/components/app-shell/portal-context'
import type { PortalSessionUser } from '@/lib/auth/session-repository'
import { click, flush, render, type Rendered } from '@/test/render'
import { nav, toast } from '@/test/nav-state'

export { click, flush, nav, toast }
export type Role = 'user' | 'admin' | 'baskan' | 'dekan'

// What a screen test needs: the signed-in person, the address, and a fake server (`mockApi`).
export type ApiCall = { method: string; path: string; query: URLSearchParams; body: unknown }
type Handler = unknown | ((call: ApiCall) => unknown)
export const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status })

export const calls: ApiCall[] = []
export const sent = (method: string, path: string) => calls.filter((call) => call.method === method && call.path === path)

// Keys are "METHOD /api/path". A handler returns the JSON body, or a `Response` (e.g. `json(body, 409)`) to choose the status.
export function mockApi(routes: Record<string, Handler>) {
  vi.stubGlobal('fetch', vi.fn(async (input: string | URL, init?: RequestInit) => {
    const url = new URL(String(input), 'http://localhost')
    const method = (init?.method ?? 'GET').toUpperCase()
    let body: unknown = init?.body
    if (typeof body === 'string') { try { body = JSON.parse(body) } catch { /* keep text */ } }
    const call: ApiCall = { method, path: url.pathname, query: url.searchParams, body }
    calls.push(call)
    const handler = routes[`${method} ${url.pathname}`]
    if (handler === undefined) return json({ error: 'NOT_FOUND', message: `No test route for ${method} ${url.pathname}` }, 404)
    const result = typeof handler === 'function' ? (handler as (c: ApiCall) => unknown)(call) : handler
    const settled = await result
    return settled instanceof Response ? settled : json(settled)
  }))
}

export function userOf(role: Role, department: 'GMIM' | 'DUIM' = 'GMIM'): PortalSessionUser {
  const names: Record<Role, string> = { user: 'Can Öztürk', admin: 'Zeynep Arslan', baskan: 'Bölüm Başkanı', dekan: 'Özcan Dekan' }
  return { id: `${role}-1`, name: names[role], role, department } as PortalSessionUser
}

const open: Rendered[] = []
afterEach(async () => {
  for (const view of open.splice(0)) await view.unmount()
  calls.length = 0
  for (const fn of [nav.replace, nav.push, nav.refresh, ...Object.values(toast)]) fn.mockReset()
  nav.pathname = '/'
  nav.search = ''
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

export async function renderScreen(ui: React.ReactElement, options: { role?: Role; department?: 'GMIM' | 'DUIM'; path?: string; search?: string; settle?: number } = {}) {
  const { role = 'user', department = 'GMIM', path = '/', search = '', settle = 3 } = options
  nav.pathname = path
  nav.search = search
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })
  const view = await render(
    <QueryClientProvider client={client}><PortalContextProvider user={userOf(role, department)}>{ui}</PortalContextProvider></QueryClientProvider>,
  )
  open.push(view)
  for (let i = 0; i < settle; i++) await flush()
  return view
}

// Dialogs render in a portal on the body, so queries go through the whole document.
export const pageText = () => document.body.textContent ?? ''
const all = <T extends Element>(selector: string) => [...document.body.querySelectorAll<T>(selector)]
export const buttons = () => all<HTMLButtonElement>('button')
export const links = () => all<HTMLAnchorElement>('a')
export const labelOf = (el: Element) => el.getAttribute('aria-label') ?? el.textContent?.trim() ?? ''
export const findButton = (label: string | RegExp) => buttons().find((b) => (typeof label === 'string' ? labelOf(b) === label : label.test(labelOf(b))))
export const findLink = (label: string | RegExp) => links().find((a) => (typeof label === 'string' ? labelOf(a) === label : label.test(labelOf(a))))
export const headings = () => all('h1, h2, h3').map((h) => h.textContent?.trim() ?? '')
export const alerts = () => all('[role="alert"]').map((a) => a.textContent?.trim() ?? '')
export const status = () => all('[role="status"]')
export function byLabel<T extends HTMLElement = HTMLInputElement>(label: string): T {
  const target = all<HTMLLabelElement>('label').find((l) => l.textContent?.replace(/\s*\*$/, '').trim() === label)
  const control = target?.htmlFor ? document.getElementById(target.htmlFor) : null
  const named = control ?? all<HTMLElement>(`[aria-label="${label}"]`)[0]
  if (!named) throw new Error(`No control labelled "${label}"`)
  return named as T
}

export async function fill(control: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement, value: string) {
  const proto = control instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : control instanceof HTMLSelectElement ? HTMLSelectElement.prototype : HTMLInputElement.prototype
  const setter = Object.getOwnPropertyDescriptor(proto, 'value')!.set!
  await act(async () => {
    setter.call(control, value)
    control.dispatchEvent(new Event(control instanceof HTMLSelectElement ? 'change' : 'input', { bubbles: true }))
  })
}

export async function press(label: string | RegExp) {
  const target = findButton(label)
  if (!target) throw new Error(`No button "${String(label)}"; buttons: ${buttons().map(labelOf).join(' | ')}`)
  await click(target)
  await flush()
  await flush()
}
