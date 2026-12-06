import { act, useEffect, useState } from 'react'
import { afterEach, beforeEach, vi } from 'vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { PortalContextProvider } from '@/components/app-shell/portal-context'
import { RecordNavigationSession } from '@/components/entity/record-navigation-context'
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
// Requests no route answered; the test fails afterwards. A test that wants a 404 mocks it explicitly.
const unmatched: string[] = []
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
    if (handler === undefined) {
      unmatched.push(`${method} ${url.pathname}`)
      return json({ error: 'NOT_FOUND', message: `No test route for ${method} ${url.pathname}` }, 404)
    }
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
// A screen test that never called `mockApi` must not reach a real fetch.
beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn(async (input: string | URL) => { unmatched.push(`${String(input)} (no mockApi)`); throw new Error(`fetch ${String(input)} without mockApi`) }))
})
afterEach(async () => {
  for (const view of open.splice(0)) await view.unmount()
  calls.length = 0
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  const missed = unmatched.splice(0)
  if (missed.length) throw new Error(`Requests without a test route: ${missed.join(', ')}`)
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

// renderScreen inside the navigation session, the person having come to `path` from `from`: the session, which
// remembers the address before this one (Hesap, record pages), sees `from` first, then the arrival; the screen renders
// once arrived. The arrival is not a router call, so nav.push and nav.back stay unused.
export async function renderArrived(ui: React.ReactElement, options: Parameters<typeof renderScreen>[1] & { from: string }) {
  const { from, path = '/', search = '', ...rest } = options
  const [fromPath, fromSearch = ''] = from.split('?')
  return renderScreen(<RecordNavigationSession><Arrive at={{ pathname: path, search }}>{ui}</Arrive></RecordNavigationSession>, { ...rest, path: fromPath, search: fromSearch })
}

function moveTo(at: { pathname: string; search: string }) {
  nav.pathname = at.pathname
  nav.search = at.search
}

function Arrive({ at, children }: { at: { pathname: string; search: string }; children: React.ReactNode }) {
  const [arrived, setArrived] = useState(false)
  // After this commit's effects, so the session has recorded `from`.
  useEffect(() => queueMicrotask(() => {
    moveTo(at)
    setArrived(true)
  }), [at])
  return arrived ? children : null
}

// Run the screen router against jsdom's history for flows that cross route boundaries or use Back.
export function useScreenHistory() {
  const [, setAddress] = useState('')
  useEffect(() => {
    const start = nav.search ? `${nav.pathname}?${nav.search}` : nav.pathname
    window.history.replaceState({}, '', start)
    function sync() {
      nav.pathname = window.location.pathname
      nav.search = window.location.search.slice(1)
      setAddress(`${nav.pathname}${window.location.search}`)
    }
    nav.push.mockImplementation((href: string) => { window.history.pushState({}, '', href); sync() })
    nav.replace.mockImplementation((href: string) => { window.history.replaceState({}, '', href); sync() })
    nav.back.mockImplementation(() => window.history.back())
    window.addEventListener('popstate', sync)
    return () => window.removeEventListener('popstate', sync)
  }, [])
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

// Role and name queries over the whole document or one region (`within`), so tests do not depend on tags or nesting.
const TAG_ROLES: Record<string, string> = { button: 'button', li: 'listitem', ul: 'list', ol: 'list', textarea: 'textbox', select: 'combobox', article: 'article', form: 'form', table: 'table', aside: 'complementary' }
function roleOf(el: Element): string | null {
  const explicit = el.getAttribute('role')
  if (explicit) return explicit
  const tag = el.tagName.toLowerCase()
  if (/^h[1-6]$/.test(tag)) return 'heading'
  if (tag === 'a' && el.hasAttribute('href')) return 'link'
  if (tag === 'section') return el.hasAttribute('aria-label') || el.hasAttribute('aria-labelledby') ? 'region' : null
  if (tag === 'input') { const type = (el as HTMLInputElement).type; return type === 'checkbox' ? 'checkbox' : type === 'radio' ? 'radio' : ['button', 'submit', 'hidden', 'file'].includes(type) ? null : 'textbox' }
  return TAG_ROLES[tag] ?? null
}
export function nameOf(el: Element): string {
  // aria-labelledby wins over aria-label (accname 1.2, step 2B before 2C).
  const by = el.getAttribute('aria-labelledby')
  if (by) return by.split(/\s+/).map((id) => document.getElementById(id)?.textContent?.trim() ?? '').join(' ').trim()
  const label = el.getAttribute('aria-label')
  if (label) return label
  const labels = (el as HTMLInputElement).labels
  if (labels?.length) return [...labels].map((l) => l.textContent?.replace(/\s*\*$/, '').trim()).join(' ')
  return el.textContent?.trim() ?? ''
}
type RoleOptions = { name?: string | RegExp; within?: Element | null }
export function queryAllByRole(role: string, options: RoleOptions = {}): HTMLElement[] {
  const root = options.within ?? document.body
  return [...root.querySelectorAll<HTMLElement>('*')].filter((el) => {
    if (roleOf(el) !== role) return false
    if (options.name === undefined) return true
    const name = nameOf(el)
    return typeof options.name === 'string' ? name === options.name : options.name.test(name)
  })
}
export function getByRole(role: string, options: RoleOptions = {}): HTMLElement {
  const found = queryAllByRole(role, options)
  if (found.length !== 1) throw new Error(`Expected one ${role} named ${String(options.name)}, found ${found.length}`)
  return found[0]
}
// An element that carries its own accessible label (a rank, a points figure).
export const labelled = (root: Element, name: string | RegExp) =>
  [...root.querySelectorAll('[aria-label]')].filter((el) => (typeof name === 'string' ? el.getAttribute('aria-label') === name : name.test(el.getAttribute('aria-label')!)))
