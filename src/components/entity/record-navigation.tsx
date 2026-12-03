'use client'

import { usePathname, useRouter } from 'next/navigation'
import { cameFrom } from '@/components/app-shell/previous-path'
import { usePortalContext } from '@/components/app-shell/portal-context'
import { RecordContainer, useDesktopPointer } from '@/components/design-system'
import { getNavigationItems, isCurrentPath } from '@/components/navigation/nav-config'

type RecordNavigationProps = {
  list: React.ReactNode
  backHref: string
  backLabel: string
  returnToPrevious?: boolean
  pageTitle?: string
  // The list-side Peek retains its last key while closing. Before the first open there is no panel to retain.
  recordKey?: string
  title?: string
  open?: boolean
  returnFocusHref?: string
  footer?: React.ReactNode
  children: React.ReactNode | ((headingLevel: 1 | 2) => React.ReactNode)
}

export function RecordNavigation({ list, backHref, backLabel, returnToPrevious, pageTitle, recordKey, title, open = true, returnFocusHref, footer, children }: RecordNavigationProps) {
  const { user } = usePortalContext()
  const router = useRouter()
  const pathname = usePathname()
  const desktop = useDesktopPointer()

  if (open && desktop === null) return <div data-part="record-placeholder" aria-busy="true" className="min-h-[50dvh]" />

  if (open && !desktop) {
    // Only some direct record pages return to their previous portal location on a phone.
    const previous = returnToPrevious ? cameFrom(pathname) : null
    const previousList = previous ? getNavigationItems(user).find((item) => isCurrentPath(previous.split('?')[0], item.href)) : undefined
    return (
      <RecordContainer mode="page" backHref={previousList && previous ? previous : backHref} backLabel={previousList?.label ?? backLabel} footer={footer}>
        {pageTitle && <h1 className="sr-only">{pageTitle}</h1>}
        {typeof children === 'function' ? children(1) : children}
      </RecordContainer>
    )
  }

  return (
    <>
      {list}
      {desktop && recordKey && (
        <RecordContainer
          mode="panel"
          open={open}
          title={title}
          recordKey={recordKey}
          onClose={() => router.push(backHref, { scroll: false })}
          returnFocus={returnFocusHref ? () => document.querySelector<HTMLAnchorElement>(`main a[href="${returnFocusHref}"]`) : undefined}
          footer={footer}
        >
          {typeof children === 'function' ? children(2) : children}
        </RecordContainer>
      )}
    </>
  )
}
