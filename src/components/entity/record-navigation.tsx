'use client'

import { usePathname, useRouter } from 'next/navigation'
import { cameFrom } from '@/components/entity/previous-path'
import { usePortalContext } from '@/components/app-shell/portal-context'
import { BackLink, RecordContainer, useDesktopPointer } from '@/components/design-system'
import { useRecordNavigationSession, useRecordReturn } from '@/components/entity/record-navigation-context'
import { getNavigationItems, isCurrentPath } from '@/components/navigation/nav-config'

export { useRecordLink, useRecordReturn } from '@/components/entity/record-navigation-context'

// ADR-0029 madde 5: a screen reached by a command from another screen names the way back ("‹ Gelen kutusu",
// "‹ Emre Aydın"). Nothing when the screen was opened from the menu, or while a record opened here is on top of it.
export function ScreenReturn() {
  const pathname = usePathname()
  const returnTo = useRecordReturn()
  if (!returnTo || returnTo.href.split('?')[0] === pathname) return null
  return <BackLink href={returnTo.href} label={returnTo.label} onClick={returnTo.onClick} />
}

const QUEUE_PATH = '/management/approvals'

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
  children: React.ReactNode | ((headingLevel: 1 | 2) => React.ReactNode)
}

export function RecordNavigation({ list, backHref, backLabel, tracked, returnToPrevious, pageTitle, recordKey, title, open = true, phoneSheet, onClose, returnFocusHref, footer, children }: RecordNavigationProps) {
  const router = useRouter()
  const pathname = usePathname()
  const { user } = usePortalContext()
  const desktop = useDesktopPointer()
  const navigation = useRecordNavigationSession()
  // A record opened from Onaylar's notification goes back to it (E1). On the other screens only a tracked record follows
  // where it came from, and its panel names no way back: Görevler, Personel and Takvim stay as they were until E4.
  const fromQueue = navigation?.origin && navigation.origin.href.split('?')[0] === QUEUE_PATH ? navigation.origin : undefined
  const origin = tracked ? navigation?.origin : fromQueue
  const close = onClose ?? ((tracked || fromQueue) && navigation ? () => navigation.close(backHref) : undefined)

  if (open && desktop === null && !phoneSheet) return <div data-part="record-placeholder" aria-busy="true" className="min-h-[50dvh]" />

  if (open && desktop === false && !phoneSheet) {
    const previous = returnToPrevious ? cameFrom(pathname) : null
    const previousList = previous ? getNavigationItems(user).find((item) => isCurrentPath(previous.split('?')[0], item.href)) : undefined
    return (
      <RecordContainer mode="page" backHref={origin?.href ?? (previousList && previous ? previous : backHref)} backLabel={origin?.label ?? previousList?.label ?? backLabel} onClose={close} recordKey={tracked ? recordKey : undefined} footer={footer}>
        {pageTitle && <h1 className="sr-only">{pageTitle}</h1>}
        {typeof children === 'function' ? children(1) : children}
      </RecordContainer>
    )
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
          // Opened from another screen (Onaylar's notification): the way back names it, beside the close button.
          backHref={desktop ? fromQueue?.href : undefined}
          backLabel={desktop ? fromQueue?.label : undefined}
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
