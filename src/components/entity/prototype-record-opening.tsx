'use client'

// Throwaway UI prototype (kayit-acilisi, Sub-shape A):
// Three record-opening variants on real /calendar and /tasks routes, switchable via ?variant=a|b|c.
// A · Kenar bölmesi (flush 20rem right pane, flex side-by-side)
// B · Tam sayfa (current production behavior, also default when ?variant= is absent)
// C · Yerinde şerit (inline full-width strip below the pressed row)

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type MouseEvent, type PointerEvent, type ReactNode } from 'react'
import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useQueryClient } from '@tanstack/react-query'
import { ArrowUpRight, X } from 'lucide-react'
import { usePortalContext } from '@/components/app-shell/portal-context'
import { RecordActionsSlot } from '@/components/design-system/record-container'
import { useEntityRecord } from '@/components/entity/entity-records'
import { openRecordOf } from '@/components/entity/open-record-address'
import { isPrimaryLink, useRecordNavigationSession } from '@/components/entity/record-navigation-context'
import { ownRecordHref } from '@/components/entity/record-opening'
import { Button } from '@/components/ui/button'
import { calendarKeys } from '@/features/calendar/queries/calendar-keys'
import type { CalendarExam } from '@/features/calendar/types'
import { pointsKeys } from '@/features/points/queries/point-keys'
import { fetchTaskRecord } from '@/features/tasks/components/task-record'
import { taskKeys } from '@/features/tasks/queries/task-keys'
import { apiFetch } from '@/lib/api-client'
import { FRESH } from '@/lib/query-freshness'
import { linkDepartment, recordOfHref } from '@/lib/record-links'
import { cn } from '@/lib/utils'

// Scoped strictly to [data-variant="a"] and [data-variant="c"]; rendered only when a prototype variant is active.
const PROTOTYPE_CSS = `
@media (min-width: 1024px) {
  #main-content:has([data-variant="a"][data-screen="takvim"] [data-part="roster-viewport"]),
  #main-content:has([data-variant="c"][data-screen="takvim"] [data-part="roster-viewport"]) {
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  #main-content div:has([data-variant="a"][data-screen="takvim"] [data-part="roster-viewport"]),
  #main-content div:has([data-variant="c"][data-screen="takvim"] [data-part="roster-viewport"]),
  [data-variant="a"][data-screen="takvim"] div:has([data-part="roster-viewport"]),
  [data-variant="c"][data-screen="takvim"] div:has([data-part="roster-viewport"]),
  #main-content [data-variant="a"][data-screen="takvim"]:has([data-part="roster-viewport"]),
  #main-content [data-variant="c"][data-screen="takvim"]:has([data-part="roster-viewport"]) {
    display: flex;
    flex-direction: column;
    flex: 1 1 0;
    min-height: 0;
  }

  [data-variant="a"][data-screen="takvim"] div:has([data-part="roster-viewport"]) > :not(:has([data-part="roster-viewport"])):not([data-part="roster-viewport"]),
  [data-variant="c"][data-screen="takvim"] div:has([data-part="roster-viewport"]) > :not(:has([data-part="roster-viewport"])):not([data-part="roster-viewport"]),
  #main-content [data-variant="a"][data-screen="takvim"] > :not(:has([data-part="roster-viewport"])),
  #main-content [data-variant="c"][data-screen="takvim"] > :not(:has([data-part="roster-viewport"])) {
    flex-shrink: 0;
  }

  [data-variant="a"][data-screen="takvim"] div[data-part="roster-layout"]:has([data-part="roster-viewport"]),
  [data-variant="c"][data-screen="takvim"] div[data-part="roster-layout"]:has([data-part="roster-viewport"]) {
    flex-direction: row;
    align-items: stretch;
    gap: 0;
  }

  [data-variant="a"][data-screen="takvim"] [data-part="roster-viewport"],
  [data-variant="c"][data-screen="takvim"] [data-part="roster-viewport"] {
    flex: 0 1 auto;
    max-height: none;
    min-height: 12rem;
    scrollbar-width: thin;
  }

  [data-variant="a"] > header,
  [data-variant="c"] > header {
    z-index: 40;
  }

  [data-variant="a"] [data-part="roster-layout"],
  [data-variant="a"] [data-part="list-pane-layout"] {
    display: flex;
    flex-direction: row;
    align-items: stretch;
    gap: 0;
  }

  [data-variant="a"] aside.prototype-side-pane {
    position: sticky;
    z-index: 35;
    width: 20rem;
    flex: none;
    min-height: 0;
    max-height: none;
    overflow-y: auto;
    overscroll-behavior: contain;
    border-top: 0;
    border-left: 1px solid var(--hairline);
    border-radius: 0;
    box-shadow: none;
    padding: 0 0 1rem 1rem;
    background-color: var(--canvas);
  }

  [data-variant="a"][data-screen="takvim"] aside.prototype-side-pane {
    top: 0;
    align-self: stretch;
  }

  [data-variant="a"][data-screen="gorevler"] aside.prototype-side-pane {
    top: calc(var(--panel-head) * 2 - 1rem);
    align-self: flex-start;
    max-height: calc(100dvh - var(--shell-gap) * 2 - var(--panel-head) * 2 - 2.5rem);
  }
}

[data-variant="c"] tr[data-part="prototype-inline-row"] > td {
  padding: 0;
  border-top: 0;
  border-right: 0;
  border-bottom: 1px solid var(--hairline);
  background-color: var(--canvas);
  vertical-align: top;
}

[data-variant="c"] [data-part="prototype-inline-strip"] {
  background-color: var(--canvas);
  box-shadow: none;
  border-radius: 0;
}

[data-variant="a"] aside.prototype-side-pane aside[data-part="roster-panel"],
[data-variant="c"] [data-part="prototype-inline-strip"] aside[data-part="roster-panel"] {
  width: auto;
  max-height: none;
  overflow: visible;
  border: 0;
  padding: 0;
}
`

export type PrototypeVariant = 'a' | 'b' | 'c'

export type PrototypeRecordItem = { kind: 'exam' | 'task' | 'person'; id: string }
export type PrototypeItem = PrototypeRecordItem | { kind: 'lesson' | 'day'; id: string }

export const PROTOTYPE_HEADER_ANCHOR = '__header__'

const VARIANT_OPTIONS: ReadonlyArray<{ key: PrototypeVariant; label: string }> = [
  { key: 'a', label: 'A · Kenar bölmesi' },
  { key: 'b', label: 'B · Tam sayfa' },
  { key: 'c', label: 'C · Yerinde şerit' },
]

export function parsePrototypeVariant(params: Pick<URLSearchParams, 'get'>): PrototypeVariant {
  const raw = params.get('variant')
  if (raw === 'a' || raw === 'c') return raw
  return 'b'
}

export function usePrototypeVariant() {
  const searchParams = useSearchParams()
  const pathname = usePathname()
  const router = useRouter()
  const navigation = useRecordNavigationSession()
  const variant = parsePrototypeVariant(searchParams)
  const search = searchParams.toString()

  const setVariant = useCallback((next: PrototypeVariant) => {
    const params = new URLSearchParams(search)
    params.set('variant', next)
    const query = params.toString()
    const href = query ? `${pathname}?${query}` : pathname
    if (!navigation?.replaceAddress(href)) router.replace(href)
  }, [navigation, pathname, router, search])

  return { variant, isPrototype: variant !== 'b', setVariant }
}

export function PrototypeVariantBar() {
  const { variant, isPrototype, setVariant } = usePrototypeVariant()
  if (process.env.NODE_ENV === 'production') return null

  return (
    <>
      {isPrototype && <style data-part="prototype-record-opening-styles">{PROTOTYPE_CSS}</style>}
      <nav
        aria-label="Kayıt açılışı seçenekleri"
        data-part="prototype-variant-bar"
        className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-0.5 rounded-panel border border-hairline-strong bg-surface p-1 surface-float"
      >
        {VARIANT_OPTIONS.map((option) => {
          const active = variant === option.key
          return (
            <button
              key={option.key}
              type="button"
              aria-pressed={active}
              onClick={() => setVariant(option.key)}
              className={cn(
                'rounded-control px-2.5 py-1 text-label whitespace-nowrap transition-colors duration-[var(--dur-micro)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                active
                  ? 'bg-ink text-canvas'
                  : 'text-ink-muted hover:bg-surface-hover hover:text-ink',
              )}
            >
              {option.label}
            </button>
          )
        })}
      </nav>
    </>
  )
}

type PrototypeOpenState = {
  department: string
  item: PrototypeItem
  anchorRowId: string | null
}

type PrototypePaneContextValue = {
  item: PrototypeItem | null
  anchorRowId: string | null
  openItem: (item: PrototypeItem, anchorRowId?: string | null) => void
  closeItem: () => void
  warm: (item: PrototypeItem) => void
}

const PrototypePaneContext = createContext<PrototypePaneContextValue | null>(null)

export function usePrototypePane() {
  const ctx = useContext(PrototypePaneContext)
  if (!ctx) throw new Error('usePrototypePane outside PrototypePaneProvider')
  return ctx
}

export function useOptionalPrototypePane() {
  return useContext(PrototypePaneContext)
}

// Instant open: an exam already in calendarKeys.exams is seeded into calendarKeys.exam with { updatedAt: 0 }
// so it renders immediately without waiting for network, while refreshing in the background.
function useWarmRecord() {
  const queryClient = useQueryClient()
  const { department } = usePortalContext()

  return useCallback((target: PrototypeItem) => {
    const id = encodeURIComponent(target.id)
    if (target.kind === 'exam') {
      const key = calendarKeys.exam(department, target.id)
      if (queryClient.getQueryData(key)) return
      const listed = queryClient
        .getQueryData<CalendarExam[]>(calendarKeys.exams(department))
        ?.find((exam) => exam.id === target.id)
      if (listed) queryClient.setQueryData(key, listed, { updatedAt: 0 })
      else void queryClient.prefetchQuery({ queryKey: key, queryFn: () => apiFetch<CalendarExam>(`/api/exams/${id}`), staleTime: FRESH.short })
    } else if (target.kind === 'task') {
      void queryClient.prefetchQuery({ queryKey: taskKeys.record(target.id), queryFn: () => fetchTaskRecord(target.id), staleTime: FRESH.short })
    } else if (target.kind === 'person') {
      void queryClient.prefetchQuery({ queryKey: pointsKeys.person(department, target.id), queryFn: () => apiFetch(`/api/people/${id}/summary`), staleTime: FRESH.short })
    }
  }, [queryClient, department])
}

export function PrototypePaneProvider({ children }: { children: ReactNode }) {
  const { department } = usePortalContext()
  const [openState, setOpenState] = useState<PrototypeOpenState | null>(null)
  const warm = useWarmRecord()
  const activeState = openState && openState.department === department ? openState : null

  const openItem = useCallback((next: PrototypeItem, anchorRowId?: string | null) => {
    warm(next)
    setOpenState((prev) => ({
      department,
      item: next,
      anchorRowId: anchorRowId !== undefined ? anchorRowId : (prev && prev.department === department ? prev.anchorRowId : null),
    }))
  }, [department, warm])

  const closeItem = useCallback(() => setOpenState(null), [])

  // Esc closes the open pane/strip unless a dialog, menu, or listbox is active.
  useEffect(() => {
    if (!activeState) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return
      if (document.querySelector('[role="dialog"], [role="menu"], [role="listbox"]')) return
      event.preventDefault()
      setOpenState(null)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [activeState])

  const value = useMemo<PrototypePaneContextValue>(() => ({
    item: activeState?.item ?? null,
    anchorRowId: activeState?.anchorRowId ?? null,
    openItem,
    closeItem,
    warm,
  }), [activeState, openItem, closeItem, warm])

  return <PrototypePaneContext.Provider value={value}>{children}</PrototypePaneContext.Provider>
}

function recordOfLink(href: string): PrototypeRecordItem | null {
  const url = new URL(href, 'http://x')
  const open = openRecordOf(url.search)
  if (open) return { kind: open.kind, id: open.id }
  const own = recordOfHref(url.pathname)
  if (own && (own.kind === 'exam' || own.kind === 'task' || own.kind === 'person') && own.id !== 'prototip') {
    return { kind: own.kind, id: own.id }
  }
  return null
}

// Intercepts primary clicks on record links inside the source grid/list (or inside the open pane/strip)
// when variant A or C is active. ⌘-click / middle-click still opens a new tab normally.
export function PrototypeLinkCapture({
  enabled = true,
  children,
  className,
}: {
  enabled?: boolean
  children: ReactNode
  className?: string
}) {
  const { openItem, warm } = usePrototypePane()
  const warmed = useRef(new Set<string>())
  const linkOf = (target: EventTarget) => (target as HTMLElement).closest<HTMLAnchorElement>('a[href]')

  const onClickCapture = (event: MouseEvent<HTMLDivElement>) => {
    if (!enabled) return
    const anchor = linkOf(event.target)
    if (!anchor || !isPrimaryLink(event as unknown as MouseEvent<HTMLAnchorElement>)) return
    const target = recordOfLink(anchor.getAttribute('href') ?? '')
    if (!target) return
    event.preventDefault()
    event.stopPropagation()
    const insideRecord = anchor.closest('[data-prototype-inside-record="true"]') !== null
    const rowEl = anchor.closest<HTMLElement>('[data-prototype-row-id]')
    const anchorRowId = insideRecord
      ? undefined
      : (rowEl ? rowEl.getAttribute('data-prototype-row-id') : target.id)
    openItem(target, anchorRowId)
  }

  const onPointerOver = (event: PointerEvent<HTMLDivElement>) => {
    if (!enabled || event.pointerType !== 'mouse') return
    const anchor = linkOf(event.target)
    const target = anchor && recordOfLink(anchor.getAttribute('href') ?? '')
    if (!target || warmed.current.has(`${target.kind}:${target.id}`)) return
    warmed.current.add(`${target.kind}:${target.id}`)
    warm(target)
  }

  return (
    <div onClickCapture={onClickCapture} onPointerOver={onPointerOver} className={className}>
      {children}
    </div>
  )
}

function DefaultRecordBody({ item }: { item: PrototypeRecordItem }) {
  const { closeItem } = usePrototypePane()
  const record = useEntityRecord(item, undefined, { href: '#', onClose: closeItem, stacked: true })
  return (
    <div className="flex flex-col gap-6">
      {record.body}
      {record.footer}
    </div>
  )
}

export function PrototypeRecordContent({
  render,
}: {
  render?: (item: PrototypeItem) => ReactNode | undefined
}) {
  const { item, closeItem } = usePrototypePane()
  const { user, department } = usePortalContext()
  const [slot, setSlot] = useState<HTMLElement | null>(null)

  if (!item) return null

  const own = item.kind === 'lesson' || item.kind === 'day'
    ? null
    : ownRecordHref(item.kind, item.id, user.role, linkDepartment(user, department))
  const custom = render?.(item)
  const record = item.kind === 'lesson' || item.kind === 'day' ? null : (item as PrototypeRecordItem)

  return (
    <div data-part="prototype-record" data-prototype-inside-record="true" className="flex min-w-0 flex-col gap-4">
      <div data-part="prototype-record-head" className="flex min-h-9 items-center justify-between gap-2">
        {own ? (
          <Link href={own} className="inline-flex items-center gap-1 text-meta text-dept-ink hover:text-ink">
            Kendi ekranında aç<ArrowUpRight aria-hidden="true" className="size-3.5" />
          </Link>
        ) : <span />}
        <div className="flex items-center gap-1">
          <span ref={setSlot} data-slot="record-actions" className="flex shrink-0 items-center gap-1 empty:hidden" />
          <Button type="button" variant="ghost" size="icon" aria-label="Kapat" onClick={closeItem}>
            <X aria-hidden="true" />
          </Button>
        </div>
      </div>
      <PrototypeLinkCapture>
        <RecordActionsSlot value={slot}>
          {custom ?? (record && <DefaultRecordBody key={`${record.kind}:${record.id}`} item={record} />)}
        </RecordActionsSlot>
      </PrototypeLinkCapture>
    </div>
  )
}
