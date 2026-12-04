import { useId, type ReactNode } from 'react'
import { EmptyLine } from '@/components/design-system/empty-line'
import { Row, type RowProps } from '@/components/design-system/row'
import { SectionLabel } from '@/components/design-system/section-label'
import { Status } from '@/components/design-system/status'

export type RelatedTaskRow = Pick<RowProps, 'title' | 'href' | 'scroll' | 'replace' | 'linkProps' | 'meta' | 'value' | 'status' | 'perspective' | 'origin'> & {
  // Like the notice the section is read beside (E1 "Benzer görev"): marked and shown first.
  similar?: boolean
}

export type RelatedTasksProps = {
  heading: string
  level?: 2 | 3
  // As the server ordered them: the similar ones first, then the newest. The part shows the first view of these.
  rows: RelatedTaskRow[]
  // Every task in the range, for "Tümü (N)"; it may be more than `rows`.
  total: number
  // The rows were compared with a notice, so "no similar one" is worth saying.
  compared?: boolean
  // Said in the list's place when there is no task at all ("Bu dönem görev yok").
  emptyText: string
  // Makes "Tümü (N)" a control (a link or a button that opens every task); without it the count is plain text.
  renderAll?: (label: string) => ReactNode
}

export const FIRST_VIEW = 5

// The first view (E1 spec, "İlk görünüm"): every similar task, then the newest up to five rows in all. More than five
// similar: the first five, and how many similar ones are left out.
export function firstView<T extends { similar?: boolean }>(rows: T[], limit = FIRST_VIEW) {
  const similar = rows.filter((row) => row.similar)
  if (similar.length > limit) return { shown: similar.slice(0, limit), moreSimilar: similar.length - limit }
  return { shown: [...similar, ...rows.filter((row) => !row.similar).slice(0, limit - similar.length)], moreSimilar: 0 }
}

// Canvas part "İlişkili görev bölümü": a person's tasks beside a record (Onaylar's notice, E3's person). A section label
// with "Tümü (N)" at its end, then plain rows: day, barem, points, status. A similar task says "Benzer" in words, in the
// waiting status's colour, at the start of its meta line. Data and links come from the screen; the part knows no API.
export function RelatedTasks({ heading, level = 2, rows, total, compared = false, emptyText, renderAll }: RelatedTasksProps) {
  const id = useId()
  const { shown, moreSimilar } = firstView(rows)
  const allLabel = `Tümü (${total})`
  return (
    <section aria-labelledby={id} data-part="related-tasks" className="min-w-0">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-x-3">
        <SectionLabel level={level} id={id} className="">{heading}</SectionLabel>
        {total > 0 && (renderAll ? renderAll(allLabel) : <span className="text-meta">{allLabel}</span>)}
      </div>
      {rows.length === 0 ? <EmptyLine text={emptyText} /> : (
        <>
          {compared && !rows.some((row) => row.similar) && <EmptyLine text="Benzer görev yok" />}
          <ul>
            {shown.map(({ similar, ...row }, index) => (
              <Row key={`${index}-${row.href ?? row.title}`} {...row} mark={similar ? <Status status="pending" variant="text" label="Benzer" slot="mark" /> : undefined} />
            ))}
          </ul>
          {moreSimilar > 0 && <p className="py-2 text-meta">{moreSimilar} benzer daha</p>}
        </>
      )}
    </section>
  )
}
