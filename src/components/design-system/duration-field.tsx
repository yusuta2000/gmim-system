'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { Popover, PopoverContent } from '@ui-sdk/react/popover'
import { Field, fieldControl } from '@/components/design-system/field'
import { cn } from '@/lib/utils'

export type DurationOption = {
  readonly value: string
  readonly label: string
}

export const TASK_DURATION_OPTIONS: readonly DurationOption[] = [
  { value: 'none', label: 'Yok' },
  { value: '0.5', label: '0,5 saat' },
  { value: '1', label: '1 saat' },
  { value: '2', label: '2 saat' },
  { value: '3', label: '3 saat' },
  { value: '5', label: '5 saat' },
  { value: '7', label: '7 saat' },
  { value: '10', label: '10 saat' },
] as const

export const EXAM_DURATION_OPTIONS: readonly DurationOption[] = [
  { value: '0.5', label: '0,5 saat' },
  { value: '1', label: '1 saat' },
  { value: '1.5', label: '1,5 saat' },
  { value: '2', label: '2 saat' },
  { value: '2.5', label: '2,5 saat' },
  { value: '3', label: '3 saat' },
] as const

export function parseDurationHours(raw: string): number | null {
  const normalized = raw.trim().replace(',', '.').replace(/\s*saat$/i, '')
  if (!normalized || normalized === 'none') return null
  const num = Number(normalized)
  return Number.isFinite(num) && num > 0 && num <= 12 ? num : null
}

export function formatDurationLabel(raw: string): string {
  const hours = parseDurationHours(raw)
  if (hours === null) return 'Yok'
  return `${String(hours).replace('.', ',')} saat`
}

function displayDuration(value: string, options: readonly DurationOption[]): string {
  const match = options.find((opt) => opt.value === value)
  if (match) return match.label
  if (!value || value === 'none') return ''
  return formatDurationLabel(value)
}

const frameFocus =
  'has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-ring'

export type DurationFieldProps = {
  label?: string
  value: string
  onChange: (next: string) => void
  options: readonly DurationOption[]
  placeholder?: string
  hint?: ReactNode
  error?: string
  id?: string
  readOnly?: boolean
  disabled?: boolean
  className?: string
}

export function DurationField({
  label = 'Süre',
  value,
  onChange,
  options,
  placeholder = 'Süre seçin',
  hint,
  error,
  id,
  readOnly,
  disabled,
  className,
}: DurationFieldProps) {
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState(() => displayDuration(value, options))
  const [prevValue, setPrevValue] = useState(value)
  const [prevOptions, setPrevOptions] = useState(options)
  const [anchor, setAnchor] = useState<HTMLDivElement | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const blurTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const draftRef = useRef(draft)

  if (prevValue !== value || prevOptions !== options) {
    setPrevValue(value)
    setPrevOptions(options)
    setDraft(displayDuration(value, options))
  }

  useEffect(() => {
    draftRef.current = draft
  }, [draft])

  useEffect(() => () => {
    if (blurTimerRef.current) clearTimeout(blurTimerRef.current)
  }, [])

  const cancelBlurCommit = () => {
    if (blurTimerRef.current) {
      clearTimeout(blurTimerRef.current)
      blurTimerRef.current = null
    }
  }

  const commitDraft = (text: string) => {
    const trimmed = text.trim()
    const noneOption = options.find((opt) => opt.value === 'none')
    if (
      noneOption &&
      (trimmed === '' || trimmed.toLocaleLowerCase('tr-TR') === noneOption.label.toLocaleLowerCase('tr-TR'))
    ) {
      setDraft(noneOption.label)
      if (value !== noneOption.value) onChange(noneOption.value)
      return
    }
    const hours = parseDurationHours(trimmed)
    if (hours !== null) {
      const normalized = String(hours)
      setDraft(formatDurationLabel(normalized))
      if (normalized !== value) onChange(normalized)
    } else {
      setDraft(displayDuration(value, options))
    }
  }

  const locked = Boolean(readOnly || disabled)

  return (
    <Field label={label} hint={hint} error={error} id={id} className={className}>
      {(control) => (
        <Popover open={open && !locked} onOpenChange={setOpen}>
          <div
            ref={setAnchor}
            onClick={(event) => {
              if (locked) return
              if ((event.target as HTMLElement).closest('button')) return
              setOpen(true)
              inputRef.current?.focus()
            }}
            className={cn(
              fieldControl,
              'flex cursor-text items-center justify-between gap-2',
              frameFocus,
              error && 'border-danger has-[input:focus-visible]:outline-danger',
              locked && 'cursor-not-allowed opacity-70',
            )}
          >
            <input
              {...control}
              ref={inputRef}
              type="text"
              inputMode="decimal"
              autoComplete="off"
              readOnly={readOnly}
              disabled={disabled}
              value={draft}
              placeholder={placeholder}
              onChange={(event) => {
                cancelBlurCommit()
                setDraft(event.target.value)
              }}
              onBlur={() => {
                // Defer commit until focus settles so a parent Dialog focus trap does not bounce focus back.
                cancelBlurCommit()
                blurTimerRef.current = setTimeout(() => {
                  blurTimerRef.current = null
                  commitDraft(draftRef.current)
                }, 0)
              }}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
                  event.preventDefault()
                  cancelBlurCommit()
                  commitDraft(draft)
                  setOpen(false)
                } else if (event.key === 'ArrowDown' && !locked) {
                  event.preventDefault()
                  if (!open) setOpen(true)
                  requestAnimationFrame(() => {
                    const active = value
                      ? listRef.current?.querySelector<HTMLElement>(`[data-duration="${value}"]`)
                      : null
                    ;(active ?? listRef.current?.querySelector<HTMLElement>('button'))?.focus()
                  })
                } else if (event.key === 'Escape' && open) {
                  event.preventDefault()
                  event.stopPropagation()
                  setOpen(false)
                }
              }}
              className="min-w-0 flex-1 border-0 bg-transparent p-0 text-body text-ink tabular-nums outline-none placeholder:text-ink-muted any-pointer-coarse:text-base"
            />
            <button
              type="button"
              disabled={locked}
              aria-label="Süre listesini aç"
              aria-expanded={open}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                if (locked) return
                setOpen((prev) => !prev)
              }}
              className="flex shrink-0 items-center text-ink-muted hover:text-ink disabled:pointer-events-none"
            >
              <ChevronDown aria-hidden="true" className="size-4" />
            </button>
          </div>

          <PopoverContent
            anchor={anchor}
            sideOffset={6}
            initialFocus="none"
            finalFocus="none"
            onKeyDownCapture={(event) => {
              if (event.key === 'Escape') {
                event.preventDefault()
                event.stopPropagation()
                setOpen(false)
                inputRef.current?.focus()
              }
            }}
            className="z-50 flex max-h-60 w-(--anchor-width) min-w-32 flex-col overflow-hidden rounded-panel border border-hairline bg-surface p-1 text-ink shadow-float outline-none"
          >
            <div ref={listRef} className="min-h-0 flex-auto overflow-y-auto overscroll-contain">
              {options.map((opt) => {
                const active = opt.value === value
                return (
                  <button
                    key={opt.value}
                    type="button"
                    data-duration={opt.value}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => {
                      cancelBlurCommit()
                      setDraft(opt.label)
                      onChange(opt.value)
                      setOpen(false)
                      inputRef.current?.focus()
                    }}
                    className={cn(
                      'flex w-full cursor-default items-center justify-between rounded-control px-2 py-1.5 text-left text-meta tabular-nums outline-none hover:bg-surface-hover focus-visible:bg-surface-hover',
                      active ? 'bg-dept-soft text-label text-dept-ink' : 'text-ink',
                    )}
                  >
                    <span>{opt.label}</span>
                    {active && <Check aria-hidden="true" className="size-4" />}
                  </button>
                )
              })}
            </div>
          </PopoverContent>
        </Popover>
      )}
    </Field>
  )
}
