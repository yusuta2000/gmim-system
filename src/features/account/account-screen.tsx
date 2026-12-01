'use client'

import { pageHelpFor } from '@/components/app-shell/page-help-content'
import { HelpList } from '@/components/app-shell/page-help'
import { usePortalContext } from '@/components/app-shell/portal-context'
import { departmentName, getNavigationItems, roleLabel } from '@/components/navigation/nav-config'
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

  return (
    <div className="max-w-2xl">
      <h1 className="text-page-title">{user.name}</h1>
      <p className="mt-1 text-meta text-ink-muted">{`${roleLabel(user.role)}, ${departmentName(user.department)}`}</p>

      {/* Bölüm Başkanı and Dekan have no score; Ar.Gör and Temsilci are in the department's points list. */}
      {(user.role === 'user' || user.role === 'admin') && <OwnPoints department={department} />}

      <section aria-labelledby="account-password" className="mt-8 lg:mt-10">
        <h2 id="account-password" className="pb-2 text-section-label text-ink-muted">Şifre değiştir</h2>
        <div className="max-w-sm"><PasswordForm idPrefix="account" /></div>
      </section>

      <section aria-labelledby="account-look" className="mt-8 lg:mt-10">
        <h2 id="account-look" className="pb-2 text-section-label text-ink-muted">Görünüm</h2>
        <p className="text-body">{theme === 'dark' ? 'Koyu tema açık.' : 'Açık tema açık.'}</p>
        <Button variant="outline" className="mt-3" onClick={() => setPageTheme(theme === 'dark' ? 'light' : 'dark')}>
          {theme === 'dark' ? 'Açık temaya geç' : 'Koyu temaya geç'}
        </Button>
      </section>

      <section aria-labelledby="account-help" className="mt-8 lg:mt-10">
        <h2 id="account-help" className="pb-2 text-section-label text-ink-muted">Yardım</h2>
        <div>
          {helpPages.map(({ href, help }) => (
            <details key={href} className="group border-b border-hairline last:border-b-0">
              <summary className="flex min-h-[var(--control-h)] cursor-pointer items-center py-2 text-list-title">{help.title}</summary>
              <div className="pb-4"><HelpList help={help} /></div>
            </details>
          ))}
        </div>
      </section>

      <Button variant="outline" className="mt-8 lg:mt-10" onClick={() => void logout()}>Çıkış yap</Button>
    </div>
  )
}

function OwnPoints({ department }: { department: 'GMIM' | 'DUIM' }) {
  const points = usePoints(department)

  if (points.isPending) {
    return (
      <div role="status" aria-label="Puan bilginiz yükleniyor" aria-busy="true" className="mt-6">
        <Skeleton className="h-7 w-48" />
        <Skeleton className="mt-6 h-32 w-full" />
      </div>
    )
  }
  if (points.isError) return <p className="mt-6 text-body text-ink-muted">Puan bilginiz alınamadı.</p>

  const me = points.data.people.find((person) => person.isCurrentUser)
  if (!me) return null
  return (
    <>
      <p className="mt-6 text-figure">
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
          <tr className="border-b border-hairline text-section-label text-ink-muted">
            <th scope="col" className="py-2 text-left font-semibold">Onaylı görevler</th>
            <th scope="col" className="w-16 py-2 text-right font-semibold">Adet</th>
            <th scope="col" className="w-16 py-2 text-right font-semibold">Puan</th>
          </tr>
        </thead>
        <tbody className="text-body">
          {details.categories.map((category) => (
            <tr key={category.name} className="border-b border-hairline">
              <th scope="row" className="py-3 text-left font-normal">{category.name}</th>
              <td className="py-3 text-right tabular-nums text-ink-muted">{category.count}</td>
              <td className="py-3 text-right tabular-nums">{category.points}</td>
            </tr>
          ))}
        </tbody>
        <tfoot className="text-body font-semibold">
          <tr>
            <th scope="row" className="py-3 text-left font-semibold">Toplam</th>
            <td className="py-3 text-right tabular-nums text-ink-muted">{details.approvedTaskCount}</td>
            <td className="py-3 text-right tabular-nums">{details.approvedPoints}</td>
          </tr>
        </tfoot>
      </table>
      {details.approvedPoints !== person.totalPoints && (
        <p className="mt-2 text-meta text-ink-muted">Döküm tüm onaylı görevlerinizi kapsar; toplam puanınızdan farklı olabilir.</p>
      )}
    </>
  )
}
