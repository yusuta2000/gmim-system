'use client'

import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useOptionalPortalContext, usePortalContext } from '@/components/app-shell/portal-context'
import { pageHeading } from '@/components/design-system/decision-dialog'
import { getNavigationItems, getPhoneTabs, navigationPath } from '@/components/navigation/nav-config'
import { openRecordOf, openRecordHref } from '@/components/entity/open-record-address'
import { pathMemory } from '@/components/entity/previous-path'
import { queueRecordOf } from '@/components/entity/queue-address'
import { stackOf, stepsBackTo } from '@/components/entity/record-stack'
import { stackStartOf, recordLinkHref, screenTypeOf } from '@/components/entity/record-opening'
import type { PortalSessionUser } from '@/lib/auth/session-repository'
import { asDepartment, linkDepartment, personnelRecordId, recordOfHref, type RecordKind } from '@/lib/record-links'

type Mode = 'open' | 'replace'
type Location = { href: string; label: string }
// `pane`: a pane that scrolls on its own (Personel's and Onaylar' record pane, the Sıra's) and where it stood.
type Origin = Location & { entryId?: string; focusKey?: string; mainScroll?: number; windowScroll?: number; pane?: { element: HTMLElement; top: number } }
type Entry = { id: string; href: string; origin?: Origin }
// `then`: a link pressed in a row that is not the screen's selection leaves from that row: the selection moves to it
// first (a replace), then the link opens over it (G36b).
type Pending = { entry: Entry; restore?: Origin; then?: { to: string; focusKey?: string } }
type Draft = { selected: string[]; points: Record<string, string> }
const emptyDraft: Draft = { selected: [], points: {} }

function recognizedLocation(href: string, user: PortalSessionUser): Location | undefined {
  const [path, search] = href.split('?')
  const params = new URLSearchParams(search)
  const department = params.get('department')
  if (department && (!asDepartment(department) || (user.role !== 'dekan' && department !== user.department))) return
  const items = [...getNavigationItems(user), ...getPhoneTabs(user)]
  // A task's reject step (/tasks/<id>/reddet) is part of the task's page.
  const recordList = /^(\/(?:tasks|points|announcements))\/[A-Za-z0-9_-]+(?:\/reddet)?$/.exec(path)?.[1]
  const examRecord = /^\/calendar\/exams\/[A-Za-z0-9_-]+$/.test(path) ? '/calendar' : undefined
  // A person's record belongs to Personel for a manager, to the Görevlendirme sırası for an Ar.Gör (ADR-0028).
  const personRecord = personnelRecordId(path) ? (navigationPath(path, user) === path ? '/people' : navigationPath(path, user)) : undefined
  const route = recordList ?? examRecord ?? personRecord ?? path
  // Hesap has no menu item of its own (ADR-0029 madde 1: opened from the account menu, its way back is the screen).
  const label = items.find((item) => item.href === route)?.label ?? (route === '/account' ? 'Hesap' : undefined)
  return label ? { href: canonicalHref(path, params.toString()), label } : undefined
}

// One spelling per place, so a return address compares equal to the browser's: a queue's `kayit` and the open record
// (`acik`) are written raw at the end ("kayit=task:<id>&acik=exam:<id>"), and a `kayit` or `acik` that names no record
// is left out (the queue and the container drop it too).
function canonicalHref(path: string, search: string) {
  const params = new URLSearchParams(search)
  if (!queueRecordOf(search)) params.delete('kayit')
  return openRecordHref(path, params.toString(), openRecordOf(search))
}

function browserHref() {
  return canonicalHref(window.location.pathname, new URLSearchParams(window.location.search).toString())
}

function entryId() {
  return window.history.state?.portalRecordEntry as string | undefined
}

function markEntry(id: string) {
  window.history.replaceState({ ...window.history.state, portalRecordEntry: id }, '')
}

function focusTarget(key?: string) {
  return key && [...document.querySelectorAll<HTMLElement>('[data-record-focus]')]
    // A screen may draw the same opener twice, one per layout, the other hidden by CSS: the one on screen takes focus.
    .find((target) => target.dataset.recordFocus === key && !target.closest('[inert], [hidden], [aria-hidden="true"]')
      && (typeof target.checkVisibility !== 'function' || target.checkVisibility()))
    || pageHeading()
}

// The scrolled pane around the opener, other than main (which the origin keeps on its own). A step shorter than the
// pane's scroll clamps it to the top, so the way back puts it back (madde 3: kaydırmayla geri verir).
function scrolledPane(focusKey?: string): Origin['pane'] {
  const opener = focusKey ? [...document.querySelectorAll<HTMLElement>('[data-record-focus]')].find((target) => target.dataset.recordFocus === focusKey) : undefined
  const main = document.querySelector('main')
  for (let element = opener?.parentElement; element && element !== main && element !== document.body; element = element.parentElement) {
    if (element.scrollTop > 0) return { element, top: element.scrollTop }
  }
}

function restoreOrigin(origin: Origin) {
  // The shell resets the main scroller on a pathname change. Restore after the destination has committed.
  const frame = requestAnimationFrame(() => {
    const main = document.querySelector<HTMLElement>('main')
    if (main && origin.mainScroll !== undefined) main.scrollTop = origin.mainScroll
    if (origin.pane?.element.isConnected) origin.pane.element.scrollTop = origin.pane.top
    if (origin.windowScroll !== undefined && origin.windowScroll !== window.scrollY) window.scrollTo({ top: origin.windowScroll })
    // Browser Back can reset focus after React commits. Keep any control the person has already reached.
    const active = document.activeElement
    if (active === document.body || active === main || active === pageHeading()) {
      focusTarget(origin.focusKey)?.focus({ preventScroll: true })
    }
  })
  return () => cancelAnimationFrame(frame)
}

type Navigation = {
  origin?: Origin
  // `from`: the screen's selection to leave from, when the link is pressed in another row than the selected one.
  // `backNamesScreen`: the way back names the screen, not what it shows ("Kendi ekranında aç", madde 5).
  open: (href: string, mode: Mode, focusKey?: string, from?: Location, backNamesScreen?: boolean) => boolean
  replaceAddress: (href: string) => boolean
  // A screen may name where it is for the way back ("Elif Şahin'in bildirimi"); the list's own name otherwise.
  nameLocation: (href: string, label: string) => () => void
  close: (fallbackHref: string, useOrigin?: boolean) => void
  // Madde 3: a record already in the stack under the open one is reached by going back to it, the steps above it
  // dropped. false when `href` is not in the stack.
  backTo: (href: string) => boolean
  // The address before this page, for a page with no tab of its own (Hesap, a record page); null when there is none.
  cameFrom: (pathname: string) => string | null
  draft: Draft
  setDraft: (update: (draft: Draft) => Draft) => void
}
const NavigationContext = createContext<Navigation | null>(null)

export function RecordNavigationSession({ children }: { children: React.ReactNode }) {
  const { user } = usePortalContext()
  return <NavigationSession key={`${user.id}:${user.role}:${user.department}`}>{children}</NavigationSession>
}

function NavigationSession({ children }: { children: React.ReactNode }) {
  const { user, department } = usePortalContext()
  const pathname = usePathname()
  const search = useSearchParams().toString()
  const router = useRouter()
  const href = canonicalHref(pathname, search)
  const entries = useRef(new Map<string, Entry>())
  const pending = useRef<Pending | undefined>(undefined)
  const current = useRef<Entry | undefined>(undefined)
  const [active, setActive] = useState<Entry>()
  const names = useRef(new Map<string, string>())
  // A step back over several entries (backTo): where to put the scroll and focus when it lands.
  const jump = useRef<Origin | undefined>(undefined)
  // The link to open once the selection it leaves from has landed (Pending.then).
  const leaving = useRef<Pending['then']>(undefined)
  const [nameLocation] = useState(() => (at: string, label: string) => {
    names.current.set(at, label)
    return () => { if (names.current.get(at) === label) names.current.delete(at) }
  })
  // The second way back, for pages that name where the person came from (Hesap, kayıt sayfaları): the session keeps it.
  const [paths] = useState(pathMemory)
  useEffect(() => { paths.record(search ? `${pathname}?${search}` : pathname) }, [paths, pathname, search])
  const [approval, setApproval] = useState({ department, draft: emptyDraft })
  // A department switch discards the approval draft before the new department can use it.
  if (approval.department !== department) setApproval({ department, draft: emptyDraft })

  useLayoutEffect(() => {
    const intended = pending.current?.entry.href === href && browserHref() === href ? pending.current : undefined
    if (intended) {
      markEntry(intended.entry.id)
      entries.current.set(intended.entry.id, intended.entry)
    }
    pending.current = undefined
    const entry = entries.current.get(entryId() ?? '')
    const outgoing = current.current?.origin
    const landed = jump.current?.entryId === entry?.id && jump.current?.href === href ? jump.current : undefined
    jump.current = undefined
    const returned = intended?.restore ?? landed ?? (outgoing?.entryId === entry?.id && outgoing?.href === href ? outgoing : undefined)
    current.current = entry?.href === href ? entry : undefined
    setActive(current.current)
    leaving.current = intended?.then
    if (returned) {
      queueMicrotask(() => focusTarget(returned.focusKey)?.focus({ preventScroll: true }))
      return restoreOrigin(returned)
    }
  }, [href])

  function open(to: string, mode: Mode, focusKey?: string, from?: Location, backNamesScreen = false): boolean {
    const [fromPath, fromSearch = ''] = from?.href.split('?') ?? []
    const at = from && canonicalHref(fromPath, fromSearch)
    if (from && at !== href) {
      names.current.set(at!, from.label)
      if (!open(from.href, 'replace')) return false
      if (pending.current) pending.current.then = { to, focusKey }
      return true
    }
    const source = recognizedLocation(href, user)
    const destination = recognizedLocation(to, user)
    if (!source || !destination || browserHref() !== source.href) return false
    if (source.href === destination.href) return true
    const existing = current.current
    const sourceId = existing?.id ?? crypto.randomUUID()
    const sourceEntry = existing ?? { id: sourceId, href: source.href }
    const location = {
      ...source,
      label: (!backNamesScreen && names.current.get(source.href)) || source.label,
      entryId: sourceId,
      focusKey,
      mainScroll: document.querySelector('main')?.scrollTop,
      windowScroll: window.scrollY,
      pane: scrolledPane(focusKey),
    }
    const withoutOpenRecord = openRecordOf(search) ? recognizedLocation(openRecordHref(pathname, search, null), user) : undefined
    const origin = mode === 'open' ? location : existing?.origin ?? withoutOpenRecord
    entries.current.set(sourceId, sourceEntry)
    markEntry(sourceId)
    pending.current = { entry: { id: mode === 'open' ? crypto.randomUUID() : sourceId, href: destination.href, origin } }
    if (mode === 'open') router.push(to, { scroll: false })
    else router.replace(to, { scroll: false })
    return true
  }

  // After the landing above: the selection has moved to the row, the link opens over it.
  useLayoutEffect(() => {
    const next = leaving.current
    leaving.current = undefined
    if (next) open(next.to, 'open', next.focusKey)
    // Only a landing asks; `open` reads the current render's address.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [href])

  function replaceAddress(to: string) {
    const entry = current.current
    const destination = recognizedLocation(to, user)
    if (!entry?.origin || !destination) return false
    if (destination.href === href || pending.current?.entry.href === destination.href) return true
    pending.current = { entry: { ...entry, href: destination.href } }
    router.replace(to, { scroll: false })
    return true
  }

  const origin = active?.href === href && active.origin && recognizedLocation(active.origin.href, user) ? active.origin : undefined

  function close(fallbackHref: string, useOrigin = true) {
    const source = useOrigin ? origin : undefined
    if (source?.entryId) {
      router.back()
      return
    }
    const target = source ?? recognizedLocation(fallbackHref, user)
    if (!target) {
      router.push(fallbackHref, { scroll: false })
      return
    }
    pending.current = { entry: { id: active?.id ?? crypto.randomUUID(), href: target.href }, restore: target }
    router.replace(target.href, { scroll: false })
  }

  function backTo(to: string) {
    const [path, query] = to.split('?')
    const stack = stackOf(origin, (id) => entries.current.get(id)?.origin)
    const steps = stepsBackTo([...stack.map((step) => step.href), href], canonicalHref(path, query ?? ''))
    if (steps === undefined) return false
    if (steps > 0) {
      jump.current = stack[stack.length - steps]
      window.history.go(-steps)
    }
    return true
  }

  return (
    <NavigationContext.Provider value={{
      origin, open, replaceAddress, close, nameLocation, backTo, cameFrom: paths.cameFrom,
      draft: approval.department === department ? approval.draft : emptyDraft,
      setDraft: (update) => setApproval((state) => state.department === department ? { department, draft: update(state.draft) } : state),
    }}>{children}</NavigationContext.Provider>
  )
}

export function useRecordNavigationSession() {
  return useContext(NavigationContext)
}

// Where the person came from to `pathname` (Hesap, a record page's "‹ <previous list>"), null outside a session.
export function useCameFrom(pathname: string): string | null {
  return useContext(NavigationContext)?.cameFrom(pathname) ?? null
}

// A record drawn as a step of a container's stack (open-record-host): a record link inside it is the next step.
const RecordStep = createContext(false)

export function RecordStepScope({ children }: { children: React.ReactNode }) {
  return <RecordStep.Provider value>{children}</RecordStep.Provider>
}

export function isPrimaryLink(event: MouseEvent<HTMLAnchorElement>) {
  return !event.defaultPrevented && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey
}

// `backNamesScreen`: the way back names the screen the link leaves, not the record it shows (madde 5, "Kendi ekranında aç").
type LinkOptions = { mode?: Mode; from?: Location; backNamesScreen?: boolean }

// The one link of the navigation part (ADR-0029 madde 1, 5, 8). It returns the props of a `<Link>`: a real address (a
// new tab or a copied link lands on the same screen and record), `data-record-focus` for the way back, and a click that
// the navigation session takes over, remembering where the person was.
//
// `target` a record ({ kind, id }): the record opens in this screen, as the opening table says. In a screen whose stack
// starts at its selection (madde 3; stackStartOf) and inside a container's step (RecordStepScope) the record is a new
// step over the open one, and a record already in the stack is reached by going back to it. Elsewhere a record already
// open in the screen is replaced in place, and a record page's own list moves the page to another record in place.
//
// `target` an address (another screen, "Tümünü gör", a screen's own selection): it opens over this screen (`mode`
// 'open') or in its place ('replace'). `from`: the screen's selection to leave from, when the link is pressed in another
// row than the selected one (G36b).
export function useRecordLink() {
  const portal = useOptionalPortalContext()
  const navigation = useRecordNavigationSession()
  const pathname = usePathname()
  const search = useSearchParams().toString()
  const inStep = useContext(RecordStep)
  const department = portal ? linkDepartment(portal.user, portal.department) : undefined

  const addressLink = (href: string, focusKey: string, mode: Mode, from?: Location, backNamesScreen?: boolean) => ({
    href,
    'data-record-focus': focusKey,
    onClick: (event: MouseEvent<HTMLAnchorElement>) => {
      if (isPrimaryLink(event) && navigation?.open(href, mode, focusKey, from, backNamesScreen)) event.preventDefault()
    },
  })

  return (target: { kind: RecordKind; id: string } | string, focusKey?: string, options: LinkOptions = {}) => {
    if (typeof target === 'string') return addressLink(target, focusKey ?? target, options.mode ?? 'open', options.from, options.backNamesScreen)
    const record = target
    const key = focusKey ?? `record:${record.kind}:${record.id}`
    const href = recordLinkHref({ pathname, search }, record, department)
    const here = href.split('?')[0] === pathname
    const stacked = here && (inStep || stackStartOf(screenTypeOf(pathname)) === 'selection')
    // A record page's own list (Görevler under a task) moves the page to another record in place.
    const besideOwn = !here && recordOfHref(pathname)?.kind === record.kind && !!recordOfHref(href)
    const link = addressLink(href, key, (!stacked && here && openRecordOf(search)) || besideOwn ? 'replace' : 'open')
    if (!stacked) return link
    return {
      ...link,
      onClick: (event: MouseEvent<HTMLAnchorElement>) => {
        if (isPrimaryLink(event) && navigation?.backTo(href)) event.preventDefault()
        else link.onClick(event)
      },
    }
  }
}

export type RecordLinkProps = ReturnType<ReturnType<typeof useRecordLink>>

// ADR-0029 madde 5: a button that leaves for another screen ("Gözetmen ekle", "Puan ver", "Takvimini gör" in a menu).
// The target names the way back; coming back, focus returns to the element marked `data-record-focus={focusKey}`.
export function useScreenCommand() {
  const navigation = useRecordNavigationSession()
  const router = useRouter()
  return (href: string, focusKey: string) => {
    if (!navigation?.open(href, 'open', focusKey)) router.push(href)
  }
}

export function useRecordReturn() {
  const navigation = useRecordNavigationSession()
  const origin = navigation?.origin
  return origin && {
    href: origin.href,
    label: origin.label,
    onClick: (event: MouseEvent<HTMLAnchorElement>) => {
      if (!isPrimaryLink(event)) return
      event.preventDefault()
      navigation.close(origin.href)
    },
  }
}

// Names the current address for the way back from a record opened here, while the screen shows it: Onaylar says whose
// notification is open, so the person's or the exam's page offers "‹ <Kişi> bildirimi" (E1, gezinme modeli §3).
export function useRecordSourceLabel(label: string | undefined) {
  const navigation = useRecordNavigationSession()
  const href = canonicalHref(usePathname(), useSearchParams().toString())
  const nameLocation = navigation?.nameLocation
  useEffect(() => (nameLocation && label ? nameLocation(href, label) : undefined), [nameLocation, href, label])
}

export function useApprovalDraft() {
  const navigation = useRecordNavigationSession()
  const [local, setLocal] = useState(emptyDraft)
  const draft = navigation?.draft ?? local
  const setDraft = navigation?.setDraft ?? setLocal
  function clearDraft(ids: string[]) {
    setDraft((current) => ({
      selected: current.selected.filter((id) => !ids.includes(id)),
      points: Object.fromEntries(Object.entries(current.points).filter(([id]) => !ids.includes(id))),
    }))
  }
  return { draft, setDraft, clearDraft }
}
