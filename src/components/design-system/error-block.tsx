'use client'

import { Button } from '@/components/ui/button'

// A load error in the place of the content: what went wrong, and one way out. No box (brief §9.2 keeps boxes for the
// focus card and floating layers); the button is secondary so the screen's one primary action stays the only one.
export function ErrorBlock({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-start gap-3 py-3.5 lg:py-2.5">
      <p className="text-body text-ink">{message}</p>
      <Button type="button" variant="secondary" onClick={onRetry}>Yeniden dene</Button>
    </div>
  )
}
