import { cn } from '@/lib/utils'

export type SegmentedSwitchProps<K extends string> = {
  // Names the group for assistive tech ("Görünüm").
  label: string
  options: readonly { key: K; label: string }[]
  value: K
  onChange: (key: K) => void
  // true: the 24 px toolbar size (month grid); false: the 36 px page-level size. Both grow to 44 px on a coarse pointer (ADR-0009).
  compact?: boolean
  className?: string
}

// The one view switch: a sunken track with one pressed segment, each segment a toggle button (aria-pressed).
export function SegmentedSwitch<K extends string>({ label, options, value, onChange, compact = false, className }: SegmentedSwitchProps<K>) {
  const size = compact ? 'h-6 any-pointer-coarse:h-11' : 'min-h-11 lg:not-any-pointer-coarse:min-h-9'
  return (
    <div role="group" aria-label={label} className={cn('flex gap-1 rounded-control bg-surface-sunken p-1', className)}>
      {options.map((option) => (
        <button
          key={option.key}
          type="button"
          aria-pressed={value === option.key}
          onClick={() => onChange(option.key)}
          className={cn('text-label pressable rounded-control border border-transparent px-3 hover:text-ink aria-pressed:border-hairline aria-pressed:bg-surface aria-pressed:text-ink any-pointer-coarse:min-w-11', size)}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
