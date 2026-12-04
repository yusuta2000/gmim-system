// A queue's selected record lives in the address as `?kayit=task:<id>` (E1, ADR-0024), so a reload, Back from a record
// opened from it and a copied link land on the same selection. Only tasks are queued today (Onaylar).
const QUEUE_RECORD = 'kayit'

// The same plain-id rule as the Peek: the id goes into a request path, so "..", "/" and the like open nothing.
export function parseQueueRecord(value: string | null): string | null {
  return value?.match(/^task:([A-Za-z0-9_-]+)$/)?.[1] ?? null
}

// The current page with `kayit` set (or removed, for null); every other parameter, ?department= included, stays.
export function queueRecordHref(pathname: string, search: string, taskId: string | null): string {
  const params = new URLSearchParams(search)
  params.delete(QUEUE_RECORD)
  const value = taskId ? `${QUEUE_RECORD}=task:${encodeURIComponent(taskId)}` : ''
  const query = [params.toString(), value].filter(Boolean).join('&')
  return query ? `${pathname}?${query}` : pathname
}

export function queueRecordOf(search: string): string | null {
  return parseQueueRecord(new URLSearchParams(search).get(QUEUE_RECORD))
}

export function hasQueueRecord(search: string): boolean {
  return new URLSearchParams(search).has(QUEUE_RECORD)
}
