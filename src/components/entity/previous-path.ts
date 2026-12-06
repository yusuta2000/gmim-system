// The portal address before the current one, for back links on pages with no tab of their own (account). Part of the
// navigation session (record-navigation-context records it); the session is the one place that knows the way back.
// Kept in memory only: a reload or a link from outside starts empty, and the page falls back to the inbox.
let current: string | null = null
let previous: string | null = null

export function recordPath(path: string) {
  if (path === current) return
  // Changing a filter or opening a Peek is still the same page.
  if (path.split('?')[0] !== current?.split('?')[0]) previous = current
  current = path
}

// The page reading this may render before its own address is recorded, so "where I came from" is whichever entry is not this page.
export function cameFrom(pathname: string): string | null {
  const samePage = (path: string | null) => path?.split('?')[0] === pathname
  if (current && !samePage(current)) return current
  return previous && !samePage(previous) ? previous : null
}

export function forgetPaths() {
  current = null
  previous = null
}
