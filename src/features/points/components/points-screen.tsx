'use client'

import { usePathname, useSearchParams } from 'next/navigation'
import { Download } from 'lucide-react'
import { EmptyLine, ErrorBlock, ListSkeleton, Menu, PageHeader, PointRow, Row, SectionLabel, useDesktopPointer } from '@/components/design-system'
import { usePortalContext } from '@/components/app-shell/portal-context'
import { peekHref } from '@/components/entity/peek-address'
import { Button } from '@/components/ui/button'
import { usePoints } from '@/features/points/queries/use-points'
import { formatPoints, roleLabel } from '@/lib/format'
import { recordHref } from '@/lib/record-links'

const RULE = 'Yeni görev ilk ona verilir. Eşit puanda listedeki sıra korunur.'

// Puan Tablosu (brief §9.7): the next person in line, then one narrow list (at most 640px) of rank, name and points.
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
      items={[{ label: 'Sıralamayı Excel olarak indir', href: `/api/export-excel?type=ranking&department=${department}`, download: true }]}
    />
  )

  if (points.isPending) {
    return (
      <div className="max-w-160">
        <PageHeader title="Puan Tablosu" />
        <div role="status" aria-label="Puan tablosu yükleniyor"><ListSkeleton /></div>
      </div>
    )
  }
  if (points.isError) {
    return (
      <div className="max-w-160">
        <PageHeader title="Puan Tablosu" />
        <ErrorBlock message="Puan tablosu yüklenemedi. Bağlantınızı kontrol edip yeniden deneyin." onRetry={() => points.refetch()} />
      </div>
    )
  }

  const active = points.data.people.filter((person) => person.isActive && person.rank).sort((a, b) => a.rank! - b.rank!)
  const inactive = points.data.people.filter((person) => !person.isActive)
  const next = active[0]

  return (
    <div className="max-w-160">
      <PageHeader title="Puan Tablosu" actions={actions} />

      {next && (
        <section aria-label="Sıradaki kişi" className="mb-8 flex flex-col gap-1 lg:mb-10">
          <h2 className="text-section-label text-ink-muted">Sıradaki kişi</h2>
          <p className="mt-1 text-list-title font-semibold text-ink">{next.name}</p>
          <p className="text-figure text-ink">{formatPoints(next.totalPoints)}</p>
          <p className="mt-1 text-meta text-ink-muted">{RULE}</p>
        </section>
      )}

      {active.length ? (
        <ul aria-label="Puan listesi">
          <PointRow header />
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
