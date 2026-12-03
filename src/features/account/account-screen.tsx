'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ChevronLeft } from 'lucide-react'
import { pageHelpFor } from '@/components/app-shell/page-help-content'
import { cameFrom } from '@/components/app-shell/previous-path'
import { PageHeader, SectionLabel } from '@/components/design-system'
import { HelpList } from '@/components/app-shell/page-help'
import { portalHref, usePortalContext } from '@/components/app-shell/portal-context'
import { departmentName, getNavigationItems, getPhoneTabs, isCurrentPath, roleLabel } from '@/components/navigation/nav-config'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { PasswordForm } from '@/features/account/password-form'
import { useLogout } from '@/features/account/use-logout'
import { usePoints } from '@/features/points/queries/use-points'
import type { PointPerson } from '@/features/points/types'
import { setPageTheme, usePageTheme } from '@/lib/theme'

// The person's own page, for every role: who they are, their points (when they are in the points list), password, look, help, logout.
export function AccountScreen() {
  const { user, department } = usePortalContext()
  const theme = usePageTheme()
  const logout = useLogout()
  const helpPages = [...getNavigationItems(user).map((item) => item.href), '/account']
    .flatMap((href) => { const help = pageHelpFor(href, user.role); return help ? [{ href, help }] : [] })
  // The help of the page the person came from goes first and starts open (T02).
  const from = cameFrom('/account')?.split('?')[0]
  const openHref = from ? helpPages.find(({ href }) => isCurrentPath(from, href))?.href : undefined
  helpPages.sort((a, b) => Number(b.href === openHref) - Number(a.href === openHref))

  return (
    <div>
      <BackLink />
      <PageHeader title={user.name} meta={`${roleLabel(user.role)}, ${departmentName(user.department)}`} />
      <div className="max-w-(--read-w)">
        {/* Bölüm Başkanı and Dekan have no score; Ar.Gör and Temsilci are in the department's points list. */}
        {(user.role === 'user' || user.role === 'admin') && <OwnPoints department={department} />}

        <section aria-labelledby="account-password" className="mt-8 lg:mt-10">
          <SectionLabel id="account-password">Şifre değiştir</SectionLabel>
          <div className="max-w-sm"><PasswordForm idPrefix="account" /></div>
        </section>

        <section aria-labelledby="account-look" className="mt-8 lg:mt-10">
          <SectionLabel id="account-look">Görünüm</SectionLabel>
          <p className="text-body">{theme === 'dark' ? 'Koyu tema açık.' : 'Açık tema açık.'}</p>
          <Button variant="outline" className="mt-3" onClick={() => setPageTheme(theme === 'dark' ? 'light' : 'dark')}>
            {theme === 'dark' ? 'Açık temaya geç' : 'Koyu temaya geç'}
          </Button>
        </section>

        <section aria-labelledby="account-help" className="mt-8 lg:mt-10">
          <SectionLabel id="account-help">Yardım</SectionLabel>
          <div>
            {helpPages.map(({ href, help }) => (
              <details key={href} open={href === openHref} className="group border-b border-hairline last:border-b-0">
                <summary className="flex min-h-[var(--control-h)] cursor-pointer items-center py-2 text-list-title">{help.title}</summary>
                <div className="pb-4"><HelpList help={help} /></div>
              </details>
            ))}
          </div>
        </section>

        <Button variant="outline" className="mt-8 lg:mt-10" onClick={() => void logout()}>Çıkış yap</Button>
      </div>
    </div>
  )
}

// Phone only, as on the canvas (brief §2: a page without its own tab says where it leads back to). Desktop keeps the sidebar.
function BackLink() {
  const { user, department } = usePortalContext()
  const router = useRouter()
  const from = cameFrom('/account')
  const destinations = [...getNavigationItems(user), ...getPhoneTabs(user)]
  const label = from ? destinations.find((item) => isCurrentPath(from.split('?')[0], item.href))?.label ?? 'Geri' : 'Gelen kutusu'
  return (
    <Link
      href={from ?? portalHref('/dashboard', user, department)}
      onClick={(event) => { if (from) { event.preventDefault(); router.back() } }}
      className="-ml-1 mb-4 inline-flex min-h-11 items-center gap-1 text-list-title text-dept-ink hover:underline lg:hidden"
    >
      <ChevronLeft aria-hidden="true" strokeWidth={1.75} className="size-5" />
      {label}
    </Link>
  )
}

function OwnPoints({ department }: { department: 'GMIM' | 'DUIM' }) {
  const points = usePoints(department)

  if (points.isPending) {
    return (
      <div role="status" aria-label="Puan bilginiz yükleniyor" aria-busy="true">
        <Skeleton className="h-7 w-48" />
        <Skeleton className="mt-6 h-32 w-full" />
      </div>
    )
  }
  if (points.isError) return <p className="text-body text-ink-muted">Puan bilginiz alınamadı.</p>

  const me = points.data.people.find((person) => person.isCurrentUser)
  if (!me) return null
  return (
    <>
      <p className="text-key-value">
        {me.totalPoints} puan{me.rank ? `, sıra ${me.rank} / ${points.data.rankedCount}` : ''}
      </p>
      {me.details && <Breakdown person={me} />}
    </>
  )
}

// ADR-0002: the API sends the barem breakdown only for the caller's own row (managers get everyone's; this page shows only their own).
function Breakdown({ person }: { person: PointPerson }) {
  const details = person.details!
  if (details.categories.length === 0) return <p className="mt-6 text-body text-ink-muted">Henüz onaylı göreviniz yok.</p>
  return (
    <>
      <table aria-label="Puan dökümü" className="mt-6 w-full border-collapse">
        <thead>
          <tr className="border-b border-hairline">
            <th scope="col" className="py-2 text-left text-section-label">Onaylı görevler</th>
            <th scope="col" className="w-16 py-2 text-right text-section-label">Adet</th>
            <th scope="col" className="w-16 py-2 text-right text-section-label">Puan</th>
          </tr>
        </thead>
        <tbody className="text-body">
          {details.categories.map((category) => (
            <tr key={category.name} className="border-b border-hairline">
              <th scope="row" className="py-3 text-left text-body">{category.name}</th>
              <td className="py-3 text-right tabular-nums text-ink-muted">{category.count}</td>
              <td className="py-3 text-right tabular-nums">{category.points}</td>
            </tr>
          ))}
        </tbody>
        <tfoot className="text-list-title">
          <tr>
            <th scope="row" className="py-3 text-left text-list-title">Toplam</th>
            <td className="py-3 text-right tabular-nums text-ink-muted">{details.approvedTaskCount}</td>
            <td className="py-3 text-right tabular-nums">{details.approvedPoints}</td>
          </tr>
        </tfoot>
      </table>
      {details.approvedPoints !== person.totalPoints && (
        <p className="mt-2 text-meta">Döküm tüm onaylı görevlerinizi kapsar; toplam puanınızdan farklı olabilir.</p>
      )}
    </>
  )
}
