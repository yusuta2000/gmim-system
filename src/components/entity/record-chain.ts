// ADR-0029 madde 3: a record pressed inside a record opens as a new step of the same container. The steps are browser
// history entries, each remembering the one under it (record-navigation-context); this file reads them as a chain.
// It knows no container: Onaylar's and Personel's pane use it today, the preview, the Sıra and the list pages next.

type Step = { href: string; entryId?: string }

// The steps under the current record, the bottom first. `originOf` gives the step under a history entry. A step outside
// history (no entryId) ends the chain; so does a loop.
export function chainOf<T extends Step>(origin: T | undefined, originOf: (entryId: string) => T | undefined): T[] {
  const chain: T[] = []
  const seen = new Set<string>()
  for (let step = origin; step; step = step.entryId ? originOf(step.entryId) : undefined) {
    if (step.entryId && seen.has(step.entryId)) break
    if (step.entryId) seen.add(step.entryId)
    chain.unshift(step)
  }
  return chain
}

// How many steps back `target` is in `chain` (addresses, the bottom first, the open record last): 0 when it is the open
// record, undefined when it is not in the chain. A record in the chain twice is reached at its nearest step.
export function stepsBackTo(chain: string[], target: string): number | undefined {
  const at = chain.lastIndexOf(target)
  return at < 0 ? undefined : chain.length - 1 - at
}
