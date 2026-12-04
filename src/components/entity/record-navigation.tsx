'use client'

import { usePathname, useRouter } from 'next/navigation'
import { cameFrom } from '@/components/app-shell/previous-path'
import { usePortalContext } from '@/components/app-shell/portal-context'
import { RecordContainer, useDesktopPointer } from '@/components/design-system'
import { useRecordNavigationSession } from '@/components/entity/record-navigation-context'
import { getNavigationItems, isCurrentPath } from '@/components/navigation/nav-config'

export { useRecordLink, useRecordReturn } from '@/components/entity/record-navigation-context'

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
  const origin = tracked ? navigation?.origin : undefined
  const close = onClose ?? (tracked && navigation ? () => navigation.close(backHref) : undefined)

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
          backHref={desktop ? origin?.href : undefined}
          backLabel={desktop ? origin?.label : undefined}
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
