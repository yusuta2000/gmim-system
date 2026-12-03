'use client'

import { useSyncExternalStore } from 'react'
import { toast, Toaster } from 'sonner'
import { usePageTheme } from '@/lib/theme'
import { WIDE_LAYOUT } from './media'

// Canvas part Bildirim: one line of text and, only when the server has a tested inverse, "Geri al" (invariant 11; none
// exists today, spec §5 decision 11). Call it after the server has answered, never before.
export function notify(text: string, options: { undo?: () => void } = {}) {
  const { undo } = options
  return toast.custom((id) => (
    <div data-part="notice" className="flex w-full min-w-0 items-center gap-4 rounded-panel border border-hairline bg-surface px-4 py-3 text-body text-ink shadow-float">
      <span className="min-w-0 flex-1 wrap-anywhere">{text}</span>
      {undo && (
        <button
          type="button"
          onClick={() => { toast.dismiss(id); undo() }}
          className="pressable -my-2 min-h-[var(--control-h)] shrink-0 rounded-control px-1 text-list-title text-dept-ink hover:underline"
        >
          Geri al
        </button>
      )}
    </div>
  ), { duration: 5000 })
}

// A bottom sheet marks itself data-sheet (DecisionDialog, NotificationPanel); Radix sets data-state on open and close.
const OPEN_SHEET = '[data-sheet][data-state="open"]'

function subscribeSheets(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  observer.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-state'] })
  return () => observer.disconnect()
}

function subscribeWidth(onChange: () => void) {
  const list = window.matchMedia(WIDE_LAYOUT)
  list.addEventListener('change', onChange)
  return () => list.removeEventListener('change', onChange)
}

// Phone with a bottom sheet open: the notice would land on the sheet's text (T25), so it shows at the top instead.
function useNoticeOnTop() {
  const sheetOpen = useSyncExternalStore(subscribeSheets, () => !!document.querySelector(OPEN_SHEET), () => false)
  const desktop = useSyncExternalStore(subscribeWidth, () => window.matchMedia(WIDE_LAYOUT).matches, () => false)
  return sheetOpen && !desktop
}

// Mounted once in the root layout. Phone: just above the tab bar (above the keyboard while it is open), at the top while
// a bottom sheet is open; desktop: centred under the content area (brief §2).
// Sonner's own toasts (toast.success, toast.error) still render here until each screen moves to notify().
export function NoticeHost() {
  const theme = usePageTheme()
  const onTop = useNoticeOnTop()
  const offset = { top: 'calc(env(safe-area-inset-top) + 0.75rem)', bottom: 'var(--notice-offset)' }
  return (
    <Toaster
      theme={theme}
      className="ds-notices"
      position={onTop ? 'top-center' : 'bottom-center'}
      containerAriaLabel="Bildirimler"
      duration={5000}
      offset={offset}
      mobileOffset={offset}
      style={
        {
          '--width': 'min(30rem, calc(100vw - 2rem))',
          '--normal-bg': 'var(--surface)',
          '--normal-text': 'var(--ink)',
          '--normal-border': 'var(--hairline)',
        } as React.CSSProperties
      }
    />
  )
}
