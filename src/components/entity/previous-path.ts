// The portal address before the current one, for back links on pages with no tab of their own (account, record pages).
// One per navigation session (record-navigation-context records into it and hands out `cameFrom`); the session is the
// one place that knows the way back. Kept in memory only: a reload or a link from outside starts empty, and the page
// falls back to the inbox.
export type PathMemory = { record: (path: string) => void; cameFrom: (pathname: string) => string | null }

export function pathMemory(): PathMemory {
  let current: string | null = null
  let previous: string | null = null
  return {
    record(path) {
      if (path === current) return
      // Changing a filter or opening a record in the screen is still the same page.
      if (path.split('?')[0] !== current?.split('?')[0]) previous = current
      current = path
    },
    // The page reading this may render before its own address is recorded, so "where I came from" is whichever entry is
    // not this page.
    cameFrom(pathname) {
      const samePage = (path: string | null) => path?.split('?')[0] === pathname
      if (current && !samePage(current)) return current
      return previous && !samePage(previous) ? previous : null
    },
  }
}
