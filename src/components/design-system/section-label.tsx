import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

// A section's own name (brief §9.1 "Bölüm etiketi"): small, muted, sentence case, no letter spacing, no rule under it.
// Label → first row is 8px; sections are separated by space, not lines (the screen sets 32 / 40px between them).
// Level 3 inside a record whose own title is the level-two heading (person record).
// `className` replaces the default 8px gap under the label where the screen sets its own ("" for none); `id` names the section for aria-labelledby.
export function SectionLabel({ children, level = 2, id, className = 'mb-2' }: { children: ReactNode; level?: 2 | 3; id?: string; className?: string }) {
  const Heading = level === 3 ? 'h3' : 'h2'
  return <Heading id={id} className={cn('text-section-label', className)}>{children}</Heading>
}
