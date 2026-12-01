import { Skeleton } from '@/components/ui/skeleton'

const ROWS = ['a', 'b', 'c', 'd', 'e']

// Between pages, inside the shell: a page title and a list of rows, the shape most screens have.
export function PageLoading() {
  return (
    <div role="status" aria-label="Sayfa yükleniyor" aria-busy="true" className="max-w-3xl">
      <Skeleton className="h-8 w-48" />
      <ul className="mt-6">
        {ROWS.map((row) => (
          <li key={row} className="border-b border-hairline py-3.5 last:border-b-0">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="mt-2 h-3 w-1/3" />
          </li>
        ))}
      </ul>
    </div>
  )
}

// Before the session is known there is no shell yet: an empty canvas that still says it is loading.
export function SessionLoading() {
  return (
    <div role="status" aria-label="Sayfa yükleniyor" aria-busy="true" className="min-h-dvh bg-canvas">
      <span className="sr-only">Yükleniyor</span>
    </div>
  )
}
