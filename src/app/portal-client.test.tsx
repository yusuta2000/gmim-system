import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const push = vi.fn()
vi.mock('next/navigation', () => ({ useRouter: () => ({ push, refresh: vi.fn() }) }))

import PortalClient from '@/app/portal-client'
import { flush, render, submit, type, type Rendered } from '@/test/render'

let view: Rendered
const fetchMock = vi.fn()

async function openLoginAndSubmit() {
  localStorage.setItem('gmim_selected_dept', 'GMIM')
  view = await render(<PortalClient />)
  await type(view.container.querySelector('#login-email') as HTMLInputElement, 'kisi@example.test')
  await type(view.container.querySelector('#login-password') as HTMLInputElement, 'yanlis')
  await submit(view.container.querySelector('form') as HTMLFormElement)
  await flush()
}

function memoryStorage() {
  const data = new Map<string, string>()
  return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v), removeItem: (k: string) => void data.delete(k), clear: () => data.clear() }
}

beforeEach(() => { vi.stubGlobal('fetch', fetchMock); vi.stubGlobal('localStorage', memoryStorage()) })
afterEach(async () => { await view?.unmount(); fetchMock.mockReset(); vi.unstubAllGlobals() })

describe('login form', () => {
  it('shows the server error under the password field when login fails', async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ error: 'E-posta veya şifre hatalı' }), { status: 401 }))
    await openLoginAndSubmit()
    const alert = view.container.querySelector('form [role="alert"]')
    expect(alert?.textContent).toBe('E-posta veya şifre hatalı')
    const password = view.container.querySelector('#login-password') as HTMLInputElement
    expect(password.getAttribute('aria-invalid')).toBe('true')
    expect(password.getAttribute('aria-describedby')).toBe(alert?.id)
  })

  it('shows a Turkish message when the response is not JSON', async () => {
    fetchMock.mockResolvedValue(new Response('<html>Gateway Timeout</html>', { status: 504 }))
    await openLoginAndSubmit()
    expect(view.container.querySelector('form [role="alert"]')?.textContent).toBe('Sunucuya ulaşılamadı. Biraz sonra yeniden deneyin.')
  })

  it('shows no error before a failed attempt', async () => {
    localStorage.setItem('gmim_selected_dept', 'GMIM')
    view = await render(<PortalClient />)
    expect(view.container.querySelector('[role="alert"]')).toBeNull()
    expect((view.container.querySelector('#login-password') as HTMLInputElement).hasAttribute('aria-invalid')).toBe(false)
  })
})

describe('return after login', () => {
  function loginOk(role: string) {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ user: { id: 'u', role } }), { status: 200 }))
  }

  async function login(next?: string) {
    localStorage.setItem('gmim_selected_dept', 'GMIM')
    view = await render(<PortalClient next={next} />)
    await type(view.container.querySelector('#login-email') as HTMLInputElement, 'kisi@example.test')
    await type(view.container.querySelector('#login-password') as HTMLInputElement, 'dogru')
    await submit(view.container.querySelector('form') as HTMLFormElement)
    await flush()
  }

  beforeEach(() => push.mockReset())

  it('goes to next after login when next is an internal path', async () => {
    loginOk('user')
    await login('/tasks/task-1?department=GMIM')
    expect(push).toHaveBeenCalledWith('/tasks/task-1?department=GMIM')
  })

  it('ignores next values that leave the site', async () => {
    for (const next of ['https://dis.example', '//dis.example', '/\\dis.example']) {
      push.mockReset()
      loginOk('user')
      await login(next)
      expect(push).toHaveBeenCalledWith('/dashboard')
      await view.unmount()
    }
  })

  it('sends every role to /dashboard when next is missing', async () => {
    for (const role of ['user', 'admin', 'baskan', 'dekan']) {
      push.mockReset()
      loginOk(role)
      await login()
      expect(push).toHaveBeenCalledWith('/dashboard')
      await view.unmount()
    }
  })

  it('preselects the department carried in next', async () => {
    view = await render(<PortalClient next="/tasks/task-1?department=DUIM" />)
    expect(view.container.querySelector('#login-email')).not.toBeNull()
    expect(view.container.querySelector('main')?.getAttribute('data-department')).toBe('DUIM')
    loginOk('user')
    await type(view.container.querySelector('#login-email') as HTMLInputElement, 'kisi@example.test')
    await type(view.container.querySelector('#login-password') as HTMLInputElement, 'dogru')
    await submit(view.container.querySelector('form') as HTMLFormElement)
    await flush()
    expect(JSON.parse(fetchMock.mock.calls[0][1].body).department).toBe('DUIM')
  })
})
