'use client'

import { useLayoutEffect } from 'react'
import { Download } from 'lucide-react'
import { EmptyLine, ErrorBlock, ListSkeleton, Menu, PageHeader, PointRow, QueueLayout, RecordSkeleton, Row, SectionLabel } from '@/components/design-system'
import { usePortalContext } from '@/components/app-shell/portal-context'
import { usePathname, useSearchParams } from 'next/navigation'
import { openRecordOf } from '@/components/entity/open-record-address'
import { useRecordLink } from '@/components/entity/record-navigation-context'
import { useScreenOpening } from '@/components/entity/record-navigation'
import { recordNouns } from '@/components/entity/record-stack-step'
import { walkList } from '@/components/entity/list-walk'
import { PersonnelPane } from '@/features/people/components/personnel-pane'
import { linkDepartment, pointsRecordHref, pointsRecordId } from '@/lib/record-links'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { usePoints } from '@/features/points/queries/use-points'
import { deviationLabel, formatDay, formatDecimal, formatPoints, roleLabel } from '@/lib/format'

const RULE = 'Puanı en düşük olan başta durur; yeni görev ilk ona verilir. Eşit puanda listedeki sıra korunur.'
const TITLE = 'Görevlendirme sırası'

// Görevlendirme sırası (E2, ADR-0023; Sıra screen type): the next person, the reader's own place and the equal share, then
// the order as a list that fills the panel (one line per person on desktop, two on a phone): rank, name, points,
// deviation from the equal share, this period's task count and last task.
// Rank 1 is the lowest total and gets the next job; this is an order of turns, not a success ranking. A row selects the
// person; what their record shows is the API's decision (ADR-0002). Passive people and the Excel download are in the
// answer only for managers.
// The selected person is the screen's own selection, the address path (/points/<id>), as Personel's (E3.5 bilet 13,
// ADR-0029 madde 6): wide with a mouse the list and the record in the queue layout, the page under the Sıra otherwise.
// A record opened from the person is a step over it (`acik`), and the person's row stays marked under it. With no one
// selected the order fills the screen. `children` is the selected person's record (the points layout's page).
export function PointsScreen({ children }: { children?: React.ReactNode }) {
  const { department, user } = usePortalContext()
  const points = usePoints(department)
  const recordLink = useRecordLink()
  const pathname = usePathname()
  const opening = useScreenOpening()
  const split = opening === null ? null : opening === 'bolme'
  const selectedId = pointsRecordId(pathname) ?? null
  const pane = !!split && !!selectedId
  // A record opened over the person (a stack step) names the pane for what it holds.
  const opened = openRecordOf(useSearchParams().toString())
  // From the full list a row opens the record (a step in history, which close goes back over); beside the record a
  // choice replaces the selection, as in Personel.
  const recordOf = (id: string) => {
    const { href, ...linkProps } = recordLink(pointsRecordHref(id, linkDepartment(user, department)), `points-person:${id}`, { mode: pane ? 'replace' : 'open' })
    return { href, linkProps, scroll: false, current: pane && id === selectedId }
  }
  // Up and down walk the list as in Personel and Onaylar (ADR-0024 madde 9); beside the record each step is a selection.
  const walk = (event: React.KeyboardEvent<HTMLDivElement>) => walkList(event, 'points-person:', pane)
  // The list moves into the queue's left pane when the record opens, so the row that opened it is drawn anew: focus
  // goes back to it, where the arrow keys continue.
  useLayoutEffect(() => {
    if (!pane || (document.activeElement && document.activeElement !== document.body)) return
    document.querySelector<HTMLElement>(`[data-record-focus="points-person:${selectedId}"]`)?.focus({ preventScroll: true })
  }, [pane, selectedId])

  const manager = points.data?.canViewDetails ?? false
  const actions = manager && (
    <Menu
      trigger={<Button type="button" variant="secondary"><Download aria-hidden="true" />İndir</Button>}
      items={[{ label: 'Görevlendirme sırasını indir', href: `/api/export-excel?type=ranking&department=${department}`, download: true }]}
    />
  )

  // As its own page (narrow, touch) the record is the whole screen; the list waits underneath in history.
  if (split === false && selectedId) return <>{children}</>
  if (split === null && selectedId) return <RecordSkeleton />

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

  const list = (
    <div onKeyDown={walk}>
      {/* The head of the order (Sıra screen type, gezinme modeli §1): who is next, the reader's own place when they are in
          the order, and the equal share with how it is worked out; one anatomy each (label, line, figure, meta), side by
          side, no boxes. The written rule sits under all three. */}
      {(next || fairShare) && (
        <div className="mb-8 lg:mb-10">
          {/* In the queue's narrow list pane the head keeps the phone's two columns, as the rows keep their two lines. */}
          <div className={cn('grid grid-cols-2 gap-x-6 gap-y-6', !pane && 'md:grid-cols-3 lg:gap-x-8')}>
            {next && (
              <section aria-label="Sıradaki kişi" className={cn('col-span-2 flex min-w-0 flex-col gap-1', !pane && 'md:col-span-1')}>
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
              {...recordOf(person.id)}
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
              <Row key={person.id} title={person.name} {...recordOf(person.id)} meta="Sırada değil" value={formatPoints(person.totalPoints)} />
            ))}
          </ul>
        </section>
      )}
    </div>
  )

  return (
    <div>
      <PageHeader title={TITLE} actions={actions} />
      {pane ? (
        <QueueLayout list={list} record={<PersonnelPane.Provider value>{children}</PersonnelPane.Provider>} recordLabel={opened ? recordNouns[opened.kind] : 'Seçili kişi'} listLabel="Kişiler" />
      ) : list}
    </div>
  )
}
