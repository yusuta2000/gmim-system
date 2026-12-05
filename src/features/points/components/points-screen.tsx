'use client'

import { usePathname, useSearchParams } from 'next/navigation'
import { Download } from 'lucide-react'
import { EmptyLine, ErrorBlock, ListSkeleton, Menu, PageHeader, PointRow, Row, SectionLabel, useDesktopPointer } from '@/components/design-system'
import { usePortalContext } from '@/components/app-shell/portal-context'
import { peekHref } from '@/components/entity/peek-address'
import { Button } from '@/components/ui/button'
import { usePoints } from '@/features/points/queries/use-points'
import { deviationLabel, formatDecimal, formatPoints, roleLabel } from '@/lib/format'
import { recordHref } from '@/lib/record-links'

const RULE = 'Puanı en düşük olan başta durur; yeni görev ilk ona verilir. Eşit puanda listedeki sıra korunur.'
const TITLE = 'Görevlendirme sırası'

// Görevlendirme sırası (E2, ADR-0023; brief §9.7): the next person in line, then one narrow list (at most 640px) of rank, name and points.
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

  return (
    <div>
      <PageHeader title={TITLE} actions={actions} />

      {next && (
        <section aria-label="Sıradaki kişi" className="mb-8 flex flex-col gap-1 lg:mb-10">
          <SectionLabel className="">Sıradaki kişi</SectionLabel>
          <p className="mt-1 text-list-title">{next.name}</p>
          <p className="text-figure">{formatPoints(next.totalPoints)}</p>
          <p className="mt-1 text-meta">{RULE}</p>
        </section>
      )}

      {own && own.deviation !== undefined && (
        <section aria-label="Sizin yeriniz" className="mb-8 flex flex-col gap-1 lg:mb-10">
          <SectionLabel>Sizin yeriniz</SectionLabel>
          <p className="mt-1 text-list-title">{`${own.rank} / ${points.data.rankedCount}`}</p>
          <p className="text-figure">{formatPoints(own.totalPoints)}</p>
          <p className="mt-1 text-meta">{deviationLabel(own.deviation)}</p>
        </section>
      )}

      {active.length > 0 && fairShare && (
        <section aria-label="Eşit pay" className="mb-8 flex flex-col gap-1 lg:mb-10">
          <SectionLabel>Eşit pay</SectionLabel>
          <p className="mt-1 text-figure">{formatPoints(fairShare.share)}</p>
          <p className="mt-1 text-meta">{`Bölümün toplam puanı ${formatDecimal(fairShare.departmentPoints)} ÷ ${fairShare.count} kişi`}</p>
        </section>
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
