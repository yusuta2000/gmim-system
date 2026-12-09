'use client'

import { useId, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from 'react'
import { Check, type LucideIcon } from 'lucide-react'
import { createSelectController, Select, SelectContent, SelectEmpty, SelectGroup, SelectGroupLabel, SelectInput, SelectItem, SelectItemIndicator, SelectList, SelectTrigger, SelectValue, type ListFilter, type SelectOpenChangeReason } from '@ui-sdk/react/select'
import { cn } from '@/lib/utils'

export const propertyBox = 'h-(--control-h) max-w-full min-w-0 rounded-control border border-hairline bg-surface text-meta text-ink hover:bg-surface-hover any-pointer-coarse:text-base disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-danger'
const pickerTrigger = cn(propertyBox, 'inline-flex items-center gap-1.5 pr-2.5 pl-2 whitespace-nowrap')
export const pickerContent = 'z-50 flex max-h-[min(var(--available-height),22rem)] min-w-(--anchor-width) flex-col overflow-hidden rounded-panel border border-hairline bg-surface p-1 text-ink shadow-float data-[presentation=sheet]:max-h-[75dvh] data-[presentation=sheet]:w-full data-[presentation=sheet]:rounded-b-none data-[presentation=sheet]:px-2 data-[presentation=sheet]:pb-[calc(0.5rem+env(safe-area-inset-bottom))]'
const pickerSearch = 'mb-1 h-(--control-h) w-full shrink-0 rounded-none border-0 border-b border-hairline bg-transparent px-2 text-meta text-ink outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring placeholder:text-ink-muted any-pointer-coarse:text-base'
const pickerItem = 'grid cursor-default grid-cols-[auto_1fr_auto_1rem] items-start rounded-control px-2 py-1.5 text-meta outline-none select-none data-highlighted:bg-surface-hover data-disabled:cursor-not-allowed data-disabled:opacity-50 any-pointer-coarse:py-2.5 any-pointer-coarse:text-base'
const pickerGroupLabel = 'px-2 pt-2 pb-1 text-section-label'
// The list keeps its height in the sheet, where the content has no fixed height of its own.
const pickerList = 'min-h-0 flex-auto overflow-y-auto overscroll-contain'

// Radix sees Escape on the document in capture, ahead of the select's handlers.
export function keepPropertySelectEscape(event: KeyboardEvent) {
  if ((event.target as Element | null)?.closest?.('[data-property-select][data-open]')) event.preventDefault()
}

export function PropertyGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <SelectGroup>
      <SelectGroupLabel className={pickerGroupLabel}>{label}</SelectGroupLabel>
      {children}
    </SelectGroup>
  )
}

// One option: an optional lead (the rank), the name with an optional muted hint under it, a figure on the right. A long
// name wraps (large text on a phone) and the lead and figure stay on its first line.
// Select has no description part for an item, so the name names it and the hint, or `description` (read out, not
// shown) when the lead and figure need words, describes it. `label` is what the button shows once chosen.
export function PropertyItem({ value, name, label = name, hint, lead, figure, description, disabled }: {
  value: string
  name: string
  label?: string
  hint?: string
  lead?: ReactNode
  figure?: ReactNode
  description?: string
  disabled?: boolean
}) {
  const id = useId()
  const described = hint ? `${id}-hint` : description ? `${id}-description` : undefined
  return (
    <SelectItem value={value} label={label} disabled={disabled} aria-labelledby={`${id}-name`} aria-describedby={described} className={pickerItem}>
      <span aria-hidden="true" className="me-2 min-w-[2ch] text-start text-ink-muted tabular-nums empty:me-0 empty:min-w-0">{lead}</span>
      <span className="min-w-0">
        <span id={`${id}-name`} className="block break-words text-ink">{name}</span>
        {hint && <span id={`${id}-hint`} className="block text-ink-muted">{hint}</span>}
      </span>
      <span aria-hidden="true" className="ms-2 text-ink-muted tabular-nums empty:ms-0">{figure}</span>
      {description && <span id={`${id}-description`} className="sr-only">{description}</span>}
      <SelectItemIndicator className="ms-2"><Check aria-hidden="true" className="size-4" /></SelectItemIndicator>
    </SelectItem>
  )
}

export function PropertySelect({ id, label, describedBy, icon: Icon, placeholder, value, onValueChange, onOpenChange, onOpenChangeComplete, name, error, disabled, searchLabel, empty, filter, suffix, className, triggerClassName, children }: {
  id: string
  label: string
  describedBy?: string
  icon?: LucideIcon
  placeholder: string
  value: string | null
  onValueChange: (value: string | null) => void
  onOpenChange?: (open: boolean, reason: SelectOpenChangeReason) => void
  onOpenChangeComplete?: (open: boolean) => void
  name?: string
  error?: string
  disabled?: boolean
  searchLabel: string
  empty: string
  filter?: ListFilter<string>
  suffix?: ReactNode
  className?: string
  triggerClassName?: string
  children: ReactNode
}) {
  const [controller] = useState(() => createSelectController<string>())
  const dismissedByEscape = useRef(false)
  const content = useRef<HTMLDivElement>(null)
  const onEscape = (event: ReactKeyboardEvent) => {
    if (event.key !== 'Escape' || !controller.isOpen()) return
    event.preventDefault()
    dismissedByEscape.current = controller.close({ reason: 'escape-key', event: event.nativeEvent })
  }

  return (
    <Select
      controller={controller}
      presentation="auto"
      value={value}
      onValueChange={(next: string | null) => onValueChange(next)}
      onOpenChange={onOpenChange && ((open, details) => onOpenChange(open, details.reason))}
      filter={filter}
      onOpenChangeComplete={(open) => {
        // The sheet's scroll snap can finish at its closed position when reopening on touch.
        const popup = content.current
        const viewport = popup?.parentElement
        if (open && popup?.dataset.presentation === 'sheet' && viewport?.dataset.slot === 'select-viewport') {
          const bounds = popup.getBoundingClientRect()
          const visual = window.visualViewport
          const bottom = visual ? visual.height + visual.offsetTop : window.innerHeight
          if (bounds.height && bounds.top >= bottom) viewport.scrollTop += bounds.bottom - bottom
        }
        if (!open && dismissedByEscape.current) {
          dismissedByEscape.current = false
          controller.focus()
        }
        onOpenChangeComplete?.(open)
      }}
      name={name}
      disabled={disabled}
      placeholder={placeholder}
    >
      <SelectTrigger
        id={id}
        data-property-select=""
        onKeyDownCapture={onEscape}
        aria-label={label}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : describedBy}
        className={triggerClassName ?? pickerTrigger}
      >
        {Icon && <Icon aria-hidden="true" strokeWidth={1.75} className="size-3.5 text-ink-muted" />}
        <SelectValue className="truncate data-placeholder:text-ink-muted" />
        {suffix}
      </SelectTrigger>
      <SelectContent ref={content} data-property-select="" onKeyDownCapture={onEscape} className={cn(pickerContent, className)}>
        <SelectInput aria-label={searchLabel} placeholder={searchLabel} className={pickerSearch} />
        <SelectEmpty className="px-2 py-1.5 text-meta text-ink-muted empty:hidden">{empty}</SelectEmpty>
        <SelectList className={pickerList}>{children}</SelectList>
      </SelectContent>
    </Select>
  )
}
