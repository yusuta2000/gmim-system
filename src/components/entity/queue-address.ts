// A queue's selected record lives in the address as `?kayit=task:<id>` (E1, ADR-0024), so a reload, Back from a record
// opened from it and a copied link land on the same selection. Only tasks are queued today (Onaylar).
const QUEUE_RECORD = 'kayit'

// The same plain-id rule as the Peek: the id goes into a request path, so "..", "/" and the like open nothing.
export function parseQueueRecord(value: string | null): string | null {
  return value?.match(/^task:([A-Za-z0-9_-]+)$/)?.[1] ?? null
}

// The open record's tasks view (E1 bilet 06): "Tümü" open, its page and search. It belongs to one record.
const RECORD_TASKS = ['gorevler', 'sayfa', 'ara'] as const
export type RecordTasksView = { open: boolean; page: number; search: string }

// The current page with `kayit` set (or removed, for null); every other parameter, ?department= included, stays, but
// the previous record's tasks view does not.
export function queueRecordHref(pathname: string, search: string, taskId: string | null): string {
  const params = new URLSearchParams(search)
  params.delete(QUEUE_RECORD)
  for (const key of RECORD_TASKS) params.delete(key)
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

export function recordTasksOf(search: string): RecordTasksView {
  const params = new URLSearchParams(search)
  const page = Number(params.get('sayfa'))
  return { open: params.get('gorevler') === 'ac', page: Number.isInteger(page) && page > 1 ? page : 1, search: params.get('ara') ?? '' }
}

// The record's tasks view written for `taskId`, which is selected with it (kayit last); a closed view writes nothing.
// Without `taskId` the record is the page itself (a person's record, E3): only the view is written.
export function recordTasksHref(pathname: string, search: string, taskId: string | null, view: RecordTasksView): string {
  const params = new URLSearchParams(queueRecordHref(pathname, search, null).split('?')[1] ?? '')
  if (view.open) {
    params.set('gorevler', 'ac')
    if (view.page > 1) params.set('sayfa', String(view.page))
    if (view.search) params.set('ara', view.search)
  }
  const query = [params.toString(), taskId && `${QUEUE_RECORD}=task:${encodeURIComponent(taskId)}`].filter(Boolean).join('&')
  return query ? `${pathname}?${query}` : pathname
}
