'use client'

import { usePathname, useSearchParams } from 'next/navigation'
import { Download } from 'lucide-react'
import { EmptyLine, ErrorBlock, ListSkeleton, Menu, PageHeader, PointRow, Row, SectionLabel, useDesktopPointer } from '@/components/design-system'
import { usePortalContext } from '@/components/app-shell/portal-context'
import { peekHref } from '@/components/entity/peek-address'
import { Button } from '@/components/ui/button'
import { usePoints } from '@/features/points/queries/use-points'
import { deviationLabel, formatDay, formatDecimal, formatPoints, roleLabel } from '@/lib/format'
import { recordHref } from '@/lib/record-links'

const RULE = 'Puanı en düşük olan başta durur; yeni görev ilk ona verilir. Eşit puanda listedeki sıra korunur.'
const TITLE = 'Görevlendirme sırası'

// Görevlendirme sırası (E2, ADR-0023; Sıra screen type): the next person, the reader's own place and the equal share, then
// the order as a list that fills the panel (one line per person on desktop, two on a phone): rank, name, points,
// deviation from the equal share, this period's task count and last task.
// Rank 1 is the lowest total and gets the next job; this is an order of turns, not a success ranking. A row opens the
// person's record; what that record shows is the API's decision (ADR-0002). Passive people and the Excel download are
// in the answer only for managers.
export function PointsScreen() {
  const { department, user } = usePortalContext()
  const points = usePoints(department)
  const pathname = usePathname()
  const search = useSearchParams().toString()
  const desktop = useDesktopPointer()
  const linkDepartment = user.role === 'dekan' ? department : undefined
  const recordOf = (id: string) => (desktop ? peekHref(pathname, search, { kind: 'person', id }) : recordHref('person', id, linkDepartment))

  const manager = points.data?.canViewDetails ?? false
  const actions = manager && (
    <Menu
      trigger={<Button type="button" variant="secondary"><Download aria-hidden="true" />İndir</Button>}
      items={[{ label: 'Görevlendirme sırasını indir', href: `/api/export-excel?type=ranking&department=${department}`, download: true }]}
    />
  )

  if (points.isPending) {
    return (
      <div>
        <PageHeader title={TITLE} />
        <div role="status" aria-label="Görevlendirme sırası yükleniyor"><ListSkeleton /></div>
      </div>
    )
  }
  if (points.isError) {
    return (
      <div>
        <PageHeader title={TITLE} />
        <ErrorBlock message="Görevlendirme sırası alınamadı. Bağlantınızı kontrol edip yeniden deneyin." onRetry={() => points.refetch()} />
      </div>
    )
  }

  const active = points.data.people.filter((person) => person.isActive && person.rank).sort((a, b) => a.rank! - b.rank!)
  const inactive = points.data.people.filter((person) => !person.isActive)
  const next = active[0]
  // "Sizin yeriniz" only for a reader who is in the order (Ar.Gör or Temsilci, active); Başkan, Dekan and a passive
  // Ar.Gör are not (ADR-0023, spec E2).
  const own = active.find((person) => person.isCurrentUser)
  const fairShare = points.data.fairShare
  const deviationScale = Math.max(0, ...active.map((person) => Math.abs(person.deviation ?? 0)))

  return (
    <div>
      <PageHeader title={TITLE} actions={actions} />

      {/* The head of the order (Sıra screen type, gezinme modeli §1): who is next, the reader's own place when they are in
          the order, and the equal share with how it is worked out; one anatomy each (label, line, figure, meta), side by
          side, no boxes. The written rule sits under all three. */}
      {(next || fairShare) && (
        <div className="mb-8 lg:mb-10">
          <div className="grid grid-cols-2 gap-x-6 gap-y-6 md:grid-cols-3 lg:gap-x-8">
            {next && (
              <section aria-label="Sıradaki kişi" className="col-span-2 flex min-w-0 flex-col gap-1 md:col-span-1">
                <SectionLabel>Sıradaki kişi</SectionLabel>
                <p className="mt-1 truncate text-list-title">{next.name}</p>
                <p className="text-figure">{formatPoints(next.totalPoints)}</p>
                <p className="text-meta">{next.lastTaskDate ? `Son görevi ${formatDay(next.lastTaskDate, 'list')}` : 'Bu dönem görevi yok'}</p>
              </section>
            )}
            {own && own.deviation !== undefined && (
              <section aria-label="Sizin yeriniz" className="flex min-w-0 flex-col gap-1">
                <SectionLabel>Sizin yeriniz</SectionLabel>
                {/* No break inside "6 / 10" on a narrow phone. */}
                <p className="mt-1 text-list-title">{`Görev sırası ${own.rank}\u00a0/\u00a0${points.data.rankedCount}`}</p>
                <p className="text-figure">{formatPoints(own.totalPoints)}</p>
                {/* H1's answer: where the reader stands against the equal share, as strong as the rank line. */}
                <p className="text-list-title">{deviationLabel(own.deviation, true)}</p>
              </section>
            )}
            {active.length > 0 && fairShare && (
              <section aria-label="Eşit pay" className="flex min-w-0 flex-col gap-1">
                <SectionLabel>Eşit pay</SectionLabel>
                <p className="mt-1 text-list-title">{`${formatDecimal(fairShare.departmentPoints)}\u00a0puan ÷ ${fairShare.count}\u00a0kişi`}</p>
                <p className="text-figure">{formatPoints(fairShare.share)}</p>
                <p className="text-meta">Listede orta çizgi eşit paydır.</p>
              </section>
            )}
          </div>
          {next && <p className="mt-4 max-w-(--read-w) text-meta">{RULE}</p>}
        </div>
      )}

      {active.length ? (
        <ul aria-label={TITLE}>
          <PointRow header queue={fairShare !== null} />
          {active.map((person) => (
            <PointRow
              key={person.id}
              rank={person.rank!}
              name={person.name}
              role={person.role === 'admin' ? roleLabel('admin', department) : undefined}
              points={person.totalPoints}
              href={recordOf(person.id)}
              scroll={desktop ? false : undefined}
              self={person.isCurrentUser}
              deviation={person.deviation}
              deviationScale={deviationScale}
              taskCount={person.periodTaskCount}
              lastTask={person.lastTaskDate}
            />
          ))}
        </ul>
      ) : (
        <EmptyLine text="Aktif araştırma görevlisi bulunmuyor." />
      )}

      {inactive.length > 0 && (
        <section aria-label="Pasif kişiler" className="mt-8 lg:mt-10">
          <SectionLabel>Pasif kişiler</SectionLabel>
          <ul>
            {inactive.map((person) => (
              <Row key={person.id} title={person.name} href={recordOf(person.id)} scroll={desktop ? false : undefined} meta="Sırada değil" value={formatPoints(person.totalPoints)} />
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
