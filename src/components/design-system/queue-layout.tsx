'use client'

import { createContext, useContext, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

export type QueueLayoutProps = {
  list: ReactNode
  // A bar for what is chosen in the list (bulk decision), pinned under the list pane, never under the record.
  listFooter?: ReactNode
  // The selected record; the screen leaves room in it for the record's related sections.
  record: ReactNode
  // The record region's name ("Seçili bildirim"), so a screen reader can jump between the two panes.
  recordLabel: string
  // The list region's name ("Kişiler"); without it the list pane is not a region of its own.
  listLabel?: string
  // The record's decision bar, pinned under the record pane and never scrolled away.
  footer?: ReactNode
}

// A queue (gezinme modeli §1, ADR-0024): the list on the left (--queue-w), the selected record on the right. It fills the
// inset panel under the page's head row, and each pane scrolls on its own, so the list never leaves the screen while a
// long record is read. Only for a wide window and a mouse (useQueueSplit); the screen draws list and record as separate
// pages otherwise.
export function QueueLayout({ list, listFooter, record, recordLabel, listLabel, footer }: QueueLayoutProps) {
  const ListPane = listLabel ? 'section' : 'div'
  const [footerSlot, setFooterSlot] = useState<HTMLDivElement | null>(null)
  return (
    <div data-part="queue-layout" className="-mx-8 -mt-6 -mb-8 grid h-(--queue-h) grid-cols-[var(--queue-w)_minmax(0,1fr)] border-t border-hairline">
      <ListPane data-slot="queue-list" aria-label={listLabel} className="flex min-h-0 flex-col border-r border-hairline">
        {/* A queue is a wide window with a mouse: a row's title is one line, cut with "…" (DESIGN.md Satır). */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pt-4 pb-8 **:data-[slot=title]:line-clamp-1">{list}</div>
        {listFooter && <div data-part="list-footer" className="shrink-0 border-t border-hairline px-6 py-3">{listFooter}</div>}
      </ListPane>
      <section data-slot="queue-record" aria-label={recordLabel} className="flex min-h-0 min-w-0 flex-col">
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-8 pt-6 pb-8">
          <div className="max-w-(--read-w)"><FooterSlot.Provider value={footerSlot}>{record}</FooterSlot.Provider></div>
        </div>
        {/* The record's own bar (QueueRecordFooter) lands here too; with nothing in it the bar is not drawn. */}
        <div ref={setFooterSlot} data-part={footer ? 'record-footer' : undefined} className="shrink-0 border-t border-hairline px-8 py-3 empty:hidden">
          {footer && <div className="max-w-(--read-w)">{footer}</div>}
        </div>
      </section>
    </div>
  )
}

const FooterSlot = createContext<HTMLElement | null>(null)

// A record drawn in the queue's record pane whose decision bar is its own (a task awaiting a decision, opened as a step
// of the stack in Personel or the Sıra): the bar is pinned under the pane, as the screen's own `footer` is.
export function QueueRecordFooter({ children }: { children: ReactNode }) {
  const slot = useContext(FooterSlot)
  return slot && children ? createPortal(<div data-part="record-footer" className="max-w-(--read-w)">{children}</div>, slot) : null
}
