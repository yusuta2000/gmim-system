// Loading placeholders in the shape of what will arrive (DESIGN.md), still: no shimmer, no entrance.
// Bars sit on the line boxes of the real type roles, so nothing jumps when the content replaces them.

const bar = 'block rounded-control bg-surface-hover'

export function ListSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div role="status" aria-label="Yükleniyor" aria-busy="true">
      <ul>
      {Array.from({ length: rows }, (_, index) => (
        <li key={index} data-part="row-skeleton" className="group/row list-none">
          <span className="flex flex-col gap-1 border-b border-hairline py-3.5 group-last/row:border-transparent lg:py-2.5">
            <span className="flex h-(--lh-list-title) items-center"><span className={`${bar} h-[0.75em] w-2/3 text-list-title`} /></span>
            <span className="flex h-(--lh-meta) items-center"><span className={`${bar} h-[0.75em] w-1/3 text-meta`} /></span>
          </span>
        </li>
      ))}
      </ul>
    </div>
  )
}

// Brief §9.3 record: title, meta, then the property grid (label column 96px phone, 112px desktop).
export function RecordSkeleton() {
  return (
    <div role="status" aria-label="Yükleniyor" aria-busy="true">
      <span className="flex h-(--lh-focus-title) items-center"><span className={`${bar} h-[0.75em] w-3/4 text-focus-title`} /></span>
      <span className="mt-1 flex h-(--lh-meta) items-center"><span className={`${bar} h-[0.75em] w-1/3 text-meta`} /></span>
      <div className="mt-6 grid grid-cols-[96px_minmax(0,1fr)] gap-3 lg:grid-cols-[112px_minmax(0,1fr)]">
        {['w-2/3', 'w-1/2', 'w-1/3', 'w-1/4'].map((width) => (
          <span key={width} className="contents">
            <span className="flex h-(--lh-body) items-center"><span className={`${bar} h-[0.75em] w-16 text-meta`} /></span>
            <span className="flex h-(--lh-body) items-center"><span className={`${bar} h-[0.75em] ${width} text-body`} /></span>
          </span>
        ))}
      </div>
    </div>
  )
}
