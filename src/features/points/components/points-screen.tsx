'use client'

import { useEffect } from 'react'
import { Download } from 'lucide-react'
import { EmptyLine, ErrorBlock, ListSkeleton, Menu, PageHeader, PointRow, QueueLayout, RecordSkeleton, Row, SectionLabel } from '@/components/design-system'
import { usePortalContext } from '@/components/app-shell/portal-context'
import { usePathname, useSearchParams } from 'next/navigation'
import { openRecordOf } from '@/components/entity/open-record-address'
import { useRecordLink, useRecordNavigationSession } from '@/components/entity/record-navigation-context'
import { useScreenOpening } from '@/components/entity/record-navigation'
import { recordNouns } from '@/components/entity/record-stack-step'
import { walkList } from '@/components/entity/list-walk'
import { PersonnelPane } from '@/features/people/components/personnel-pane'
import { linkDepartment, pointsRecordHref, pointsRecordId } from '@/lib/record-links'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { usePoints } from '@/features/points/queries/use-points'
import { deviationLabel, formatDay, formatDecimal, formatPoints, roleLabel } from '@/lib/format'
import { shownRole } from '@/lib/authorization/roles'

const RULE = 'Puanı en düşük olan başta durur; yeni görev ilk ona verilir. Eşit puanda listedeki sıra korunur.'
const TITLE = 'Görevlendirme sırası'

// E3.5 bilet 14: the desktop order opens beside its first person, as in Personel. The chosen person is
// the screen's own selection (/points/<id>); a record opened from them is a stack step in `acik`.
export function PointsScreen({ children }: { children?: React.ReactNode }) {
  const { department, user } = usePortalContext()
  const points = usePoints(department)
  const recordLink = useRecordLink()
  const navigation = useRecordNavigationSession()
  const pathname = usePathname()
  const opening = useScreenOpening()
  const split = opening === null ? null : opening === 'bolme'
  const selectedId = pointsRecordId(pathname) ?? null
  const search = useSearchParams().toString()
  const opened = openRecordOf(search)
  const active = (points.data?.people ?? []).filter((person) => person.isActive && person.rank).sort((a, b) => a.rank! - b.rank!)
  const next = active[0]
  const selectedInPane = split ? selectedId ?? next?.id : null

  useEffect(() => {
    if (!split || selectedId || !next) return
    const href = pointsRecordHref(next.id)
    const to = search ? `${href}?${search}` : href
    navigation?.open(to, 'replace')
  }, [split, selectedId, next, search, navigation])

  const recordOf = (id: string) => {
    const { href, ...linkProps } = recordLink(pointsRecordHref(id, linkDepartment(user, department)), `points-person:${id}`, { mode: split ? 'replace' : 'open' })
    return { href, linkProps, scroll: false, current: id === selectedInPane }
  }
  const walk = (event: React.KeyboardEvent<HTMLDivElement>) => walkList(event, 'points-person:', !!split)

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

  const inactive = points.data.people.filter((person) => !person.isActive)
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
          <div className={cn('grid grid-cols-2 gap-x-6 gap-y-6', !split && 'md:grid-cols-3 lg:gap-x-8')}>
            {next && (
              <section aria-label="Sıradaki kişi" className={cn('col-span-2 flex min-w-0 flex-col gap-1', !split && 'md:col-span-1')}>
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
              role={shownRole(person.role, person.id) === 'admin' ? roleLabel('admin', department) : undefined}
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

  const record = selectedId ? children : next ? <RecordSkeleton /> : <EmptyLine text="Personel kaydı yok." />
  return (
    <div>
      <PageHeader title={TITLE} actions={actions} />
      {split ? (
        <QueueLayout list={list} record={<PersonnelPane.Provider value>{record}</PersonnelPane.Provider>} recordLabel={opened ? recordNouns[opened.kind] : 'Seçili kişi'} listLabel="Kişiler" />
      ) : list}
    </div>
  )
}
