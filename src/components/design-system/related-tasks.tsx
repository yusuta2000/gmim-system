import { useId, useRef } from 'react'
import { Search, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { EmptyLine } from '@/components/design-system/empty-line'
import { Row, type RowProps } from '@/components/design-system/row'
import { SectionLabel } from '@/components/design-system/section-label'
import { fieldControl } from '@/components/design-system/field'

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
  // One meta line under the heading (a person's record: how many of these count, "12 onaylı görev").
  summary?: string
  // Makes "Tümü (N)" a button that opens every task in place; without it the count is plain words.
  onExpand?: () => void
  // Every task is open: `rows` is one page, drawn whole, with a search in the description and the pages. The screen
  // keeps this state (in the address) and fetches the page; "Daralt" calls onCollapse.
  expanded?: RelatedTasksExpanded
}

export type RelatedTasksExpanded = {
  search: string
  onSearch: (search: string) => void
  page: number
  pageCount: number
  onPage: (page: number) => void
  onCollapse: () => void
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
// with "Tümü (N)" at its end, then plain rows: day, barem, points, status. A similar task says "Benzer" in words at the
// start of its meta line, in the meta's own colour: a status colour would read as a status ("Onay bekliyor"). Data and links come from the screen; the part knows no API.
export function RelatedTasks({ heading, level = 2, rows, total, compared = false, emptyText, summary, onExpand, expanded }: RelatedTasksProps) {
  const id = useId()
  const searchField = useRef<HTMLInputElement>(null)
  const { shown, moreSimilar } = expanded ? { shown: rows, moreSimilar: 0 } : firstView(rows)
  const allLabel = `Tümü (${total})`
  // The toggle's text keeps the rows' right edge; its tint reaches past it like a row's (-mx-3). It bleeds above and
  // below the label's line the same way, so the label keeps its 8 px to the first row (DESIGN.md "bölüm etiketi").
  const bleed = '-mr-3 -my-[calc((var(--control-h)-var(--lh-section-label))/2)]'
  const toggle = expanded
    ? <Button variant="ghost" size="sm" className={bleed} aria-expanded="true" aria-controls={`${id}-rows`} onClick={expanded.onCollapse}>Daralt</Button>
    : onExpand && <Button variant="ghost" size="sm" className={bleed} aria-expanded="false" aria-controls={`${id}-rows`} onClick={onExpand}>{allLabel}</Button>
  return (
    <section aria-labelledby={id} data-part="related-tasks" className="min-w-0">
      <div className="flex flex-wrap items-start justify-between gap-x-3">
        <SectionLabel level={level} id={id}>{heading}</SectionLabel>
        {(expanded || total > 0) && (toggle || <span className="text-meta">{allLabel}</span>)}
      </div>
      {summary && <p className="-mt-1 mb-2 text-meta">{summary}</p>}
      <div id={`${id}-rows`}>
        {expanded && (
          <div className="relative mb-2 min-w-0">
            <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-muted" />
            {/* The browser's own clear button is hidden (its colour is the browser's, and Firefox has none); ours is a
                real button, in the palette, that gives focus back to the field. */}
            <input
              ref={searchField}
              aria-label="Görevlerde ara"
              type="search"
              enterKeyHint="search"
              value={expanded.search}
              onChange={(event) => expanded.onSearch(event.target.value)}
              className={`${fieldControl} pl-9 pr-(--control-h) [&::-webkit-search-cancel-button]:appearance-none`}
              placeholder="Açıklamada ara"
            />
            {expanded.search && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Aramayı temizle"
                className="absolute top-0 right-0 text-ink-muted hover:text-ink"
                onClick={() => { expanded.onSearch(''); searchField.current?.focus() }}
              >
                <X aria-hidden="true" />
              </Button>
            )}
          </div>
        )}
        {rows.length === 0 ? <EmptyLine text={expanded?.search ? 'Aramaya uyan görev yok' : emptyText} /> : (
          <>
            {compared && !expanded && !rows.some((row) => row.similar) && <EmptyLine text="Benzer görev yok" />}
            <ul>
              {shown.map(({ similar, ...row }, index) => (
                <Row key={`${index}-${row.href ?? row.title}`} {...row} mark={similar ? <span data-slot="mark" className="shrink-0 text-meta">Benzer</span> : undefined} />
              ))}
            </ul>
            {moreSimilar > 0 && <p className="py-2 text-meta">{moreSimilar} benzer daha</p>}
          </>
        )}
        {expanded && expanded.pageCount > 1 && (
          <nav aria-label="Görev sayfaları" className="flex items-center justify-between gap-3 pt-3">
            <p className="text-meta">Sayfa {expanded.page} / {expanded.pageCount}</p>
            <div className="flex gap-2">
              <Button variant="secondary" disabled={expanded.page <= 1} onClick={() => expanded.onPage(expanded.page - 1)}>Önceki</Button>
              <Button variant="secondary" disabled={expanded.page >= expanded.pageCount} onClick={() => expanded.onPage(expanded.page + 1)}>Sonraki</Button>
            </div>
          </nav>
        )}
      </div>
    </section>
  )
}
