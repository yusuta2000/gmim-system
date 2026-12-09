'use client'

import { useRef, useState, type ReactNode } from 'react'
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react'
import {
  CalendarDay,
  CalendarGrid,
  CalendarHeading,
  CalendarNext,
  CalendarPrevious,
  CalendarWeekday,
  CalendarWeekdays,
  CalendarWeeks,
  createDatePickerController,
  DatePicker,
  DatePickerContent,
  DatePickerInput,
  DatePickerTrigger,
} from '@ui-sdk/react/date-picker'
import { Field, fieldControl } from '@/components/design-system/field'
import { cn } from '@/lib/utils'

const frameFocus =
  'has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-ring'

export type DateFieldProps = {
  label?: string
  value: string
  onChange: (next: string) => void
  hint?: ReactNode
  error?: string
  id?: string
  readOnly?: boolean
  disabled?: boolean
  className?: string
}

export function DateField({
  label = 'Tarih',
  value,
  onChange,
  hint,
  error,
  id,
  readOnly,
  disabled,
  className,
}: DateFieldProps) {
  const [dateController] = useState(() => createDatePickerController())
  const [dateBox, setDateBox] = useState<HTMLDivElement | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const locked = Boolean(readOnly || disabled)

  return (
    <Field label={label} hint={hint} error={error} id={id} className={className}>
      {(control) => (
        <DatePicker
          controller={dateController}
          value={value || null}
          onValueChange={(next) => {
            if (typeof next === 'string') onChange(next)
            else if (next === null) onChange('')
          }}
          locale="tr-TR"
          weekStartsOn={1}
          presentation="auto"
          readOnly={readOnly}
          disabled={disabled}
        >
          <div
            ref={setDateBox}
            onClick={(event) => {
              if (locked) return
              if ((event.target as HTMLElement).closest('button')) return
              dateController.open()
            }}
            className={cn(
              fieldControl,
              'flex cursor-pointer items-center justify-between gap-2',
              frameFocus,
              error && 'border-danger has-[input:focus-visible]:outline-danger',
              locked && 'cursor-not-allowed opacity-70',
            )}
          >
            <DatePickerInput
              {...control}
              ref={inputRef}
              onKeyDown={(event) => {
                if (event.key === 'ArrowDown' && !locked) {
                  event.preventDefault()
                  dateController.open()
                }
              }}
              className="min-w-0 flex-1 border-0 bg-transparent p-0 text-body text-ink outline-none any-pointer-coarse:text-base"
            />
            <DatePickerTrigger
              aria-label="Takvimi aç"
              className="flex shrink-0 items-center text-ink-muted hover:text-ink disabled:pointer-events-none"
            >
              <CalendarIcon aria-hidden="true" className="size-4" />
            </DatePickerTrigger>
          </div>

          <DatePickerContent
            anchor={dateBox}
            sideOffset={6}
            onKeyDownCapture={(event) => {
              if (event.key === 'Escape') {
                event.preventDefault()
                event.stopPropagation()
                dateController.close()
                inputRef.current?.focus()
              }
            }}
            className="z-50 w-fit rounded-panel border border-hairline bg-surface p-3 text-ink shadow-float outline-none"
          >
            <div className="mb-2 flex items-center justify-between gap-2">
              <CalendarPrevious
                aria-label="Önceki ay"
                className="flex size-7 items-center justify-center rounded-control text-ink-muted hover:bg-surface-hover hover:text-ink"
              >
                <ChevronLeft aria-hidden="true" className="size-4" />
              </CalendarPrevious>
              <CalendarHeading className="text-label text-ink" />
              <CalendarNext
                aria-label="Sonraki ay"
                className="flex size-7 items-center justify-center rounded-control text-ink-muted hover:bg-surface-hover hover:text-ink"
              >
                <ChevronRight aria-hidden="true" className="size-4" />
              </CalendarNext>
            </div>
            <CalendarGrid className="w-fit">
              <CalendarWeekdays className="[&>[role=row]]:grid [&>[role=row]]:grid-cols-7 [&>[role=row]]:gap-0.5">
                {(index) => (
                  <CalendarWeekday
                    key={index}
                    index={index}
                    className="flex size-8 items-center justify-center text-meta text-ink-muted"
                  />
                )}
              </CalendarWeekdays>
              <CalendarWeeks className="flex flex-col gap-0.5 [&>[role=row]]:grid [&>[role=row]]:grid-cols-7 [&>[role=row]]:gap-0.5">
                {(cell) => (
                  <CalendarDay
                    value={cell.date}
                    data-date={cell.date}
                    className="flex size-8 items-center justify-center rounded-control text-meta tabular-nums outline-none hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-ring data-outside:text-ink-muted/50 data-selected:bg-dept data-selected:text-on-accent data-today:border data-today:border-dept-ink data-today:text-dept-ink data-selected:data-today:border-transparent"
                  />
                )}
              </CalendarWeeks>
            </CalendarGrid>
          </DatePickerContent>
        </DatePicker>
      )}
    </Field>
  )
}
