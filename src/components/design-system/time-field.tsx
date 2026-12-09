'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Check, Clock } from 'lucide-react'
import { Popover, PopoverContent } from '@ui-sdk/react/popover'
import { Field, fieldControl } from '@/components/design-system/field'
import { cn } from '@/lib/utils'

const pad2 = (n: number) => String(n).padStart(2, '0')

export const TIME_SLOTS = Array.from(
  { length: 96 },
  (_, i) => `${pad2(Math.floor(i / 4))}:${pad2((i % 4) * 15)}`,
)

export function parseTimeText(raw: string): string | null {
  const t = raw.trim()
  if (!t) return ''
  const twoDigits = t.match(/^(\d{1,2})$/)
  if (twoDigits) {
    const h = Number(twoDigits[1])
    return h >= 0 && h <= 23 ? `${pad2(h)}:00` : null
  }
  const threeDigits = t.match(/^(\d)(\d{2})$/)
  if (threeDigits) {
    const h = Number(threeDigits[1])
    const m = Number(threeDigits[2])
    return h >= 0 && h <= 9 && m >= 0 && m <= 59 ? `${pad2(h)}:${pad2(m)}` : null
  }
  const fourDigits = t.match(/^(\d{2})(\d{2})$/)
  if (fourDigits) {
    const h = Number(fourDigits[1])
    const m = Number(fourDigits[2])
    return h >= 0 && h <= 23 && m >= 0 && m <= 59 ? `${pad2(h)}:${pad2(m)}` : null
  }
  const separated = t.match(/^(\d{1,2})[:.,\s](\d{1,2})$/)
  if (separated) {
    const h = Number(separated[1])
    const m = Number(separated[2])
    return h >= 0 && h <= 23 && m >= 0 && m <= 59 ? `${pad2(h)}:${pad2(m)}` : null
  }
  return null
}

export function computeEndTime(start: string, durationHours: number | null): string {
  if (!start || durationHours === null) return ''
  const match = start.match(/^(\d{2}):(\d{2})$/)
  if (!match) return ''
  const total = (Number(match[1]) * 60 + Number(match[2]) + Math.round(durationHours * 60)) % (24 * 60)
  return `${pad2(Math.floor(total / 60))}:${pad2(total % 60)}`
}

const frameFocus =
  'has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-ring'

export type TimeFieldProps = {
  label?: string
  value: string
  onChange: (next: string) => void
  placeholder?: string
  hint?: ReactNode
  error?: string
  id?: string
  readOnly?: boolean
  disabled?: boolean
  className?: string
}

export function TimeField({
  label = 'Başlangıç saati',
  value,
  onChange,
  placeholder = 'SS:DD',
  hint,
  error,
  id,
  readOnly,
  disabled,
  className,
}: TimeFieldProps) {
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState(value)
  const [prevValue, setPrevValue] = useState(value)
  const [anchor, setAnchor] = useState<HTMLDivElement | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const blurTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const draftRef = useRef(draft)

  if (prevValue !== value) {
    setPrevValue(value)
    setDraft(value)
  }

  useEffect(() => {
    draftRef.current = draft
  }, [draft])

  useEffect(() => () => {
    if (blurTimerRef.current) clearTimeout(blurTimerRef.current)
  }, [])

  useEffect(() => {
    if (!open) return
    const targetTime = value || '09:00'
    const frame = requestAnimationFrame(() => {
      const targetBtn =
        listRef.current?.querySelector<HTMLElement>(`[data-time="${targetTime}"]`) ??
        listRef.current?.querySelector<HTMLElement>('[data-time="09:00"]')
      targetBtn?.scrollIntoView?.({ block: 'center' })
    })
    return () => cancelAnimationFrame(frame)
  }, [open, value])

  const cancelBlurCommit = () => {
    if (blurTimerRef.current) {
      clearTimeout(blurTimerRef.current)
      blurTimerRef.current = null
    }
  }

  const commitDraft = (text: string) => {
    const parsed = parseTimeText(text)
    if (parsed !== null) {
      setDraft(parsed)
      if (parsed !== value) onChange(parsed)
    } else {
      setDraft(value)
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
              inputMode="numeric"
              autoComplete="off"
              readOnly={readOnly}
              disabled={disabled}
              value={draft}
              placeholder={placeholder}
              onChange={(event) => {
                cancelBlurCommit()
                const next = event.target.value
                setDraft(next)
                if (next === '') onChange('')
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
                    const active = value ? listRef.current?.querySelector<HTMLElement>(`[data-time="${value}"]`) : null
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
              aria-label="Saat listesini aç"
              aria-expanded={open}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                if (locked) return
                setOpen((prev) => !prev)
              }}
              className="flex shrink-0 items-center text-ink-muted hover:text-ink disabled:pointer-events-none"
            >
              <Clock aria-hidden="true" className="size-4" />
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
              {TIME_SLOTS.map((slot) => {
                const active = slot === value
                return (
                  <button
                    key={slot}
                    type="button"
                    data-time={slot}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => {
                      cancelBlurCommit()
                      setDraft(slot)
                      onChange(slot)
                      setOpen(false)
                      inputRef.current?.focus()
                    }}
                    className={cn(
                      'flex w-full cursor-default items-center justify-between rounded-control px-2 py-1.5 text-left text-meta tabular-nums outline-none hover:bg-surface-hover focus-visible:bg-surface-hover',
                      active ? 'bg-dept-soft text-label text-dept-ink' : 'text-ink',
                    )}
                  >
                    <span>{slot}</span>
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
