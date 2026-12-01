import { Fragment, type ReactNode } from 'react'
import type { Perspective, Status as StatusKey, TaskOrigin } from '@/lib/format'
import { Status } from '@/components/design-system/status'
import { cn } from '@/lib/utils'

export type RecordKeyRow = { label: string; value: string; detail?: string }
export type RecordRow = { label: string; value: ReactNode }

export type RecordGridProps = {
  title: string
  // Lets the record container move focus to the heading when the record opens (canvas baslik-id).
  titleId?: string
  // The title is cut at three lines; a record that is the whole page shows it in full (canvas tam-baslik).
  fullTitle?: boolean
  // 1 when the record is the whole page (it is then the page's one h1); 2 inside a panel beside a page with its own.
  headingLevel?: 1 | 2
  status?: StatusKey
  perspective?: Perspective
  origin?: TaskOrigin
  // What kind of record this is, after the status in the badge row ("Gözetmenlik, mesai dışı").
  kind?: string
  // "Ne zaman" and "Nerede": the values the record is about, set as key values with an optional muted line under.
  keyRows: RecordKeyRow[]
  rows: RecordRow[]
  description?: string
}

// A code like "B-204" or "Ş-12" must not break at its hyphen. It is wrapped in a no-wrap span; the text itself is
// left as written, so search, copy and screen readers still read a plain hyphen. A time range ("10:00-12:00") is
// not a code: a token touching a colon is skipped.
const codePattern = /(?<![\p{L}\d:])([\p{L}\d]+-[\p{L}\d]+)(?![\p{L}\d:])/gu
function keepCodesWhole(text: string): ReactNode[] {
  // split with one capture group puts the codes at the odd indexes.
  return text.split(codePattern).map((part, index) =>
    index % 2 ? <span key={index} data-slot="code" className="whitespace-nowrap">{part}</span> : part,
  )
}

// Canvas part KayitIzgara (brief §9.3). The record head (title, then status and kind) and ONE property grid: a label
// column of 96px (phone) or 112px (desktop), 12px between columns and rows, and 20px more between the key rows and the
// rest. No background box. Title, badge row and labels share one left edge; every value starts on one vertical line.
// Values are proportional figures: "B-204" and "GEM 312E" are text, not a column of numbers.
export function RecordGrid({ title, titleId, fullTitle, headingLevel = 2, status, perspective = 'self', origin, kind, keyRows, rows, description }: RecordGridProps) {
  const others: RecordRow[] = description ? [...rows, { label: 'Açıklama', value: description }] : rows
  const Heading = headingLevel === 1 ? 'h1' : 'h2'

  return (
    <div data-part="record-grid" className="flex min-w-0 flex-col gap-6">
      <div className="flex min-w-0 flex-col gap-2">
        {/* Focus lands here only by script, when the record opens (for a screen reader); the heading is not a control, and in
            the panel the scrolling body cut its ring at the top edge, so no ring is drawn. */}
        <Heading
          id={titleId}
          tabIndex={-1}
          data-clamp={fullTitle ? undefined : '3'}
          className={cn('text-focus-title text-balance wrap-anywhere text-ink focus-visible:outline-none', !fullTitle && 'line-clamp-3')}
        >
          {title}
        </Heading>
        {(status || kind) && (
          <div data-slot="record-meta" className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-meta text-ink-muted">
            {status && <Status status={status} perspective={perspective} origin={origin} />}
            {kind && <span className="min-w-0 wrap-anywhere">{kind}</span>}
          </div>
        )}
      </div>
      <dl className="grid grid-cols-[96px_minmax(0,1fr)] items-baseline gap-3 lg:grid-cols-[112px_minmax(0,1fr)]">
        {keyRows.map((row) => (
          <Fragment key={row.label}>
            <dt data-row="key" className="text-meta text-ink-muted">{row.label}</dt>
            <dd className="flex min-w-0 flex-col wrap-anywhere">
              <span className="text-key-value text-ink">{keepCodesWhole(row.value)}</span>
              {row.detail && <span className="text-meta text-ink-muted">{row.detail}</span>}
            </dd>
          </Fragment>
        ))}
        {others.map((row, index) => {
          const afterKey = index === 0 && keyRows.length > 0
          return (
            <Fragment key={row.label}>
              <dt data-row="other" data-after-key={afterKey || undefined} className={cn('text-meta text-ink-muted', afterKey && 'mt-5')}>
                {row.label}
              </dt>
              <dd data-after-key={afterKey || undefined} className={cn('min-w-0 text-body text-ink wrap-anywhere whitespace-pre-line', afterKey && 'mt-5')}>
                {row.value}
              </dd>
            </Fragment>
          )
        })}
      </dl>
    </div>
  )
}
