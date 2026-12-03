import Link from 'next/link'

// Kart 5: a record that is not there (404) or not the reader's to see (403). One wording for every record kind, and a
// way back to the list it belongs to.
export function RecordMissing({ noun, backHref, backLabel, headingLevel = 2 }: { noun: string; backHref: string; backLabel: string; headingLevel?: 1 | 2 }) {
  const Heading = headingLevel === 1 ? 'h1' : 'h2'
  return (
    <div data-part="record-missing" className="flex flex-col items-start gap-2">
      <Heading className="text-focus-title">{noun} bulunamadı</Heading>
      <p className="text-body text-ink-muted">Silinmiş olabilir ya da görme yetkiniz yok.</p>
      <Link href={backHref} className="inline-flex min-h-11 items-center text-body text-dept-ink underline-offset-3 hover:underline lg:not-any-pointer-coarse:min-h-8">
        {backLabel}
      </Link>
    </div>
  )
}
