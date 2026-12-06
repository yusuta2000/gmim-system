import type { KeyboardEvent } from 'react'

// Up and down walk a list of record links like Linear's inbox (ADR-0024 madde 9): the one way Onaylar, Personel and the
// Görevlendirme sırası move through their rows. Focus goes to the next link marked `data-record-focus="<prefix>…"`
// inside the list; with `select` (a record beside the list) each step is also a selection, so it opens that row.
export function walkList(event: KeyboardEvent<HTMLElement>, prefix: string, select: boolean) {
  if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
  const links = [...event.currentTarget.querySelectorAll<HTMLAnchorElement>(`a[data-record-focus^="${prefix}"]`)]
  const at = links.indexOf(document.activeElement as HTMLAnchorElement)
  const next = at < 0 ? undefined : links[at + (event.key === 'ArrowDown' ? 1 : -1)]
  if (!next) return
  event.preventDefault()
  next.focus()
  if (select) next.click()
}
