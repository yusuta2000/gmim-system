import { isWaiting, statusLabel, type Perspective, type Status as StatusKey, type TaskOrigin } from '@/lib/format'
import { cn } from '@/lib/utils'

export type StatusProps = {
  status: StatusKey
  perspective: Perspective
  // Only tells "Kabul ettiniz" / "Reddettiniz" apart from "Onaylandı" / "Reddedildi"; defaults to a reported task.
  origin?: TaskOrigin
  className?: string
}

const tagTone: Partial<Record<StatusKey, string>> = {
  assigned: 'bg-status-assigned-bg text-status-assigned-ink',
  pending: 'bg-status-pending-bg text-status-pending-ink',
}

const textTone: Partial<Record<StatusKey, string>> = {
  approved: 'text-status-approved-ink',
  completed: 'text-status-approved-ink',
  rejected: 'text-status-rejected-ink',
}

// Canvas Satir .pc-et: a small tag for a status that waits on someone (section-label size, 500, 2px 8px, 4px corner).
// A status changes only after the server answered (invariant 11); its colour then eases over 150 ms, the words at once.
export function StatusTag({ status, perspective, origin, className }: StatusProps) {
  return (
    <span data-tag="" data-status={status} className={cn('shrink-0 whitespace-nowrap rounded-tag px-2 py-0.5 text-section-label font-medium transition-colors duration-150', tagTone[status], className)}>
      {statusLabel(status, perspective, origin)}
    </span>
  )
}

// Canvas Satir .pc-bit: a finished status is coloured text, weight 500, no box.
export function StatusText({ status, perspective, origin, className }: StatusProps) {
  return (
    <span data-status={status} className={cn('font-medium transition-colors duration-150', textTone[status], className)}>
      {statusLabel(status, perspective, origin)}
    </span>
  )
}

// Brief §9.5: the status decides its own form, so a screen cannot box a finished status by mistake.
export function Status(props: StatusProps) {
  return isWaiting(props.status) ? <StatusTag {...props} /> : <StatusText {...props} />
}
