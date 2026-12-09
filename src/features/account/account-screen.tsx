'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ChevronDown, ChevronLeft } from 'lucide-react'
import { pageHelpFor } from '@/components/app-shell/page-help-content'
import { useCameFrom, useRecordNavigationSession, useRecordReturn } from '@/components/entity/record-navigation-context'
import { ErrorBlock, PageHeader, SectionLabel } from '@/components/design-system'
import { PersonPointsBreakdown, PersonPointsSummary } from '@/components/design-system/person-points'
import { HelpList } from '@/components/app-shell/page-help'
import { departmentHref, usePortalContext } from '@/components/app-shell/portal-context'
import { departmentName, getNavigationItems, getPhoneTabs, isCurrentPath, roleLabel } from '@/components/navigation/nav-config'
import { shownRole } from '@/lib/authorization/roles'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { PasswordForm } from '@/features/account/password-form'
import { useLogout } from '@/features/account/use-logout'
import { usePoints } from '@/features/points/queries/use-points'
import { SegmentedSwitch } from '@/components/design-system/segmented-switch'
import { setThemeChoice, THEME_CHOICES, useThemeChoice } from '@/lib/theme'

// The person's own page, for every role: who they are, their points (when they are in the points list), password, look, help, logout.
export function AccountScreen() {
  const { user, department } = usePortalContext()
  const themeChoice = useThemeChoice()
  const logout = useLogout()
  const hasPoints = user.role === 'user' || user.role === 'admin'
  const points = usePoints(department, hasPoints)
  const me = hasPoints ? points.data?.people.find((person) => person.isCurrentUser) : undefined
  const helpPages = [...getNavigationItems(user).map((item) => item.href), '/account']
    .flatMap((href) => { const help = pageHelpFor(href, user.role); return help ? [{ href, help }] : [] })
  // The help of the page the person came from goes first and starts open (T02).
  const from = useCameFrom('/account')?.split('?')[0]
  const openHref = from ? helpPages.find(({ href }) => isCurrentPath(from, href))?.href : undefined
  helpPages.sort((a, b) => Number(b.href === openHref) - Number(a.href === openHref))

  return (
    <div>
      <BackLink />
      <PageHeader title="Hesap" />
      <div className="max-w-(--read-w)">
        <p className="mb-5 flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <span className="text-list-title wrap-anywhere">{user.name}</span>
          <span className="text-meta">{roleLabel(shownRole(user.role, user.id))}, {departmentName(user.department)}</span>
        </p>
        {me && <PersonPointsSummary points={me.totalPoints} rank={me.rank} total={points.data?.rankedCount} fairness={me.deviation === undefined ? undefined : { deviation: me.deviation, taskCount: me.periodTaskCount ?? 0, lastTask: me.lastTaskDate ?? null }} />}
        {hasPoints && points.isPending && (
          <div role="status" aria-label="Puan bilginiz yükleniyor" aria-busy="true"><Skeleton className="h-7 w-48" /></div>
        )}
        {hasPoints && points.isError && <ErrorBlock message="Puan bilginiz alınamadı." onRetry={() => void points.refetch()} />}

        <section aria-labelledby="account-look" className="mt-8 lg:mt-10">
          <SectionLabel id="account-look">Görünüm</SectionLabel>
          <SegmentedSwitch label="Tema" options={THEME_CHOICES} value={themeChoice} onChange={setThemeChoice} className="w-fit" />
        </section>

        <section aria-labelledby="account-password" className="mt-8 lg:mt-10">
          <SectionLabel id="account-password">Şifre değiştir</SectionLabel>
          <div className="max-w-sm"><PasswordForm idPrefix="account" /></div>
        </section>

        {me?.details && (
          <div className="mt-8 lg:mt-10">
            <PersonPointsBreakdown rows={me.details.categories.map(({ name, count, points }) => ({ label: name, count, points }))} totalPoints={me.totalPoints} level={2} />
          </div>
        )}

        <section aria-labelledby="account-help" className="mt-8 lg:mt-10">
          <SectionLabel id="account-help">Yardım</SectionLabel>
          <div>
            {helpPages.map(({ href, help }) => (
              <details key={href} open={href === openHref} className="group border-b border-hairline last:border-b-0">
                <summary className="flex min-h-[var(--control-h)] cursor-pointer items-center justify-between gap-2 py-2 text-list-title">
                  {help.title}
                  <ChevronDown aria-hidden="true" strokeWidth={1.75} className="size-4 shrink-0 text-ink-muted group-open:rotate-180" />
                </summary>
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

// A page without its own tab says where it leads back to (brief §2), on a phone and on a desktop alike (ADR-0029 madde
// 5): opened from the account menu, the navigation session names the screen and gives focus back to the menu. Opened
// from no screen (the address bar, a bookmark, a new tab) it names none (madde 4; E3.5 bilet 12): the menu is the way on.
function BackLink() {
  const { user, department } = usePortalContext()
  const router = useRouter()
  const navigation = useRecordNavigationSession()
  const returnTo = useRecordReturn()
  const from = useCameFrom('/account')
  const destinations = [...getNavigationItems(user), ...getPhoneTabs(user)]
  const label = returnTo?.label ?? (from ? destinations.find((item) => isCurrentPath(from.split('?')[0], item.href))?.label ?? 'Geri' : undefined)
  // A Dekan who switched department here goes back to that screen in the department they are in now (ADR-0029 madde 7):
  // going back in history would switch the department back, so the link puts the screen in place of Hesap instead.
  const target = returnTo?.href ?? from
  const [targetPath, targetSearch = ''] = target?.split('?') ?? []
  const inDepartment = target && user.role === 'dekan' && new URLSearchParams(targetSearch).get('department') !== department
    ? departmentHref(targetPath, targetSearch, department)
    : undefined
  if (!target) return null
  return (
    <Link
      href={inDepartment ?? target}
      onClick={inDepartment ? (event) => { if (navigation) { event.preventDefault(); navigation.close(inDepartment, false) } } : returnTo?.onClick ?? ((event) => { if (from) { event.preventDefault(); router.back() } })}
      className="-ml-1 mb-4 inline-flex min-h-11 items-center gap-1 text-list-title text-dept-ink hover:underline"
    >
      <ChevronLeft aria-hidden="true" strokeWidth={1.75} className="size-5" />
      {label}
    </Link>
  )
}
