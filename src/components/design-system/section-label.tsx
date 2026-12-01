import type { ReactNode } from 'react'

// A section's own name (brief §9.1 "Bölüm etiketi"): small, muted, sentence case, no letter spacing, no rule under it.
// Label → first row is 8px; sections are separated by space, not lines (the screen sets 32 / 40px between them).
// Level 3 inside a record whose own title is the level-two heading (person record).
export function SectionLabel({ children, level = 2 }: { children: ReactNode; level?: 2 | 3 }) {
  const Heading = level === 3 ? 'h3' : 'h2'
  return <Heading className="mb-2 text-section-label text-ink-muted">{children}</Heading>
}
