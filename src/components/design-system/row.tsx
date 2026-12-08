import Link from 'next/link'
import { Check } from 'lucide-react'
import type { Perspective, Status as StatusKey, TaskOrigin } from '@/lib/format'
import { StatusTag, StatusText } from '@/components/design-system/status'
import { isWaiting } from '@/lib/format'
import { cn } from '@/lib/utils'

// One box carries the hover and the open row's tint in every list (Row and PointRow), so both are always the row's full
// width: the box, the link and the aside alike (spec E3.6: a tint on the link alone covered 68-93 % of an Onaylar or
// Personel row). The hit area runs 12px past the text on both sides. A press tints it only when it lands on the row's
// target (`data-slot="target"`), not on an aside.
export function lineBoxTint({ selected, interactive }: { selected: boolean; interactive: boolean }) {
  return cn('-mx-3 rounded-control px-3', selected ? 'bg-surface-selected' : interactive && 'hover-instant hover:bg-surface-hover has-[[data-slot=target]:active]:bg-surface-hover')
}

export type RowProps = {
  title: string
  href?: string
  // false keeps the page where it is: a Peek link (`?acik=`) opens beside the list, not at its top (C6).
  scroll?: boolean
  replace?: boolean
  current?: boolean
  linkProps?: Pick<React.ComponentProps<typeof Link>, 'onClick'> & { 'data-record-focus'?: string }
  meta?: string
  // A word at the start of the meta line, before the status (a similar task's "Benzer"): words, never
  // colour alone. The caller gives it `data-slot="mark"`.
  mark?: React.ReactNode
  // Longer text under the meta that wraps and is not cut (a problem, a reason); line breaks are kept. Plain text only: it sits inside the row's one target.
  detail?: string
  value?: string
  // The value is the right-hand column of numbers ("2 puan"), set in tabular figures (brief §9.1); false for text like "A-101".
  numericValue?: boolean
  status?: StatusKey
  perspective?: Perspective
  origin?: TaskOrigin
  // A press on the row. A link row still navigates; a row with no href but an onClick is one button.
  onClick?: () => void
  // Set on a list that tracks reading (notifications). true: a small dot and a hidden "Okunmamış" before the title, so
  // colour is not the only sign. false: the dot's room stays, so titles keep one left edge.
  unread?: boolean
  selectable?: boolean
  selected?: boolean
  onSelectedChange?: (selected: boolean) => void
  // A control beside the row, outside its one target (Onaylar's editable points). It replaces `value`.
  aside?: React.ReactNode
  // A non-interactive cue at the trailing edge inside the row's target (e.g. a navigation chevron).
  trailing?: React.ReactNode
  // Wrap the meta line instead of cutting it: an e-mail is told apart by its end (Personel, spec D9).
  wrapMeta?: boolean
  // The row was decided and is on its way out: it fades and folds its height (220 ms) so the rows below close the gap
  // (globals.css .ds-row). It takes no input meanwhile. The screen drops it once the exit is over.
  leaving?: boolean
}

// Canvas part Satir. One list row: title, a meta line, one value on the right (brief §9.2, at most three parts).
// A waiting status is a small tag at the start of the meta line; a finished one is coloured text before the meta,
// joined by a comma ("Onaylandı, 27 Kas"). Rows are <li> siblings inside a <ul>; a hairline separates them and the last
// has none. The row is one target: a link when it has an href, a checkbox label in selection mode, otherwise plain.
// Long titles: one line at every width, then an ellipsis (DESIGN.md "Satır"; E3.6 görsel inceleme 3); on a narrow list
// the meta is the second line. The full title is the element's title attribute and stays whole for a screen reader.
export function Row({ title, href, scroll, replace, current, linkProps, meta, mark, detail, value, numericValue = true, status, perspective = 'self', origin, onClick, unread, selectable, selected = false, onSelectedChange, aside, trailing, wrapMeta = false, leaving = false }: RowProps) {
  const waiting = status ? isWaiting(status) : false
  const finished = status && !waiting
  // The drawn box. In selection mode the real checkbox lies over the whole row (below), so the target is the row, never
  // 20px; a queue row (selectable with an href) keeps the box as a target of its own beside the link.
  const box = (
    <span
      aria-hidden="true"
      className={cn(
        'flex size-5 shrink-0 items-center justify-center rounded-control border border-control-border bg-surface text-on-accent lg:size-4',
        'group-has-checked/select:border-dept group-has-checked/select:bg-dept',
        'group-has-focus-visible/select:outline-2 group-has-focus-visible/select:outline-offset-2 group-has-focus-visible/select:outline-dept',
      )}
    >
      <Check strokeWidth={2.5} className="hidden size-3.5 group-has-checked/select:block lg:size-3" />
    </span>
  )

  const body = (
    <span data-slot="body" className={cn('flex min-w-0 items-center gap-3 py-3.5 lg:py-2.5 @min-list-wide/row:min-h-11 @min-list-wide/row:py-0', detail && '@min-list-wide/row:py-2.5', !aside && 'border-b border-hairline group-last/row:border-transparent')}>
      {selectable && !href && box}
      {/* A list that tracks reading gives every row the dot's room, so read and unread titles share one left edge. */}
      {unread !== undefined && <span data-part="unread-dot" data-unread={unread} aria-hidden="true" className={cn('size-1.5 shrink-0 rounded-full bg-ink', !unread && 'invisible')} />}
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        {/* A wide list (ADR-0017 1-A): title and meta on one line, the meta at its right end. The switch follows the row's own width
            (container query), not the window's: in a 420 px Peek or the notification panel the row keeps two lines, as on the phone. */}
        <span data-slot="line" className="contents @min-list-wide/row:flex @min-list-wide/row:min-w-0 @min-list-wide/row:items-center @min-list-wide/row:gap-4">
          <span data-slot="title" title={title} className="truncate text-list-title @min-list-wide/row:min-w-0 @min-list-wide/row:flex-1">
            {unread && <span className="sr-only">Okunmamış, </span>}
            {title}
          </span>
          {(meta || status || mark) && (
            <span data-slot="meta" className="flex min-w-0 items-center gap-2 text-meta @min-list-wide/row:max-w-1/2 @min-list-wide/row:justify-end">
              {mark}
              {waiting && <StatusTag status={status!} perspective={perspective} origin={origin} />}
              <span className={cn('min-w-0', wrapMeta ? 'wrap-anywhere' : 'truncate')}>
                {finished && <StatusText status={status!} perspective={perspective} origin={origin} />}
                {finished && meta ? `, ${meta}` : meta}
              </span>
            </span>
          )}
        </span>
        {detail && <span data-slot="detail" className="whitespace-pre-line text-meta wrap-anywhere">{detail}</span>}
      </span>
      {value && !aside && (
        <span data-slot="value" data-numeric={numericValue} className={cn('shrink-0 whitespace-nowrap text-meta', numericValue && 'tabular-nums')}>
          {value}
        </span>
      )}
      {trailing && !value && !aside && (
        <span data-slot="trailing" className="inline-flex shrink-0 items-center text-ink-muted">
          {trailing}
        </span>
      )}
    </span>
  )

  // The hit area runs 12px past the text on both sides (canvas: margin 0 -12px, padding 0 12px), so the text keeps the
  // page's left edge while the tint behind it reaches a little beyond it. The target paints no tint: the line-box does.
  const target = '-mx-3 block rounded-control px-3 text-ink'

  const link = href && (
    // Beside an aside the ring is drawn inside the link, so it never lies over the aside's figures.
    <Link data-slot="target" href={href} scroll={scroll} replace={replace} aria-current={current || undefined} onClick={onClick} {...linkProps} className={cn(target, aside && 'focus-visible:-outline-offset-2')}>{body}</Link>
  )

  const row = selectable && link ? (
    <div className="flex min-w-0 items-center">
      <label className="group/select relative -ml-3 flex size-11 shrink-0 cursor-pointer items-center justify-center lg:not-any-pointer-coarse:-ml-2 lg:not-any-pointer-coarse:size-8">
        <input
          type="checkbox"
          checked={selected}
          onChange={(event) => onSelectedChange?.(event.currentTarget.checked)}
          className="absolute inset-0 size-full cursor-pointer appearance-none rounded-control opacity-0"
        />
        {box}
        <span className="sr-only">{title}</span>
      </label>
      <div className="min-w-0 flex-1 pl-3">{link}</div>
    </div>
  ) : selectable ? (
    <label data-slot="target" className={cn(target, 'group/select relative block cursor-pointer lg:min-h-11')}>
      <input
        type="checkbox"
        checked={selected}
        onChange={(event) => onSelectedChange?.(event.currentTarget.checked)}
        className="absolute inset-0 size-full cursor-pointer appearance-none rounded-control opacity-0"
      />
      {body}
    </label>
  ) : link ? link : onClick ? (
    <button type="button" data-slot="target" onClick={onClick} className={cn(target, 'w-full text-left')}>{body}</button>
  ) : (
    <div className="-mx-3 px-3">{body}</div>
  )

  const lineBox = (
    <div data-slot="line-box" className={cn(lineBoxTint({ selected: !!(current && href), interactive: !!(href || onClick || selectable) }), 'flex min-w-0 items-center gap-3')}>
      <div className="min-w-0 flex-1">{row}</div>
      {aside && <div data-slot="aside" className="shrink-0">{aside}</div>}
    </div>
  )

  // With an aside the hairline runs under both, so the row still reads as one line.
  return (
    <li data-part="row" data-leaving={leaving ? '' : undefined} inert={leaving} className="ds-row group/row @container/row list-none">
      {aside ? <div className="border-b border-hairline group-last/row:border-transparent">{lineBox}</div> : lineBox}
    </li>
  )
}
