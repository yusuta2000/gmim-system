import type { ReactNode } from 'react'

// A section's own name (brief §9.1 "Bölüm etiketi"): small, muted, sentence case, no letter spacing, no rule under it.
// Label → first row is 8px; sections are separated by space, not lines (the screen sets 32 / 40px between them).
export function SectionLabel({ children }: { children: ReactNode }) {
  return <h2 className="mb-2 text-section-label text-ink-muted">{children}</h2>
}
