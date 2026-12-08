'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { ChevronLeft, MoreHorizontal, X } from 'lucide-react'
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import { Menu as MenuRoot, MenuContent, MenuItem, MenuTrigger } from '@ui-sdk/react/menu'
import { Drawer, DrawerBackdrop, DrawerClose, DrawerContent, DrawerTitle } from '@ui-sdk/react/drawer'
import { useCameFrom } from '@/components/entity/record-navigation-context'
import { pageHeading } from './decision-dialog'
import { phoneBarSlot } from './phone-bar'
import { cn } from '@/lib/utils'
import { menuItemClass } from './menu'
import { useReducedMotion } from './use-reduced-motion'

export type RecordContainerProps = {
  mode: 'panel' | 'page' | 'sheet'
  // The panel or sheet's accessible title.
  title?: string
  // The name in a full record page's desktop breadcrumb.
  pageCrumb?: string
  // Panel only. false plays the exit and then removes the panel; a screen may also simply stop rendering it.
  open?: boolean
  // Panel only. A new key (another row pressed while the panel is open) moves focus into the new record.
  recordKey?: string
  backHref?: string
  backLabel?: string
  onClose?: () => void
  // Explicit target for focus on close. Otherwise the opening row, then the page heading.
  returnFocus?: () => HTMLElement | null
  // A bar pinned under the record (the Triage ActionBar): at the panel's foot, or on the phone over the tab bar (over the
  // keyboard while it is open, and alone at the bottom of a short screen: globals.css, ADR-0009).
  footer?: React.ReactNode
  children: React.ReactNode
}

// jsdom and reduced-motion-off browsers without the stylesheet report no animation: then nothing waits for animationend.
function animates(el: HTMLElement | null) {
  if (!el) return false
  const name = getComputedStyle(el).animationName
  return !!name && name !== 'none'
}

// The open motion is for an open the person asked for. A record already open when the page loads (a link from an
// e-mail, a reload) is simply there; a browser without user activation never animates it either.
function userOpened() {
  return typeof navigator !== 'undefined' && !!(navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation?.hasBeenActive
}

const noSubscribe = () => () => {}

// The record's own actions (edit, the "•••" menu) live in the container's head row, beside the close button or the way
// back (ADR-0017 3-B). The record draws them where its data is; RecordActions moves them up into the head.
// undefined: no container around the record, so the actions stay where they are drawn.
const ActionsSlot = createContext<HTMLElement | null | undefined>(undefined)

// A container of its own (a screen's side pane) hands the record its head row's slot the same way.
export const RecordActionsSlot = ActionsSlot.Provider

export function RecordActions({ children }: { children: React.ReactNode }) {
  const slot = useContext(ActionsSlot)
  if (slot === undefined) return <>{children}</>
  return slot ? createPortal(children, slot) : null
}

// A pane's close button, drawn by the record in its own head row beside its actions (the Sıra's pane, E3.5 bilet 13),
// so the record's name starts at the pane's top as in Personel's. null: the record's container has its own close.
const HeadClose = createContext<React.ReactNode>(null)
export const RecordHeadClose = HeadClose.Provider
export const useRecordHeadClose = () => useContext(HeadClose)

// The head's icon buttons: 32 px with a mouse, 44 px with any touch pointer, like the close button.
export const recordHeadButton =
  'pressable inline-flex size-8 shrink-0 items-center justify-center rounded-control text-ink-muted hover:bg-surface-hover hover:text-ink any-pointer-coarse:size-11'

// The container's close button ("Paneli kapat (Esc)"): the Peek's head and the Sıra's pane draw this one.
export function RecordClose({ onClose }: { onClose: () => void }) {
  return (
    <button type="button" aria-label="Paneli kapat (Esc)" onClick={onClose} className={recordHeadButton}>
      <X aria-hidden="true" className="size-[18px]" strokeWidth={1.75} />
    </button>
  )
}

export type RecordMenuItem = { label: string; onSelect: () => void; danger?: boolean }

// The "•••" in the record head. Delete is here, in the danger colour; its confirmation is the record's DecisionDialog,
// which gets `ref` back as its returnFocus: the menu item that opened it is gone by the time it closes.
// `focusKey` marks the trigger for focus return when an item left for another screen (ADR-0029 madde 5).
export function RecordMenu({ label, items, ref, focusKey }: { label: string; items: RecordMenuItem[]; ref?: React.Ref<HTMLButtonElement>; focusKey?: string }) {
  return (
    <MenuRoot>
      <MenuTrigger ref={ref} aria-label={label} data-record-focus={focusKey} className={recordHeadButton}>
        <MoreHorizontal aria-hidden="true" className="size-[18px]" strokeWidth={1.75} />
      </MenuTrigger>
      <MenuContent align="end" sideOffset={4} className="z-50 min-w-52 surface-float p-1">
        {items.map((item) => (
          <MenuItem key={item.label} destructive={item.danger} onSelect={item.onSelect} className={cn(menuItemClass, item.danger && 'text-danger')}>
            {item.label}
          </MenuItem>
        ))}
      </MenuContent>
    </MenuRoot>
  )
}

// Canvas: the record container (brief §2). One part, two shapes: the Peek panel on desktop and the whole page on the
// phone. The panel is not modal (Linear Peek): the list stays visible and usable, nothing is inert, Tab can leave.
export function RecordContainer(props: RecordContainerProps) {
  if (props.mode === 'panel') return <RecordPanel {...props} />
  if (props.mode === 'sheet') return <RecordSheet {...props} />
  return <RecordPage {...props} />
}

// `inBar`: a record page on the phone shows its way back in the top bar's middle, where a list page shows its title.
export function BackLink({ href, label, onClick, inBar = false }: { href: string; label?: string; onClick?: (event: React.MouseEvent<HTMLAnchorElement>) => void; inBar?: boolean }) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={cn('-ml-1 inline-flex min-h-11 min-w-0 items-center gap-0.5 self-start pr-2 text-list-title text-ink underline-offset-3 hover:underline lg:not-any-pointer-coarse:min-h-8', inBar && cn(phoneBarSlot, 'max-lg:ml-0'))}
    >
      <ChevronLeft aria-hidden="true" className="size-5 shrink-0 lg:size-[18px]" strokeWidth={1.75} />
      <span className="truncate">{label}</span>
    </Link>
  )
}

function RecordPanel({ open = true, title, recordKey, backHref, backLabel, onClose, returnFocus, footer, children }: RecordContainerProps) {
  const panel = useRef<HTMLElement>(null)
  const [slot, setSlot] = useState<HTMLElement | null>(null)
  const opener = useRef<HTMLElement | null>(null)
  const [present, setPresent] = useState(open)
  const [instant, setInstant] = useState(() => !userOpened())
  // Each open decides afresh: a panel that loaded open and was closed slides in when the person opens it again.
  if (open && !present) {
    setPresent(true)
    setInstant(!userOpened())
  }
  // The panel is a landmark beside <main>, not inside it: it renders under <body>, which only exists on the client.
  const client = useSyncExternalStore(noSubscribe, () => true, () => false)

  // Focus follows the record: the record's heading (canvas), so a screen reader starts at its title.
  useLayoutEffect(() => {
    const el = panel.current
    if (!open || !el) return
    const active = document.activeElement as HTMLElement | null
    if (active && active !== document.body && !el.contains(active)) opener.current = active
    const heading = el.querySelector<HTMLElement>('h1, h2, h3')
    if (heading && !heading.hasAttribute('tabindex')) heading.tabIndex = -1
    ;(heading ?? el).focus({ preventScroll: true })
  }, [open, recordKey])

  // Focus goes back only when it was in the panel: someone already working in the list keeps their place.
  // Read through a ref so a new returnFocus function on every render does not re-run this (and pull focus out).
  const fallback = useRef(returnFocus)
  useLayoutEffect(() => { fallback.current = returnFocus })
  const openNow = useRef(open)
  useLayoutEffect(() => {
    const el = panel.current
    openNow.current = open
    const giveBack = () => {
      const active = document.activeElement
      if (active && active !== document.body && !el?.contains(active)) return
      // The target is chosen after the commit: the same update may remove the opening row (a deleted task).
      queueMicrotask(() => {
        // StrictMode's test unmount and remount (dev) runs this cleanup with the panel still open and in the page.
        if (openNow.current && el?.isConnected) return
        const kept = opener.current?.isConnected ? opener.current : null
        ;(fallback.current?.() ?? kept ?? pageHeading())?.focus({ preventScroll: true })
      })
    }
    if (!open) giveBack()
    return open ? giveBack : undefined
  }, [open])

  useEffect(() => {
    if (!open || !onClose) return
    // Radix layers (dialog, menu, preview card) handle Escape first and mark it handled: one Escape closes one layer.
    // A field in the list keeps its own Escape (clearing a search must not close the record).
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return
      const visiblePanels = document.querySelectorAll('[data-part="record-panel"][data-state="open"]')
      if (visiblePanels[visiblePanels.length - 1] !== panel.current) return
      const target = event.target as HTMLElement | null
      const typing = !!target?.closest?.('input, textarea, select, [contenteditable="true"]')
      if (typing && !panel.current?.contains(target)) return
      event.preventDefault()
      onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  // With no exit animation to wait for, the panel leaves on the next tick.
  useEffect(() => {
    if (open || animates(panel.current)) return
    let live = true
    queueMicrotask(() => { if (live) setPresent(false) })
    return () => { live = false }
  }, [open])

  if (!present || !client) return null
  return createPortal(
    <aside
      ref={panel}
      aria-label={title ? `Kayıt: ${title}` : 'Kayıt'}
      data-part="record-panel"
      data-state={open ? 'open' : 'closed'}
      data-instant={instant || undefined}
      // While it slides out nothing in it can be reached; focus has already gone back to the list.
      inert={!open}
      onAnimationEnd={(event) => { if (event.target === event.currentTarget && !open) setPresent(false) }}
      className="ds-peek fixed z-30 flex w-(--peek-w) max-w-full flex-col bg-surface text-ink lg:surface-float outline-none"
    >
      <div data-slot="record-head" className="flex h-(--panel-head) shrink-0 items-center gap-2 pr-3 pl-6">
        <span className="flex min-w-0 flex-1">{backHref && <BackLink href={backHref} label={backLabel} onClick={onClose ? (event) => { if (event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) { event.preventDefault(); onClose() } } : undefined} />}</span>
        <span ref={setSlot} data-slot="record-actions" className="flex shrink-0 items-center gap-1 empty:hidden" />
        {onClose && <RecordClose onClose={onClose} />}
      </div>
      {/* flex-auto, not flex-1: the Peek is as tall as its record (max-height in globals.css), so the body starts from its
          content and only shrinks, scrolling, when the record is taller than the panel. */}
      <div className="min-h-0 flex-auto overflow-y-auto overscroll-contain px-6 pb-8"><ActionsSlot.Provider value={slot}>{children}</ActionsSlot.Provider></div>
      {footer && <div data-part="record-footer" className="shrink-0 border-t border-hairline px-6 py-3">{footer}</div>}
    </aside>,
    document.body,
  )
}

function RecordSheet({ open = true, title, onClose, returnFocus, footer, children }: RecordContainerProps) {
  const reduced = useReducedMotion()
  return (
    <Drawer driver={reduced ? 'pointer' : 'auto'} open={open} onOpenChange={(next) => { if (!next) onClose?.() }}>
      <DrawerBackdrop className="fixed inset-0 bg-scrim" />
      <DrawerContent
        data-part="record-sheet"
        finalFocus={returnFocus}
        className="flex max-h-[85dvh] flex-col rounded-t-panel bg-surface pr-[env(safe-area-inset-right)] pl-[env(safe-area-inset-left)] text-body shadow-float outline-hidden"
      >
        <div aria-hidden="true" className="mx-auto mt-2 h-1 w-9 shrink-0 rounded-full bg-hairline-strong" />
        <DrawerTitle className="sr-only">{title ?? 'Görev ayrıntısı'}</DrawerTitle>
        <div className="flex shrink-0 justify-end px-5">
          <DrawerClose className="-mr-3 min-h-11 px-3 text-list-title text-ink-muted hover:text-ink">Kapat</DrawerClose>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-[calc(1rem+env(safe-area-inset-bottom))]">{children}</div>
        {footer && <div data-part="record-footer" className="shrink-0 border-t border-hairline px-5 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">{footer}</div>}
      </DrawerContent>
    </Drawer>
  )
}

function RecordPage({ backHref, backLabel, pageCrumb, onClose, recordKey, footer, children }: RecordContainerProps) {
  const router = useRouter()
  const cameFrom = useCameFrom(usePathname())
  const [instant] = useState(() => !userOpened())
  const [leaving, setLeaving] = useState(false)
  const [barHeight, setBarHeight] = useState(0)
  const [slot, setSlot] = useState<HTMLElement | null>(null)
  const page = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    if (!recordKey) return
    const heading = page.current?.querySelector<HTMLElement>('h1:not(.sr-only), h2')
    if (heading && !heading.hasAttribute('tabindex')) heading.tabIndex = -1
    ;(heading ?? page.current)?.focus({ preventScroll: true })
  }, [recordKey])

  // Back slides the page out to the right while the list loads (brief §2): navigation starts with the exit, so a slow
  // network shows the page leaving, not an empty screen. If the list has not arrived a second later the page comes back.
  // History is used when the list is the page before this one, so the list keeps its scroll. A new tab is the browser's.
  const back = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (!backHref || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    setLeaving(true)
    try {
      if (onClose) onClose()
      else if (cameFrom === backHref) router.back()
      else router.push(backHref)
    } catch {
      setLeaving(false)
    }
  }
  useEffect(() => {
    if (!leaving) return
    const timer = setTimeout(() => setLeaving(false), 1000)
    return () => clearTimeout(timer)
  }, [leaving])

  // The record ends above the fixed bar, whatever the bar holds (an error line makes it taller).
  const measureBar = useCallback((el: HTMLDivElement | null) => {
    if (!el) return
    setBarHeight(el.offsetHeight)
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => setBarHeight(el.offsetHeight))
    observer?.observe(el)
    return () => { observer?.disconnect(); setBarHeight(0) }
  }, [])

  const state = leaving ? 'closed' : 'open'
  return (
    <>
      <div
        ref={page}
        tabIndex={recordKey ? -1 : undefined}
        data-part="record-page"
        data-state={state}
        data-instant={instant || undefined}
        className="ds-record-page flex flex-col gap-4 pb-(--record-bar) lg:pb-0"
        style={barHeight ? ({ '--record-bar': `${barHeight}px` } as React.CSSProperties) : undefined}
      >
        {/* The head row: the way back and the record's actions. On a portrait phone the way back sits in the top bar, so the
            row dissolves (contents) and an empty actions slot takes no room. */}
        <div data-slot="record-head" className={cn('contents short:flex lg:flex min-w-0 items-center gap-2', pageCrumb !== undefined && 'max-lg:[&>a]:pr-0 lg:sticky lg:-top-6 lg:z-10 lg:-mx-8 lg:-mt-6 lg:h-(--panel-head) lg:shrink-0 lg:bg-canvas lg:px-8 lg:[&>a]:self-center')}>
          {backHref && <BackLink href={backHref} label={backLabel} onClick={back} inBar />}
          {pageCrumb && <span aria-hidden="true" className="hidden truncate text-meta lg:inline">› {pageCrumb}</span>}
          <span ref={setSlot} data-slot="record-actions" className="ml-auto flex shrink-0 items-center gap-1 empty:hidden" />
        </div>
        <ActionsSlot.Provider value={slot}>{children}</ActionsSlot.Provider>
      </div>
      {/* After the record in the DOM, so Tab reaches the decision last. Fixed, so it moves with the page itself: a
          transformed parent would carry it off the bottom edge while the page slides. */}
      {footer && (
        <div
          ref={measureBar}
          data-part="record-footer"
          data-state={state}
          data-instant={instant || undefined}
          className="ds-record-page fixed inset-x-0 bottom-[calc(var(--phone-tabs-space)+var(--keyboard-inset))] z-30 border-t border-hairline bg-surface pt-3 pr-(--edge-right) pb-[calc(0.75rem+var(--phone-footer-safe))] pl-(--edge-left) lg:sticky lg:inset-x-auto lg:bottom-0 lg:-mx-8 lg:-mb-8 lg:px-8 lg:pb-3"
        >
          {footer}
        </div>
      )}
    </>
  )
}
