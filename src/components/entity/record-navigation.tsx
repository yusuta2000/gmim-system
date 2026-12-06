'use client'

import { createContext, useContext, useLayoutEffect, useRef } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { X } from 'lucide-react'
import { usePortalContext } from '@/components/app-shell/portal-context'
import { BackLink, RecordContainer, recordHeadButton, useDesktopPointer, useQueueSplit } from '@/components/design-system'
import { isPrimaryLink } from '@/components/entity/record-navigation-context'
import { useCameFrom, useRecordNavigationSession, useRecordReturn } from '@/components/entity/record-navigation-context'
import { getNavigationItems, isCurrentPath } from '@/components/navigation/nav-config'
import { openingFor, screenTypeOf, type Opening } from '@/components/entity/record-opening'

// ADR-0029 madde 5: a screen reached by a command from another screen names the way back ("‹ Gelen kutusu",
// "‹ Emre Aydın"). Nothing when the screen was opened from the menu, or while a record opened here is on top of it.
export function ScreenReturn() {
  const pathname = usePathname()
  const returnTo = useRecordReturn()
  if (!returnTo || returnTo.href.split('?')[0] === pathname) return null
  return <BackLink href={returnTo.href} label={returnTo.label} onClick={returnTo.onClick} />
}

// How a record opens on the current screen (ADR-0029 madde 2), null until the window is measured. Every container reads
// it here. The side-by-side threshold is ADR-0024's; Takvim's and Gelen kutusu's preview keeps its own (madde 9).
export function useScreenOpening(): Opening | null {
  const screen = screenTypeOf(usePathname())
  const pointer = useDesktopPointer()
  const split = useQueueSplit()
  return openingFor(screen, openingFor(screen, true) === 'onizleme' ? pointer : split)
}

type RecordNavigationProps = {
  list: React.ReactNode
  backHref: string
  backLabel: string
  tracked?: boolean
  returnToPrevious?: boolean
  pageTitle?: string
  // The list-side Peek retains its last key while closing. Before the first open there is no panel to retain.
  recordKey?: string
  title?: string
  open?: boolean
  phoneSheet?: boolean
  onClose?: () => void
  returnFocusHref?: string
  footer?: React.ReactNode
  // The source screen's opening (ADR-0029 madde 2), null while the window is not measured yet. Without it a desktop
  // mouse gets the Peek panel and anything else the page, as before the table.
  opening?: Opening | null
  // The step under the open record in a container's stack (ADR-0029 madde 3): "‹ <its name>" in the panel's head.
  stepBack?: { href: string; label: string }
  children: React.ReactNode | ((headingLevel: 1 | 2) => React.ReactNode)
}

export function RecordNavigation({ list, backHref, backLabel, tracked, returnToPrevious, pageTitle, recordKey, title, open = true, phoneSheet, onClose, returnFocusHref, footer, opening, stepBack, children }: RecordNavigationProps) {
  const router = useRouter()
  const pathname = usePathname()
  const { user } = usePortalContext()
  const pointer = useDesktopPointer()
  const desktop = opening === undefined ? pointer : opening === null ? null : opening !== 'sayfa'
  // The whole page at every width (a list screen's record, ADR-0029 madde 2).
  const page = opening === 'sayfa'
  const navigation = useRecordNavigationSession()
  const cameFrom = useCameFrom(pathname)
  // A record opened from Onaylar's notification goes back to it (E1). On the other screens only a tracked record follows
  // where it came from, and its panel names no way back: Görevler, Personel and Takvim stay as they were until E4.
  const fromQueue = navigation?.origin && screenTypeOf(navigation.origin.href.split('?')[0]) === 'kuyruk' ? navigation.origin : undefined
  const origin = tracked ? navigation?.origin : fromQueue
  // Madde 5: a tracked record reached by a command from another screen ("Kendi ekranında aç" in Gelen kutusu's preview)
  // names that way back in its panel too (Görevler's Peek until E4, madde 9).
  const fromScreen = tracked && origin && screenTypeOf(origin.href.split('?')[0]) !== screenTypeOf(pathname) ? origin : undefined
  const close = onClose ?? ((tracked || fromQueue) && navigation ? () => navigation.close(backHref) : undefined)

  if (open && desktop === null && !phoneSheet && !page) return <div data-part="record-placeholder" aria-busy="true" className="min-h-[50dvh]" />

  if (open && (page || desktop === false) && !phoneSheet) {
    const previous = returnToPrevious ? cameFrom : null
    const previousList = previous ? getNavigationItems(user).find((item) => isCurrentPath(previous.split('?')[0], item.href)) : undefined
    return (
      <RecordContainer mode="page" backHref={origin?.href ?? (previousList && previous ? previous : backHref)} backLabel={origin?.label ?? previousList?.label ?? backLabel} onClose={close} recordKey={tracked ? recordKey : undefined} footer={footer}>
        {pageTitle && <h1 className="sr-only">{pageTitle}</h1>}
        {typeof children === 'function' ? children(1) : children}
      </RecordContainer>
    )
  }

  // Bölme (the Sıra, ADR-0029 madde 2): the screen draws its list and this record in the queue layout Onaylar and
  // Personel use (QueueLayout); the list keeps its place in the tree, so its scroll, selection and focus stay while
  // records open, change and close.
  if (opening === 'bolme') {
    const shown = open && !!recordKey
    const pane = shown ? {
      record: (
        <OpenRecordPaneView recordKey={recordKey} stepBack={stepBack} onClose={close ?? (() => router.push(backHref, { scroll: false }))}>
          {typeof children === 'function' ? children(2) : children}
        </OpenRecordPaneView>
      ),
      footer,
    } : null
    return <OpenRecordPane.Provider value={pane}>{list}</OpenRecordPane.Provider>
  }

  return (
    <>
      {list}
      {(desktop || (phoneSheet && desktop === false)) && recordKey && (
        <RecordContainer
          mode={desktop ? 'panel' : 'sheet'}
          open={open}
          title={title}
          recordKey={recordKey}
          // Opened from another screen (Onaylar's notification) or over another record: the way back names it, beside the
          // close button.
          backHref={desktop ? fromQueue?.href ?? stepBack?.href ?? fromScreen?.href : undefined}
          backLabel={desktop ? fromQueue?.label ?? stepBack?.label ?? fromScreen?.label : undefined}
          onClose={close ?? (() => router.push(backHref, { scroll: false }))}
          returnFocus={returnFocusHref ? () => [...document.querySelectorAll<HTMLAnchorElement>('main a[href]')].find((link) => link.getAttribute('href') === returnFocusHref) ?? null : undefined}
          footer={footer}
        >
          {typeof children === 'function' ? children(2) : children}
        </RecordContainer>
      )}
    </>
  )
}

// The record open in a screen that draws it in its own pane (the Sıra's QueueLayout), null while none is open. The
// screen places `record` in the pane and `footer` under it; the head, focus and close are the record's.
type OpenRecordPaneValue = { record: React.ReactNode; footer?: React.ReactNode }
const OpenRecordPane = createContext<OpenRecordPaneValue | null>(null)
export const useOpenRecordPane = () => useContext(OpenRecordPane)

// The pane's head: the step under it ("‹ Emre Aydın", madde 3) and the close button (Esc does the same, madde 4). Focus
// follows the record to its heading, so a screen reader starts at its name; closing gives it back to the row
// (navigation session).
function OpenRecordPaneView({ recordKey, stepBack, onClose, children }: { recordKey?: string; stepBack?: { href: string; label: string }; onClose: () => void; children: React.ReactNode }) {
  const pane = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const heading = pane.current?.querySelector<HTMLElement>('h1, h2, h3')
    if (!heading) return
    if (!heading.hasAttribute('tabindex')) heading.tabIndex = -1
    heading.focus({ preventScroll: true })
  }, [recordKey])
  return (
    <div ref={pane} data-part="open-record-pane" className="flex flex-col gap-4">
      <div data-slot="record-head" className="flex min-w-0 items-center gap-2">
        <span className="flex min-w-0 flex-1">
          {stepBack && <BackLink href={stepBack.href} label={stepBack.label} onClick={(event) => { if (isPrimaryLink(event)) { event.preventDefault(); onClose() } }} />}
        </span>
        <button type="button" aria-label="Paneli kapat (Esc)" onClick={onClose} className={recordHeadButton}>
          <X aria-hidden="true" className="size-[18px]" strokeWidth={1.75} />
        </button>
      </div>
      {children}
    </div>
  )
}
