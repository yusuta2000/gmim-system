'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeftRight, Check, LoaderCircle } from 'lucide-react'
import { Row } from '@/components/design-system'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { DEPARTMENT_COOKIE, departmentIn } from '@/app/portal-department'
import { safeNextPath } from '@/lib/next-path'
import { apiFetch } from '@/lib/api-client'

const departments = {
  GMIM: { short: 'GMİM', full: 'Gemi Makineleri İşletme Mühendisliği' },
  DUIM: { short: 'DUİM', full: 'Deniz Ulaştırma İşletme Mühendisliği' },
} as const
type Department = keyof typeof departments

// The old sign-in screen kept the choice in localStorage; it moves to the cookie once (D14).
const OLD_KEY = 'gmim_selected_dept'
const YEAR = 60 * 60 * 24 * 365

function remember(department: Department | null) {
  document.cookie = department
    ? `${DEPARTMENT_COOKIE}=${department}; path=/; max-age=${YEAR}; samesite=lax`
    : `${DEPARTMENT_COOKIE}=; path=/; max-age=0; samesite=lax`
}

// Entrance delays (ms) for the staggered parts; the stylesheet reads them as --d (globals.css, "Giriş ekranı").
const delay = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties
const GUIDE_DELAYS = [0, 30, 56, 79, 99, 116, 131, 144, 155, 164, 171, 176]

// The cover's one drawing: depth contours in the department colour (ADR-0007). Decoration only.
function Chart() {
  const rings: Array<[number, number, number, number, number, boolean]> = [
    [610, 280, 30, 20, 80, true], [616, 286, 76, 50, 150, false], [622, 292, 122, 80, 210, false],
    [628, 298, 168, 110, 260, true], [634, 304, 214, 140, 300, false],
  ]
  return (
    <svg data-part="chart" aria-hidden="true" viewBox="0 0 800 900" preserveAspectRatio="xMaxYMid meet" className="login-chart">
      <g className="login-drift">
        <g transform="rotate(-16 610 280)">
          {rings.map(([cx, cy, rx, ry, d, deep]) => (
            <ellipse key={rx} className="login-ring" data-deep={deep || undefined} pathLength={1} cx={cx} cy={cy} rx={rx} ry={ry} style={delay(d)} />
          ))}
          <text className="login-depth" x="610" y="270" textAnchor="middle">10</text>
          <text className="login-depth" x="628" y="192" textAnchor="middle">40</text>
        </g>
      </g>
    </svg>
  )
}

// The first screen (D14), drawn as the AB2 editorial cover (ADR-0007). The server reads the department (address,
// then cookie) and hands it in, so the first draw is the same on the server and in the browser (K09). `next` is the
// page to open after login (a mail link, an expired session); anything off-site is ignored, and it is kept through the
// department choice. `choosing` is "Bölüm değiştir": nothing but the person's pick decides the department then, not
// `next`, not storage. `term` is the current term for the cover (page.tsx).
export default function PortalClient({ next, department: chosen, choosing = false, term }: { next?: string; department?: Department; choosing?: boolean; term?: string } = {}) {
  const router = useRouter()
  const nextPath = safeNextPath(next)
  const [migrated, setMigrated] = useState<Department | null>(null)
  const department = chosen ?? (choosing ? null : departmentIn(nextPath) ?? migrated)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [missing, setMissing] = useState<'email' | 'password' | null>(null)
  const [shakes, setShakes] = useState(0)
  const emailRef = useRef<HTMLInputElement>(null)
  const passwordRef = useRef<HTMLInputElement>(null)
  const locked = submitting || done

  useEffect(() => {
    if (department) remember(department)
  }, [department])
  // After hydration only: a choice the old screen stored moves to the cookie.
  useEffect(() => {
    try {
      const stored = localStorage.getItem(OLD_KEY)
      if (!choosing && (stored === 'GMIM' || stored === 'DUIM')) setMigrated(stored)
      localStorage.removeItem(OLD_KEY)
    } catch { /* storage blocked: nothing to move */ }
  }, [choosing])

  const withNext = (query: string) => `/?${query}${nextPath ? `&next=${encodeURIComponent(nextPath)}` : ''}`
  async function login() {
    if (!department || locked) return
    // Giriş yap stays pressable; an empty field is named under itself and gets the focus (AB2).
    const empty = !email ? 'email' : !password ? 'password' : null
    if (empty) {
      setError(null)
      setMissing(empty)
      setShakes((count) => count + 1)
      ;(empty === 'email' ? emailRef : passwordRef).current?.focus()
      return
    }
    setMissing(null)
    setSubmitting(true)
    setError(null)
    try {
      await apiFetch('/api/login', { method: 'POST', json: { email, password, department } })
      setDone(true)
      router.push(nextPath ?? '/dashboard')
      router.refresh()
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Giriş yapılamadı')
      setShakes((count) => count + 1)
      passwordRef.current?.focus()
    } finally {
      setSubmitting(false)
    }
  }

  const other: Department = department === 'DUIM' ? 'GMIM' : 'DUIM'
  const emailMissing = missing === 'email' && !email
  const passwordMissing = missing === 'password' && !password
  const passwordNote = passwordMissing ? 'login-password-error' : error ? 'login-error' : undefined
  const status = submitting ? 'Giriş yapılıyor.' : done ? 'Giriş başarılı. Ana Sayfa açılıyor.' : ''

  return (
    <main data-department={department ?? undefined} className="login">
      <section className="login-cover" aria-label="Portal">
        <Chart />
        <div className="login-guides" aria-hidden="true">
          {GUIDE_DELAYS.map((ms) => <span key={ms} style={delay(ms)} />)}
        </div>
        <div className="login-body">
          <dl className="login-meta">
            <div><dt>Fakülte</dt><dd>İTÜ Denizcilik Fakültesi</dd></div>
            {term && <div><dt>Dönem</dt><dd>{term}</dd></div>}
          </dl>
          <hr className="login-rule" aria-hidden="true" />
          <div className="login-headline">
            <h1 className="login-title">
              <span className="login-mask"><span className="login-line" style={delay(160)}>Ar.Gör</span></span>{' '}
              <span className="login-mask"><span className="login-line" style={delay(230)}>Portalı</span></span>
              {department && (
                <>
                  {' '}
                  <span className="login-mask"><span className="login-line" style={delay(290)}><span key={department} className="login-code">{departments[department].short}</span></span></span>
                </>
              )}
            </h1>
            <p className="login-lede">Puanı en düşük olan, bir sonraki görevlendirmede ilk sıradadır.</p>
          </div>
          <hr className="login-rule login-wide" aria-hidden="true" style={delay(120)} />
          <div className="login-cover-foot login-wide">
            <p>Gemi Makineleri ve Deniz Ulaştırma İşletme Mühendisliği araştırma görevlileri için</p>
            <p>Görev, sınav gözetmenliği ve puan dağıtımı</p>
          </div>
        </div>
      </section>

      <section className="login-panel" aria-label="Giriş">
        <div className="login-panel-head login-wide">
          <dl className="login-meta"><div><dt>Erişim</dt><dd>Kurum e-postanız ve şifrenizle</dd></div></dl>
          <hr className="login-rule" aria-hidden="true" style={delay(60)} />
        </div>
        <div className="login-panel-main">
          {!department ? (
            <div className="login-form">
              <div className="login-rise" style={delay(200)}>
                <h2 className="text-page-title text-ink">Bölümünüzü seçin</h2>
              </div>
              <ul className="login-rise" style={delay(240)}>
                {(Object.keys(departments) as Department[]).map((code) => (
                  <Row key={code} title={departments[code].short} meta={departments[code].full} href={withNext(`department=${code}`)} />
                ))}
              </ul>
            </div>
          ) : (
            <form className="login-form" data-shake={shakes ? (shakes % 2 ? 'a' : 'b') : undefined} noValidate onSubmit={(event) => { event.preventDefault(); login() }}>
              <div className="login-rise flex flex-col gap-1.5" style={delay(200)}>
                <h2 className="text-page-title text-ink">Giriş yapın</h2>
                <p className="text-body text-ink-muted"><strong className="font-semibold text-ink">{departments[department].short}</strong> {departments[department].full}</p>
              </div>
              <div className="login-rise flex flex-col gap-2" style={delay(240)}>
                <label htmlFor="login-email" className="text-meta font-medium text-ink">E-posta</label>
                <Input
                  ref={emailRef}
                  id="login-email"
                  name="email"
                  type="email"
                  spellCheck={false}
                  placeholder="ad@itu.edu.tr"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="username"
                  readOnly={locked}
                  aria-invalid={emailMissing || undefined}
                  aria-describedby={emailMissing ? 'login-email-error' : undefined}
                  required
                />
                {emailMissing && <p id="login-email-error" role="alert" className="text-meta text-status-rejected-ink">E-posta adresinizi yazın.</p>}
              </div>
              <div className="login-rise flex flex-col gap-2" style={delay(275)}>
                <label htmlFor="login-password" className="text-meta font-medium text-ink">Şifre</label>
                <Input
                  ref={passwordRef}
                  id="login-password"
                  name="password"
                  type="password"
                  enterKeyHint="go"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="current-password"
                  readOnly={locked}
                  aria-invalid={passwordMissing || error ? true : undefined}
                  aria-describedby={passwordNote}
                  required
                />
                {passwordMissing && <p id="login-password-error" role="alert" className="text-meta text-status-rejected-ink">Şifrenizi yazın.</p>}
                {error && <p id="login-error" role="alert" className="text-meta text-status-rejected-ink">{error}</p>}
              </div>
              <p role="status" className="sr-only">{status}</p>
              <div className="login-rise mt-2 flex flex-col gap-2" style={delay(305)}>
                <Button type="submit" className="min-h-11 w-full" aria-busy={submitting || undefined}>
                  {submitting ? <><LoaderCircle aria-hidden="true" className="animate-spin" />Giriş yapılıyor</> : done ? <><Check aria-hidden="true" />Ana Sayfa açılıyor</> : 'Giriş yap'}
                </Button>
                <Button asChild variant="ghost" className="min-h-11 w-full text-ink-muted">
                  <Link
                    href={withNext(`department=${other}`)}
                    replace
                    scroll={false}
                    data-part="switch-department"
                    aria-disabled={locked || undefined}
                    onClick={(event) => { if (locked) event.preventDefault() }}
                  >
                    <ArrowLeftRight aria-hidden="true" />{`${departments[other].short}’e geç`}
                  </Link>
                </Button>
              </div>
            </form>
          )}
        </div>
        <div className="login-panel-foot">
          <hr className="login-rule" aria-hidden="true" style={delay(180)} />
          <p>Şifrenizi mi unuttunuz? Bölüm temsilcinize yazın.</p>
        </div>
      </section>
    </main>
  )
}
