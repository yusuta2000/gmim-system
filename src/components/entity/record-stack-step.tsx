'use client'

import Link from 'next/link'
import { useEffect, useLayoutEffect, useRef } from 'react'
import { BackLink, QueueRecordFooter, RecordContainer } from '@/components/design-system'
import { useOptionalPortalContext } from '@/components/app-shell/portal-context'
import { useEntityRecord } from '@/components/entity/entity-records'
import type { OpenRecord } from '@/components/entity/open-record-address'
import { isPrimaryLink, useRecordLink, useRecordNavigationSession, useRecordReturn, useRecordSourceLabel } from '@/components/entity/record-navigation-context'
import { ownRecordHref } from '@/components/entity/record-opening'
import { linkDepartment } from '@/lib/record-links'

// A step of a record stack (ADR-0029 madde 3) in a screen's own container: the record pressed in the record under it.
// The container decides only where it draws (Onaylar's and Personel's pane, or the page on a phone); the step brings
// the way back ("‹ <the step under it>"), Esc for one step back, "Kendi ekranında aç", focus and the announcement.

export const recordNouns = { person: 'Kişi kaydı', task: 'Görev kaydı', exam: 'Sınav kaydı' } as const

export type RecordStackStep = {
  // The pane's name while the step is open ("Görev kaydı").
  label: string
  title?: string
  key: string
  view: (mode: 'pane' | 'page') => React.ReactNode
}

// `open` is the record open over the screen's selection (`acik`), null for none. `selection` is the screen with nothing
// open over it, the stack's bottom, and its name: the way back when the step has no step under it in history (a reload,
// a shared link).
export function useRecordStackStep(open: OpenRecord | null, selection: { href: string; label: string }): RecordStackStep | null {
  const navigation = useRecordNavigationSession()
  const returnTo = useRecordReturn()
  const back = returnTo ?? { ...selection, onClick: undefined }
  const close = () => navigation?.close(selection.href)
  const record = useEntityRecord(open, undefined, { href: back.href, onClose: close, stacked: true })
  const step = useRef<HTMLDivElement>(null)
  useStackStepDuties(open, record.title, close, () => step.current)
  const label = open ? recordNouns[open.kind] : ''

  // In the pane focus moves to the record's name once it has arrived, as a record panel does; the page does it itself.
  const key = open ? `${open.kind}:${open.id}` : ''
  const ready = open && record.title ? key : null
  useLayoutEffect(() => {
    const heading = ready ? step.current?.querySelector<HTMLElement>('h1, h2') : null
    if (!heading || step.current?.closest('[data-part="record-page"]')) return
    if (!heading.hasAttribute('tabindex')) heading.tabIndex = -1
    heading.focus({ preventScroll: true })
  }, [ready])

  if (!open) return null
  const backClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (!isPrimaryLink(event)) return
    event.preventDefault()
    close()
  }
  const own = <OwnScreenLink record={open} />

  return {
    label,
    title: record.title,
    key,
    view: (mode) => mode === 'pane' ? (
      <div ref={step} data-part="stack-step" className="flex flex-col gap-4">
        <div data-part="stack-head" className="flex min-w-0 items-center justify-between gap-3">
          <BackLink href={back.href} label={back.label} onClick={backClick} />
          {own}
        </div>
        {record.body}
        <QueueRecordFooter>{record.footer}</QueueRecordFooter>
      </div>
    ) : (
      <RecordContainer mode="page" backHref={back.href} backLabel={back.label} onClose={close} recordKey={record.title ? key : undefined} footer={record.footer}>
        <div ref={step} data-part="stack-step" className="flex flex-col gap-4">
          {record.body}
          <div className="flex">{own}</div>
        </div>
      </RecordContainer>
    ),
  }
}

// What every container does for the record open as a step of its stack (madde 3), whether the step is drawn in the
// screen's pane (useRecordStackStep) or in the record container over its list (open-record-host): a record opened from the
// step goes back by its name, a screen reader hears which record the container holds now, and Esc closes one step.
// `step` null while no step is open; `within` is the step's element, whose fields' Escape closes it too.
export function useStackStepDuties(step: OpenRecord | null, title: string | undefined, close: () => void, within: () => HTMLElement | null) {
  useRecordSourceLabel(step ? title : undefined)
  useRecordAnnouncement(step ? recordNouns[step.kind] : '', title)
  useStepEscape(!!step, close, within)
}

// Esc closes one step (madde 3). A layer over it (a dialog, a menu, a preview card) takes its own Escape first; a field
// outside the step (`within`) keeps its own Escape.
function useStepEscape(active: boolean, close: () => void, within: () => HTMLElement | null) {
  const latest = useRef({ close, within })
  useLayoutEffect(() => { latest.current = { close, within } })
  useEffect(() => {
    if (!active) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return
      const target = event.target as HTMLElement | null
      if (target?.closest?.('input, textarea, select, [contenteditable="true"]') && !latest.current.within()?.contains(target)) return
      event.preventDefault()
      latest.current.close()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [active])
}

// "Kendi ekranında aç" (madde 5): the record in its own screen, a step in history whose way back is the step it was in.
export function OwnScreenLink({ record }: { record: OpenRecord }) {
  const { href, ...link } = useOwnScreenLink()(record, `stack-own:${record.kind}:${record.id}`)
  return (
    <Link href={href} {...link} className="inline-flex min-h-11 shrink-0 items-center text-meta text-dept-ink underline-offset-3 hover:underline lg:not-any-pointer-coarse:min-h-8">
      Kendi ekranında aç
    </Link>
  )
}

// A command that opens a record in its own screen ("Kendi ekranında aç", "Görev sayfasını açın"; madde 5).
export function useOwnScreenLink() {
  const portal = useOptionalPortalContext()
  const links = useRecordLink()
  const department = portal ? linkDepartment(portal.user, portal.department) : undefined
  // Its way back names the screen it leaves ("‹ Gelen kutusu"), not the record it opens again.
  return (record: OpenRecord, focusKey: string) => links(ownRecordHref(record.kind, record.id, portal?.user.role ?? 'user', department), focusKey, { backNamesScreen: true })
}

// Story 21: a screen reader hears which record a container holds now ("Görev kaydı açıldı: <başlık>"). `label` empty
// while nothing is open.
export function useRecordAnnouncement(label: string, title: string | undefined) {
  // The live region is in the page before its first words, or a screen reader may miss them.
  useEffect(() => { announcer() }, [])
  const said = label && title ? `${label} açıldı: ${title}` : ''
  useEffect(() => { if (said) announcer().textContent = said }, [said])
}

// One polite live region for the whole page, there before its text changes, so a screen reader hears every new step.
function announcer() {
  let region = document.querySelector<HTMLElement>('[data-part="record-announcer"]')
  if (!region) {
    region = document.createElement('div')
    region.dataset.part = 'record-announcer'
    region.setAttribute('role', 'status')
    region.className = 'sr-only'
    document.body.append(region)
  }
  return region
}
