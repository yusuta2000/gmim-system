import { useId, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

// The one look of a text box, select or date field. Focus takes the global :focus-visible ring; touch screens get 16 px
// text so iOS does not zoom (ADR-0009).
export const fieldControl = 'h-(--control-h) w-full min-w-0 rounded-control border border-control-border bg-surface px-3 text-body text-ink placeholder:text-ink-muted any-pointer-coarse:text-base disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-danger'
export const fieldTextarea = cn(fieldControl, 'h-auto min-h-16 py-2')
// The text inside a field starts after its 1 px border and 12 px padding. The label, hint and error start there too, so a
// label and the text under it share one leading edge (ADR-0053).
export const fieldTextInset = 'ps-[calc(0.75rem+1px)]'

export type FieldControlProps = { id: string; 'aria-invalid'?: true; 'aria-describedby'?: string }

// One form field: the label, an optional hint, the control and its error. The field wires the control's id, description
// and invalid state; `children` spreads them onto the control.
export function Field({ label, hint, error, id: given, hideLabel, className, children }: {
  label: string
  hint?: ReactNode
  error?: string
  id?: string
  hideLabel?: boolean
  className?: string
  children: (control: FieldControlProps) => ReactNode
}) {
  const generated = useId()
  const id = given ?? generated
  const described = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined
  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', className)}>
      <label htmlFor={id} className={hideLabel ? 'sr-only' : cn('text-label', fieldTextInset)}>{label}</label>
      {hint && <p id={`${id}-hint`} className={cn('text-meta', fieldTextInset)}>{hint}</p>}
      {children({ id, 'aria-invalid': error ? true : undefined, 'aria-describedby': described })}
      {error && <FormError id={`${id}-error`} className={fieldTextInset}>{error}</FormError>}
    </div>
  )
}

// An error that belongs to a whole form or action rather than one field.
export function FormError({ id, className, children }: { id?: string; className?: string; children: ReactNode }) {
  return <p id={id} role="alert" className={cn('text-meta text-danger', className)}>{children}</p>
}
