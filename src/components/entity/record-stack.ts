// ADR-0029 madde 3: a record pressed inside a record opens as a new step of the same container. The steps are browser
// history entries, each remembering the one under it (record-navigation-context); this file reads them as a stack.
// It knows no container: Onaylar's and Personel's pane use it today, the preview, the Sıra and the list pages next.

type Step = { href: string; entryId?: string }

// The steps under the current record, the bottom first. `originOf` gives the step under a history entry. A step outside
// history (no entryId) ends the stack; so does a loop.
export function stackOf<T extends Step>(origin: T | undefined, originOf: (entryId: string) => T | undefined): T[] {
  const stack: T[] = []
  const seen = new Set<string>()
  for (let step = origin; step; step = step.entryId ? originOf(step.entryId) : undefined) {
    if (step.entryId && seen.has(step.entryId)) break
    if (step.entryId) seen.add(step.entryId)
    stack.unshift(step)
  }
  return stack
}

// How many steps back `target` is in `stack` (addresses, the bottom first, the open record last): 0 when it is the open
// record, undefined when it is not in the stack. A record in the stack twice is reached at its nearest step.
export function stepsBackTo(stack: string[], target: string): number | undefined {
  const at = stack.lastIndexOf(target)
  return at < 0 ? undefined : stack.length - 1 - at
}
