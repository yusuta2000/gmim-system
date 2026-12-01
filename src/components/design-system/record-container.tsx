'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ChevronLeft, X } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { pageHeading } from './decision-dialog'

export type RecordContainerProps = {
  // panel: the desktop Peek beside the list. page: the record as a whole page (phone, and any record address).
  mode: 'panel' | 'page'
  // Panel only. false plays the exit and then removes the panel; a screen may also simply stop rendering it.
  open?: boolean
  // Panel only. A new key (another row pressed while the panel is open) moves focus into the new record.
  recordKey?: string
  backHref?: string
  backLabel?: string
  onClose?: () => void
  // Where focus goes when the opening row is gone by the time the panel closes. Default: the page heading.
  returnFocus?: () => HTMLElement | null
  // Panel only: a bar pinned under the scrolling record (the Triage ActionBar).
  footer?: React.ReactNode
  children: React.ReactNode
}

// jsdom and reduced-motion-off browsers without the stylesheet report no animation: then nothing waits for animationend.
function animates(el: HTMLElement | null) {
  if (!el) return false
  const name = getComputedStyle(el).animationName
  return !!name && name !== 'none'
}

// Canvas: the record container (brief §2). One part, two shapes: the Peek panel on desktop and the whole page on the
// phone. The panel is not modal (Linear Peek): the list stays visible and usable, nothing is inert, Tab can leave.
export function RecordContainer(props: RecordContainerProps) {
  return props.mode === 'panel' ? <RecordPanel {...props} /> : <RecordPage {...props} />
}

function BackLink({ href, label, onClick }: { href: string; label?: string; onClick?: (event: React.MouseEvent<HTMLAnchorElement>) => void }) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className="-ml-1 inline-flex min-h-11 min-w-0 items-center gap-0.5 self-start pr-2 text-list-title font-medium text-dept-ink underline-offset-3 hover:underline lg:min-h-8"
    >
      <ChevronLeft aria-hidden="true" className="size-5 shrink-0 lg:size-[18px]" strokeWidth={1.75} />
      <span className="truncate">{label}</span>
    </Link>
  )
}

function RecordPanel({ open = true, recordKey, backHref, backLabel, onClose, returnFocus, footer, children }: RecordContainerProps) {
  const panel = useRef<HTMLElement>(null)
  const opener = useRef<HTMLElement | null>(null)
  const [present, setPresent] = useState(open)
  if (open && !present) setPresent(true)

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
  useLayoutEffect(() => {
    const el = panel.current
    const giveBack = () => {
      const active = document.activeElement
      if (active && active !== document.body && !el?.contains(active)) return
      // The target is chosen after the commit: the same update may remove the opening row (a deleted task).
      queueMicrotask(() => {
        const kept = opener.current?.isConnected ? opener.current : null
        ;(kept ?? fallback.current?.() ?? pageHeading())?.focus({ preventScroll: true })
      })
    }
    if (!open) giveBack()
    return open ? giveBack : undefined
  }, [open])

  useEffect(() => {
    if (!open || !onClose) return
    // Radix layers (dialog, menu, preview card) handle Escape first and mark it handled: one Escape closes one layer.
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape' && !event.defaultPrevented) onClose() }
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

  if (!present) return null
  return (
    <aside
      ref={panel}
      aria-label="Kayıt"
      data-part="record-panel"
      data-state={open ? 'open' : 'closed'}
      onAnimationEnd={(event) => { if (event.target === event.currentTarget && !open) setPresent(false) }}
      className="ds-peek fixed top-12 right-0 bottom-0 z-30 flex w-[26.25rem] max-w-full flex-col border-l border-hairline bg-surface text-ink outline-none"
    >
      <div className="flex h-12 shrink-0 items-center gap-2 pr-3 pl-6">
        <span className="flex min-w-0 flex-1">{backHref && <BackLink href={backHref} label={backLabel} />}</span>
        {onClose && (
          <button
            type="button"
            aria-label="Paneli kapat (Esc)"
            onClick={onClose}
            className="pressable inline-flex size-8 shrink-0 items-center justify-center rounded-control text-ink-muted hover:bg-surface-hover hover:text-ink pointer-coarse:size-11"
          >
            <X aria-hidden="true" className="size-[18px]" strokeWidth={1.75} />
          </button>
        )}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pb-8">{children}</div>
      {footer && <div className="shrink-0 border-t border-hairline px-6 py-3">{footer}</div>}
    </aside>
  )
}

function RecordPage({ backHref, backLabel, children }: RecordContainerProps) {
  const router = useRouter()
  const page = useRef<HTMLDivElement>(null)
  const [leaving, setLeaving] = useState<string | null>(null)

  // Back slides the page out to the right before the list returns (brief §2). A new tab or window is left to the browser.
  const back = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (!backHref || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    setLeaving(backHref)
  }
  useEffect(() => { if (leaving && !animates(page.current)) router.push(leaving) }, [leaving, router])

  return (
    <div
      ref={page}
      data-part="record-page"
      data-state={leaving ? 'closed' : 'open'}
      onAnimationEnd={(event) => { if (event.target === event.currentTarget && leaving) router.push(leaving) }}
      className="ds-record-page flex flex-col gap-4"
    >
      {backHref && <BackLink href={backHref} label={backLabel} onClick={back} />}
      {children}
    </div>
  )
}
