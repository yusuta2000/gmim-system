'use client'

import { useId, type ReactNode } from 'react'
import { Check, type LucideIcon } from 'lucide-react'
import { Select, SelectContent, SelectEmpty, SelectInput, SelectItem, SelectItemIndicator, SelectList, SelectTrigger, SelectValue } from '@ui-sdk/react/select'
import { cn } from '@/lib/utils'

// The new-task window's property row (ADR-0021): one look for its boxes, and its pickers open from the button they
// belong to, as a bottom sheet on a small touch screen.
export const propertyBox = 'h-(--control-h) max-w-full min-w-0 rounded-control border border-hairline bg-surface text-meta text-ink hover:bg-surface-hover any-pointer-coarse:text-base disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-danger'
const pickerTrigger = cn(propertyBox, 'inline-flex items-center gap-1.5 pr-2.5 pl-2 whitespace-nowrap')
// The list sits in the top layer (ui-sdk popups), so this only matches the neighbouring picker's value.
export const pickerContent = 'z-50 flex max-h-[min(var(--available-height),22rem)] min-w-(--anchor-width) flex-col rounded-panel border border-hairline bg-surface p-1 text-ink shadow-float data-[presentation=sheet]:max-h-[75dvh] data-[presentation=sheet]:w-full data-[presentation=sheet]:rounded-b-none data-[presentation=sheet]:px-2 data-[presentation=sheet]:pb-[calc(0.5rem+env(safe-area-inset-bottom))]'
const pickerSearch = 'mb-1 h-(--control-h) w-full shrink-0 rounded-none border-0 border-b border-hairline bg-transparent px-2 text-meta text-ink outline-none placeholder:text-ink-muted any-pointer-coarse:text-base'
const pickerItem = 'grid cursor-default grid-cols-[auto_1fr_auto_1rem] items-start gap-x-2 rounded-control px-2 py-1.5 text-meta outline-none select-none data-highlighted:bg-surface-hover any-pointer-coarse:py-2.5 any-pointer-coarse:text-base'
// The list keeps its height in the sheet, where the content has no fixed height of its own.
const pickerList = 'min-h-0 flex-auto overflow-y-auto overscroll-contain'

const ItemCheck = () => <SelectItemIndicator><Check aria-hidden="true" className="size-4" /></SelectItemIndicator>

// One option: an optional lead (the rank), the name with an optional muted hint under it, a figure on the right. A long
// name wraps (large text on a phone) and the lead and figure stay on its first line.
// Select has no description part for an item, so the name names it and the hint, or `description` (read out, not
// shown) when the lead and figure need words, describes it. `label` is what the button shows once chosen.
export function PropertyItem({ value, name, label = name, hint, lead, figure, description }: {
  value: string
  name: string
  label?: string
  hint?: string
  lead?: ReactNode
  figure?: ReactNode
  description?: string
}) {
  const id = useId()
  const described = hint ? `${id}-hint` : description ? `${id}-description` : undefined
  return (
    <SelectItem value={value} label={label} aria-labelledby={`${id}-name`} aria-describedby={described} className={pickerItem}>
      <span aria-hidden="true" className="min-w-[2ch] text-right text-ink-muted tabular-nums empty:min-w-0">{lead}</span>
      <span className="min-w-0">
        <span id={`${id}-name`} className="block break-words text-ink">{name}</span>
        {hint && <span id={`${id}-hint`} className="block text-ink-muted">{hint}</span>}
      </span>
      <span aria-hidden="true" className="text-ink-muted tabular-nums">{figure}</span>
      {description && <span id={`${id}-description`} className="sr-only">{description}</span>}
      <ItemCheck />
    </SelectItem>
  )
}

// A property button with a searchable list: the person and the barem.
export function PropertySelect({ id, label, icon: Icon, placeholder, value, onValueChange, onOpenChange, onOpenChangeComplete, name, error, disabled, searchLabel, empty, suffix, className, children }: {
  id: string
  label: string
  icon: LucideIcon
  placeholder: string
  value: string | null
  onValueChange: (value: string | null) => void
  onOpenChange?: (open: boolean, reason: string) => void
  onOpenChangeComplete?: (open: boolean) => void
  name?: string
  error?: string
  disabled?: boolean
  searchLabel: string
  empty: string
  suffix?: ReactNode
  className?: string
  children: ReactNode
}) {
  return (
    <Select
      presentation="auto"
      value={value}
      onValueChange={(next: string | null) => onValueChange(next)}
      onOpenChange={onOpenChange && ((open: boolean, details: { reason: string }) => onOpenChange(open, details.reason))}
      onOpenChangeComplete={onOpenChangeComplete}
      name={name}
    >
      <SelectTrigger
        id={id}
        aria-label={label}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        disabled={disabled}
        className={pickerTrigger}
      >
        <Icon aria-hidden="true" strokeWidth={1.75} className="size-3.5 text-ink-muted" />
        <SelectValue placeholder={placeholder} className="data-placeholder:text-ink-muted" />
        {suffix}
      </SelectTrigger>
      <SelectContent className={cn(pickerContent, className)}>
        <SelectInput aria-label={searchLabel} placeholder={searchLabel} className={pickerSearch} />
        <SelectEmpty className="px-2 py-1.5 text-meta text-ink-muted">{empty}</SelectEmpty>
        <SelectList className={pickerList}>{children}</SelectList>
      </SelectContent>
    </Select>
  )
}
