import Link from 'next/link'
import { ActionButtons, type Action } from '@/components/design-system/action-bar'

export type FocusCardProps = {
  // No title: nothing waits, and the card is one muted line instead.
  title?: string
  href?: string
  linkProps?: Pick<React.ComponentProps<typeof Link>, 'onClick'> & { 'data-record-focus'?: string }
  meta?: string
  // The big value: the day of the job ("11 Aralık Cuma").
  figure?: string
  // Time and place under the figure ("17:30 ile 19:30 arası, Tuzla Kampüsü B-204").
  detail?: string
  secondary?: Action
  primary?: Action
  // Other jobs waiting besides this one; the card words the link itself.
  moreCount?: number
  moreHref?: string
  moreLinkProps?: Pick<React.ComponentProps<typeof Link>, 'onClick'> & { 'data-record-focus'?: string }
  // The more link's own words when the queue is not jobs to answer ("1 sınavda daha gözetmen eksik").
  moreLabel?: string
  // The card's landmark name: what waits ("Yanıt bekleyen iş", "Onay bekleyen kayıt").
  label?: string
  emptyText?: string
  // Another surface (Peek) owns the screen's one primary button: Kabul et is drawn as secondary (brief §9.9 K3).
  muted?: boolean
}

// Canvas part OdakKarti, the inbox's one focus (brief §9.4): accent-soft ground, 12px corner, 16px padding; the title
// (focus title, ink, opens the record), meta, the date as the key value (smaller than the title, so the title leads), time and place as meta, then Reddet and
// Kabul et. Under the card a text link to the other waiting jobs. No label above the card.
export function FocusCard({ title, href, linkProps, meta, figure, detail, secondary, primary, moreCount = 0, moreHref, moreLinkProps, moreLabel, label = 'Yanıt bekleyen iş', emptyText = 'Yanıt bekleyen işiniz yok.', muted = false }: FocusCardProps) {
  if (!title) return <p data-part="focus-card" className="text-body text-ink-muted">{emptyText}</p>

  return (
    <div data-part="focus-card" className="flex min-w-0 flex-col gap-3">
      <section aria-label={label} className="flex min-w-0 flex-col gap-4 rounded-panel bg-dept-soft p-4">
        <div className="flex min-w-0 flex-col gap-1">
          {href ? (
            // Padding gives the title a 44px touch target; the negative margin keeps the text in place.
            // The padding sits on the link and the clamp on the text inside, so a fourth line never shows in the padding.
            <Link href={href} {...linkProps} title={title} className="block text-ink underline-offset-3 hover:underline any-pointer-coarse:-my-2.5 any-pointer-coarse:min-h-11 any-pointer-coarse:py-2.5">
              <span className="line-clamp-3 text-focus-title text-balance wrap-anywhere">{title}</span>
            </Link>
          ) : (
            <span className="line-clamp-3 text-focus-title text-balance wrap-anywhere">{title}</span>
          )}
          {meta && <span className="text-meta">{meta}</span>}
        </div>
        {(figure || detail) && (
          <div className="flex min-w-0 flex-col gap-1">
            {figure && <span className="text-key-value">{figure}</span>}
            {detail && <span className="text-meta wrap-anywhere">{detail}</span>}
          </div>
        )}
        {primary && <ActionButtons secondary={secondary} primary={primary} muted={muted} />}
      </section>
      {moreCount > 0 && moreHref && (
        // The negative margin keeps the text in place when the touch target grows.
        <Link href={moreHref} {...moreLinkProps} className="self-start text-list-title text-dept-ink underline-offset-3 hover:underline any-pointer-coarse:-my-2.5 any-pointer-coarse:inline-flex any-pointer-coarse:min-h-11 any-pointer-coarse:items-center">
          {moreLabel ?? `${moreCount} iş daha yanıt bekliyor`}
        </Link>
      )}
    </div>
  )
}
