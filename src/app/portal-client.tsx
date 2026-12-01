'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Row } from '@/components/design-system'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { DEPARTMENT_COOKIE } from '@/app/portal-department'
import { safeNextPath, SITE_PATH_BASE } from '@/lib/next-path'
import { apiFetch } from '@/lib/api-client'

const departments = {
  GMIM: { short: 'GMİM', full: 'Gemi Makineleri İşletme Mühendisliği' },
  DUIM: { short: 'DUİM', full: 'Deniz Ulaştırma İşletme Mühendisliği' },
} as const
type Department = keyof typeof departments

// The old sign-in screen kept the choice in localStorage; it moves to the cookie once (D14).
const OLD_KEY = 'gmim_selected_dept'
const YEAR = 60 * 60 * 24 * 365

function departmentIn(path: string | null): Department | null {
  const value = path ? new URL(path, SITE_PATH_BASE).searchParams.get('department') : null
  return value === 'GMIM' || value === 'DUIM' ? value : null
}

function remember(department: Department | null) {
  document.cookie = department
    ? `${DEPARTMENT_COOKIE}=${department}; path=/; max-age=${YEAR}; samesite=lax`
    : `${DEPARTMENT_COOKIE}=; path=/; max-age=0; samesite=lax`
}

// The first screen (D14). The server reads the department (address, then cookie) and hands it in, so the first draw
// is the same on the server and in the browser (K09). `next` is the page to open after login (a mail link, an
// expired session); anything off-site is ignored, and it is kept through the department choice.
export default function PortalClient({ next, department: chosen }: { next?: string; department?: Department } = {}) {
  const router = useRouter()
  const nextPath = safeNextPath(next)
  const [migrated, setMigrated] = useState<Department | null>(null)
  const department = chosen ?? departmentIn(nextPath) ?? migrated
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (department) remember(department)
  }, [department])
  // After hydration only: a choice the old screen stored moves to the cookie.
  useEffect(() => {
    try {
      const stored = localStorage.getItem(OLD_KEY)
      if (stored === 'GMIM' || stored === 'DUIM') setMigrated(stored)
      localStorage.removeItem(OLD_KEY)
    } catch { /* storage blocked: nothing to move */ }
  }, [])

  const withNext = (query: string) => `/?${query}${nextPath ? `&next=${encodeURIComponent(nextPath)}` : ''}`
  async function login() {
    if (!email || !password || !department || submitting) return
    setSubmitting(true)
    setError(null)
    try {
      await apiFetch('/api/login', { method: 'POST', json: { email, password, department } })
      router.push(nextPath ?? '/dashboard')
      router.refresh()
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Giriş yapılamadı')
    } finally {
      setSubmitting(false)
    }
  }
  function changeDepartment() {
    remember(null)
    setMigrated(null)
    router.replace(withNext('bolum=sec'))
  }

  return (
    <main data-department={department ?? undefined} className="flex min-h-dvh justify-center bg-canvas px-5 pt-[12dvh] pb-10">
      <div className="w-full max-w-sm">
        <h1 className="text-page-title text-balance text-ink">İTÜ DF Ar.Gör Portalı</h1>
        {!department ? (
          <>
            <p className="mt-2 mb-6 text-body text-ink-muted">Bölümünüzü seçin.</p>
            <ul>
              {(Object.keys(departments) as Department[]).map((code) => (
                <Row key={code} title={departments[code].short} meta={departments[code].full} href={withNext(`department=${code}`)} />
              ))}
            </ul>
          </>
        ) : (
          <>
            <p className="mt-2 mb-6 text-body text-ink-muted">{departments[department].full}</p>
            <form className="flex flex-col gap-4" onSubmit={(event) => { event.preventDefault(); login() }}>
              <div className="flex flex-col gap-2">
                <label htmlFor="login-email" className="text-meta font-medium text-ink">E-posta</label>
                <Input id="login-email" name="email" type="email" spellCheck={false} value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="username" required />
              </div>
              <div className="flex flex-col gap-2">
                <label htmlFor="login-password" className="text-meta font-medium text-ink">Şifre</label>
                <Input
                  id="login-password"
                  name="password"
                  type="password"
                  enterKeyHint="go"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="current-password"
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? 'login-error' : undefined}
                  required
                />
                {error && <p id="login-error" role="alert" className="text-meta text-status-rejected-ink">{error}</p>}
              </div>
              <Button type="submit" className="mt-2 w-full" disabled={submitting || !email || !password} aria-busy={submitting || undefined}>
                {submitting ? 'Giriş yapılıyor' : 'Giriş yap'}
              </Button>
              <Button type="button" variant="ghost" className="w-full text-ink-muted" onClick={changeDepartment}>Bölüm değiştir</Button>
            </form>
          </>
        )}
      </div>
    </main>
  )
}
