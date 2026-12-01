import Link from 'next/link'
import { ActionButtons, type Action } from '@/components/design-system/action-bar'

export type FocusCardProps = {
  // No title: nothing waits, and the card is one muted line instead.
  title?: string
  href?: string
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
  // The more link's own words when the queue is not jobs to answer ("1 sınavda daha gözetmen eksik").
  moreLabel?: string
  // The card's landmark name: what waits ("Yanıt bekleyen iş", "Onay bekleyen kayıt").
  label?: string
  emptyText?: string
  // Another surface (Peek) owns the screen's one primary button: Kabul et is drawn as secondary (brief §9.9 K3).
  muted?: boolean
}

// Canvas part OdakKarti, the inbox's one focus (brief §9.4): accent-soft ground, 12px corner, 16px padding; the title
// (focus title, ink, opens the record), meta, the date as the big value, time and place as meta, then Reddet and
// Kabul et. Under the card a text link to the other waiting jobs. No label above the card.
export function FocusCard({ title, href, meta, figure, detail, secondary, primary, moreCount = 0, moreHref, moreLabel, label = 'Yanıt bekleyen iş', emptyText = 'Yanıt bekleyen işiniz yok.', muted = false }: FocusCardProps) {
  if (!title) return <p data-part="focus-card" className="text-body text-ink-muted">{emptyText}</p>

  return (
    <div data-part="focus-card" className="flex min-w-0 flex-col gap-3">
      <section aria-label={label} className="flex min-w-0 flex-col gap-4 rounded-panel bg-dept-soft p-4">
        <div className="flex min-w-0 flex-col gap-1">
          {href ? (
            // A one-line title is 26px tall; on a phone 9px above and below (cancelled by the margin) make it a 44px target.
            // The padding sits on the link and the clamp on the text inside, so a fourth line never shows in the padding.
            <Link href={href} title={title} className="block text-ink underline-offset-3 hover:underline max-lg:-my-[9px] max-lg:py-[9px]">
              <span className="line-clamp-3 text-focus-title text-balance wrap-anywhere">{title}</span>
            </Link>
          ) : (
            <span className="line-clamp-3 text-focus-title text-balance wrap-anywhere text-ink">{title}</span>
          )}
          {meta && <span className="text-meta text-ink-muted">{meta}</span>}
        </div>
        {(figure || detail) && (
          <div className="flex min-w-0 flex-col gap-1">
            {figure && <span className="text-figure text-ink">{figure}</span>}
            {detail && <span className="text-meta text-ink-muted wrap-anywhere">{detail}</span>}
          </div>
        )}
        {primary && <ActionButtons secondary={secondary} primary={primary} muted={muted} />}
      </section>
      {moreCount > 0 && moreHref && (
        // On a phone the link is a 44px target; the negative margin keeps its text where the canvas puts it.
        <Link href={moreHref} className="self-start text-body font-medium text-dept-ink underline-offset-3 hover:underline max-lg:-my-2.5 max-lg:inline-flex max-lg:min-h-11 max-lg:items-center">
          {moreLabel ?? `${moreCount} iş daha yanıt bekliyor`}
        </Link>
      )}
    </div>
  )
}
