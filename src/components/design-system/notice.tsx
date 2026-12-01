'use client'

import { toast, Toaster } from 'sonner'
import { usePageTheme } from '@/lib/theme'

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
          className="pressable -my-2 min-h-[var(--control-h)] shrink-0 rounded-control px-1 font-semibold text-dept-ink hover:underline"
        >
          Geri al
        </button>
      )}
    </div>
  ), { duration: 5000 })
}

// Mounted once in the root layout. Phone: just above the tab bar; desktop: centred under the content area (brief §2).
// Sonner's own toasts (toast.success, toast.error) still render here until each screen moves to notify().
export function NoticeHost() {
  const theme = usePageTheme()
  return (
    <Toaster
      theme={theme}
      className="ds-notices"
      position="bottom-center"
      containerAriaLabel="Bildirimler"
      duration={5000}
      offset={{ bottom: 'var(--notice-offset)' }}
      mobileOffset={{ bottom: 'var(--notice-offset)' }}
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
