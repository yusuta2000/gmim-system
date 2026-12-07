import { isWaiting, statusLabel, type Perspective, type Status as StatusKey, type TaskOrigin } from '@/lib/format'
import { cn } from '@/lib/utils'

export type StatusProps = {
  status: StatusKey
  // Defaults to 'self'.
  perspective?: Perspective
  // Only tells "Kabul ettiniz" / "Reddettiniz" apart from "Onaylandı" / "Reddedildi"; defaults to a reported task.
  origin?: TaskOrigin
  // The word to show instead of the status's own (a gap count such as "2 eksik"); the colour stays the status's.
  label?: string
  // Written as data-slot, so a test or a style can find the word.
  slot?: string
  className?: string
}

export type StatusVariant = 'tag' | 'text'

// One colour per status, always shown beside its word (never colour alone). `bg` is used only by the tag.
const tone: Record<StatusKey, { ink: string; bg: string }> = {
  assigned: { ink: 'text-status-assigned-ink', bg: 'bg-status-assigned-bg' },
  pending: { ink: 'text-status-pending-ink', bg: 'bg-status-pending-bg' },
  approved: { ink: 'text-status-approved-ink', bg: 'bg-status-approved-bg' },
  completed: { ink: 'text-status-approved-ink', bg: 'bg-status-approved-bg' },
  rejected: { ink: 'text-status-rejected-ink', bg: 'bg-status-rejected-bg' },
}

// The one status module. 'tag': a small box (2px 8px, 8px corner) for a status that waits on someone. 'text': coloured
// words with no box, for a finished status or one inside a sentence. Without `variant` the status decides (brief §9.5):
// waiting is a tag, finished is text, so a screen cannot box a finished status by mistake.
// A status changes only after the server answered (invariant 11); its colour then eases over --dur-micro, the words at once.
export function Status({ status, perspective = 'self', origin, label, slot, variant, className }: StatusProps & { variant?: StatusVariant }) {
  const boxed = (variant ?? (isWaiting(status) ? 'tag' : 'text')) === 'tag'
  return (
    <span
      data-tag={boxed ? '' : undefined}
      data-status={status}
      data-slot={slot}
      className={cn('text-label transition-colors duration-(--dur-micro)', boxed && 'shrink-0 whitespace-nowrap rounded-control px-2 py-0.5', boxed && tone[status].bg, tone[status].ink, className)}
    >
      {label ?? statusLabel(status, perspective, origin)}
    </span>
  )
}

// Thin names kept for callers that already choose the form themselves.
export function StatusTag(props: StatusProps) {
  return <Status {...props} variant="tag" />
}

export function StatusText(props: StatusProps) {
  return <Status {...props} variant="text" />
}
