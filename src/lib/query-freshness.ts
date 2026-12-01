// How long a cached list counts as fresh. Lists other people change under you (approvals, tasks, exams, dashboard)
// stay fresh ~30 s; reference lists that change rarely (baremler, name lists, announcements, points) 5 minutes.
// Prefetch and the screens use the same value for the same list, so a warmed list is not fetched again on arrival.
export const FRESH = { short: 30_000, long: 5 * 60_000 } as const
