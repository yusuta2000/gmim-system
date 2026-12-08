import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const push = vi.fn()
vi.mock('next/navigation', () => ({ useRouter: () => ({ push, refresh: vi.fn() }) }))

import { act } from 'react'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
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

  it('keeps Giriş yap pressable when empty and names the missing field instead (AB2)', async () => {
    view = await render(<PortalClient department="GMIM" />)
    const button = view.container.querySelector('button[type="submit"]') as HTMLButtonElement
    expect(button.disabled).toBe(false)
    await submit(view.container.querySelector('form') as HTMLFormElement)
    await flush()
    expect(fetchMock).not.toHaveBeenCalled()
    const email = view.container.querySelector('#login-email') as HTMLInputElement
    const emailError = view.container.querySelector('#login-email-error')
    expect(emailError?.textContent).toBe('E-posta adresinizi yazın.')
    expect(email.getAttribute('aria-invalid')).toBe('true')
    expect(email.getAttribute('aria-describedby')).toBe('login-email-error')
    expect(document.activeElement).toBe(email)

    await type(email, 'kisi@example.test')
    await submit(view.container.querySelector('form') as HTMLFormElement)
    await flush()
    const password = view.container.querySelector('#login-password') as HTMLInputElement
    expect(view.container.querySelector('#login-email-error')).toBeNull()
    expect(view.container.querySelector('#login-password-error')?.textContent).toBe('Şifrenizi yazın.')
    expect(password.getAttribute('aria-describedby')).toBe('login-password-error')
    expect(document.activeElement).toBe(password)
  })

  it('announces the attempt and locks the form while it runs', async () => {
    fetchMock.mockReturnValue(new Promise(() => {}))
    await openLoginAndSubmit()
    expect(view.container.querySelector('[role="status"]')?.textContent).toBe('Giriş yapılıyor.')
    expect((view.container.querySelector('#login-email') as HTMLInputElement).readOnly).toBe(true)
    expect((view.container.querySelector('#login-password') as HTMLInputElement).readOnly).toBe(true)
    const submitButton = view.container.querySelector('button[type="submit"]') as HTMLButtonElement
    expect(submitButton.disabled).toBe(true)
    expect(submitButton.textContent).toBe('Giriş yapılıyor')
    expect(submitButton.querySelector('svg')).toBeNull()
    const switcher = view.container.querySelector('[data-part="switch-department"]') as HTMLAnchorElement
    expect(switcher?.getAttribute('aria-disabled')).toBe('true')
    expect(switcher?.className).toContain('aria-disabled:opacity-50')
    expect((view.container.querySelector('[data-part="toggle-password"]') as HTMLButtonElement)?.disabled).toBe(true)
  })

  it('toggles password visibility with an accessible button (3-A)', async () => {
    view = await render(<PortalClient department="GMIM" />)
    const password = view.container.querySelector('#login-password') as HTMLInputElement
    const toggle = view.container.querySelector('[data-part="toggle-password"]') as HTMLButtonElement
    expect(toggle).not.toBeNull()
    expect(password.type).toBe('password')
    expect(toggle.getAttribute('aria-pressed')).toBe('false')
    expect(toggle.getAttribute('aria-label')).toBe('Şifreyi göster')

    await act(async () => { toggle.click() })
    expect(password.type).toBe('text')
    expect(toggle.getAttribute('aria-pressed')).toBe('true')
    expect(toggle.getAttribute('aria-label')).toBe('Şifreyi göster')

    await act(async () => { toggle.click() })
    expect(password.type).toBe('password')
    expect(toggle.getAttribute('aria-pressed')).toBe('false')
  })

  it('omits the dead Erişim header and shows forgot-password only on the sign-in form (1-A)', async () => {
    view = await render(<PortalClient />)
    expect(view.container.textContent).not.toContain('Kurum e-postanız ve şifrenizle')
    expect(view.container.textContent).not.toContain('Şifrenizi mi unuttunuz?')
    await view.unmount()

    view = await render(<PortalClient department="GMIM" />)
    expect(view.container.textContent).not.toContain('Kurum e-postanız ve şifrenizle')
    expect(view.container.textContent).toContain('Şifrenizi mi unuttunuz?')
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

describe('department choice (D14)', () => {
  const rows = () => [...document.querySelectorAll('[data-part="row"]')]

  it('server markup and first client render match', async () => {
    // A stored choice from the old screen must not change the first draw: it is read after hydration.
    const container = document.createElement('div')
    // The server has no storage: draw its markup with an empty one, then hydrate where the old choice is stored.
    container.innerHTML = renderToString(<PortalClient />)
    localStorage.setItem('gmim_selected_dept', 'DUIM')
    document.body.appendChild(container)
    const recoverable = vi.fn()
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {})
    let root!: ReturnType<typeof hydrateRoot>
    await act(async () => { root = hydrateRoot(container, <PortalClient />, { onRecoverableError: recoverable }) })
    expect(recoverable).not.toHaveBeenCalled()
    expect(errors).not.toHaveBeenCalled()
    // After hydration the stored choice is used.
    expect(container.querySelector('main')?.getAttribute('data-department')).toBe('DUIM')
    await act(async () => root.unmount())
    container.remove()
    errors.mockRestore()
  })

  it('department rows show short and full names with a trailing chevron (3-A)', async () => {
    view = await render(<PortalClient />)
    expect(view.container.querySelector('h1')?.textContent).toBe('Ar.Gör Portalı')
    expect(rows().map((row) => [row.querySelector('[data-slot="title"]')?.textContent, row.querySelector('[data-slot="meta"]')?.textContent])).toEqual([
      ['GMİM', 'Gemi Makineleri İşletme Mühendisliği'],
      ['DUİM', 'Deniz Ulaştırma İşletme Mühendisliği'],
    ])
    // Trailing chevron signals interactivity; no icon tile above the title.
    expect(rows().every((row) => row.querySelector('[data-slot="trailing"] svg') !== null)).toBe(true)
    expect(rows().some((row) => row.querySelector('[data-slot="title"] svg'))).toBe(false)
  })

  it('the cover names the portal, the chosen department and the term without infinite drift (AB2, 2-A)', async () => {
    view = await render(<PortalClient department="DUIM" term="2026–2027 Güz" />)
    expect(view.container.querySelector('h1')?.textContent).toBe('Ar.Gör Portalı DUİM')
    expect(view.container.textContent).toContain('İTÜ Denizcilik Fakültesi')
    expect(view.container.textContent).toContain('2026–2027 Güz')
    // The drawing is decoration only and settles after entrance (no infinite drift wrapper).
    expect(view.container.querySelector('svg[data-part="chart"]')?.getAttribute('aria-hidden')).toBe('true')
    expect(view.container.querySelector('.login-drift')).toBeNull()
  })

  it('switching names the other department and keeps next', async () => {
    view = await render(<PortalClient department="GMIM" next="/tasks/task-1" />)
    const link = view.container.querySelector('[data-part="switch-department"]')
    expect(link?.textContent).toBe('DUİM’e geç')
    expect(link?.getAttribute('href')).toBe('/?department=DUIM&next=%2Ftasks%2Ftask-1')
  })

  it('choosing a department sets data-department', async () => {
    view = await render(<PortalClient />)
    expect(rows()[1].querySelector('a')?.getAttribute('href')).toBe('/?department=DUIM')
    await view.unmount()
    view = await render(<PortalClient department="DUIM" />)
    expect(view.container.querySelector('main')?.getAttribute('data-department')).toBe('DUIM')
    expect(view.container.querySelector('#login-email')).not.toBeNull()
    // The choice is kept in a cookie, so the server draws the same screen next time.
    expect(document.cookie).toContain('portal_department=DUIM')
  })

  it('next survives the department choice', async () => {
    view = await render(<PortalClient next="/tasks/task-1" />)
    expect(rows()[0].querySelector('a')?.getAttribute('href')).toBe('/?department=GMIM&next=%2Ftasks%2Ftask-1')
  })

  it('moves an old stored choice to the cookie once', async () => {
    localStorage.setItem('gmim_selected_dept', 'DUIM')
    view = await render(<PortalClient />)
    await flush()
    expect(view.container.querySelector('main')?.getAttribute('data-department')).toBe('DUIM')
    expect(localStorage.getItem('gmim_selected_dept')).toBeNull()
    expect(document.cookie).toContain('portal_department=DUIM')
  })

  it('the login form is one column with autofill names and the error under the field', async () => {
    view = await render(<PortalClient department="GMIM" />)
    const email = view.container.querySelector('#login-email') as HTMLInputElement
    const password = view.container.querySelector('#login-password') as HTMLInputElement
    expect([email.type, email.autocomplete, email.required, email.name]).toEqual(['email', 'username', true, 'email'])
    expect([password.type, password.autocomplete, password.required, password.name]).toEqual(['password', 'current-password', true, 'password'])
  })

  it('while choosing again, neither next nor the old stored choice picks the department', async () => {
    localStorage.setItem('gmim_selected_dept', 'DUIM')
    view = await render(<PortalClient next="/tasks/x?department=GMIM" choosing />)
    await flush()
    expect(rows()).toHaveLength(2)
    expect(view.container.querySelector('#login-email')).toBeNull()
    expect(view.container.querySelector('main')?.hasAttribute('data-department')).toBe(false)
    expect(rows()[0].querySelector('a')?.getAttribute('href')).toBe('/?department=GMIM&next=%2Ftasks%2Fx%3Fdepartment%3DGMIM')
  })
})

