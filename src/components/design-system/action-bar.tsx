'use client'

import { useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export type Action = {
  label: string
  // Return the request's promise (e.g. React Query's mutateAsync): the primary button takes no other press until it settles.
  onClick: () => void | Promise<unknown>
  // The request is running: the button reads "Gönderiliyor" and nothing in the bar can be pressed (invariant 11).
  pending?: boolean
  disabled?: boolean
  // The button leaves for another screen: coming back, focus returns to it (ADR-0029 madde 5, data-record-focus).
  focusKey?: string
}

export type ActionBarProps = {
  note?: string
  secondary?: Action
  primary: Action
  // A bar that floats over content (selection on Onaylar): one shadowed surface, the only shadow in the system.
  floating?: boolean
  // Another bar on screen owns the one filled button (Onaylar's bulk approval beside the open record's bar).
  muted?: boolean
}

// One decision: an optional secondary choice and the primary one. Shared by ActionBar and FocusCard, so the "one filled
// button" rule and the busy state live in one place. `muted` draws the primary as secondary while another surface owns
// the screen's one primary button (brief §9.9 K3: Peek open over the inbox).
// `danger` fills the primary with the danger colour; only DecisionDialog passes it (spec §4.0: danger lives there alone).
export function ActionButtons({ secondary, primary, muted = false, danger = false, className }: { secondary?: Action; primary: Action; muted?: boolean; danger?: boolean; className?: string }) {
  const busy = !!(primary.pending || secondary?.pending)
  // Two presses in one tick both land before React draws the busy state; a synchronous lock refuses the second.
  // A duplicate request can do harm (Telafi would add the points twice).
  const lock = useRef(false)
  useEffect(() => { if (!busy) lock.current = false }, [busy])
  const pressPrimary = () => {
    if (lock.current) return
    lock.current = true
    let result: void | Promise<unknown>
    try {
      result = primary.onClick()
    } catch (error) {
      lock.current = false
      throw error
    }
    if (result instanceof Promise) result.then(() => { lock.current = false }, () => { lock.current = false })
    else lock.current = false
  }
  return (
    // wrap-reverse: when the two labels do not fit one line, the primary (second in Tab order) goes on top (T24).
    <div className={cn('flex flex-wrap-reverse gap-2', className)}>
      {secondary && <ActionButton action={secondary} emphasis="secondary" busy={busy} />}
      <ActionButton action={{ ...primary, onClick: pressPrimary }} emphasis={muted ? 'secondary' : 'primary'} danger={danger && !muted} busy={busy} />
    </div>
  )
}

function ActionButton({ action, emphasis, danger = false, busy }: { action: Action; emphasis: 'primary' | 'secondary'; danger?: boolean; busy: boolean }) {
  return (
    <Button
      type="button"
      variant={danger ? 'destructive' : emphasis === 'primary' ? 'default' : 'secondary'}
      data-emphasis={emphasis}
      data-record-focus={action.focusKey}
      data-danger={danger || undefined}
      aria-busy={action.pending || undefined}
      disabled={busy || action.disabled}
      onClick={action.onClick}
      // No min-w-0 and no truncate: a button is never narrower than its label, so the row wraps instead of cutting it.
      className={cn('flex-1 px-4 text-body lg:flex-none', emphasis === 'primary' && 'font-semibold')}
    >
      <span>{action.pending ? 'Gönderiliyor' : action.label}</span>
    </Button>
  )
}

// Canvas part EylemCubugu: the Triage bar under a record and the selection bar on Onaylar. Phone: the muted note above,
// buttons sharing the width. Desktop: note on the left, buttons on the right of one line.
export function ActionBar({ note, secondary, primary, floating = false, muted = false }: ActionBarProps) {
  return (
    <div
      data-part="action-bar"
      data-floating={floating || undefined}
      className={cn(
        // short: a landscape phone has under 500 px of height; note and buttons share one row so the fixed bar stays one control tall (ADR-0009, M4).
        'flex min-w-0 flex-col gap-2 short:flex-row short:items-center short:gap-3 lg:flex-row lg:items-center lg:gap-3',
        floating && 'rounded-panel border border-hairline bg-surface p-3 shadow-float lg:py-2 lg:pr-2 lg:pl-4',
      )}
    >
      {note && <p className="min-w-0 text-meta wrap-anywhere short:flex-1 lg:flex-1">{note}</p>}
      <ActionButtons secondary={secondary} primary={primary} muted={muted} className="shrink-0 short:ml-auto lg:ml-auto" />
    </div>
  )
}
