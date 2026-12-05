import { EmptyLine } from '@/components/design-system/empty-line'
import { SectionLabel } from '@/components/design-system/section-label'
import { formatPoints } from '@/lib/format'

export type PersonBreakdownRow = { label: string; count: number; points: number }

export function PersonPointsSummary({ points, rank, total }: { points: number; rank?: number | null; total?: number }) {
  return (
    <p className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
      <span className="text-figure">{formatPoints(points)}</span>
      <span className="text-meta">{rank == null || total == null ? 'Sırada değil' : `Görev sırası ${rank} / ${total}`}</span>
    </p>
  )
}

// The breakdown counts every approved task, not only this period's (the Görevlendirme sırası row beside it does; ADR-0025).
const label = 'Onaylı görevler (tüm kayıtlar)'
const numberHeading = 'w-px whitespace-nowrap py-2 pl-3 text-right text-section-label'
const numberCell = 'whitespace-nowrap py-2 pl-3 text-right tabular-nums'

export function PersonPointsBreakdown({ rows, totalPoints, level }: { rows: PersonBreakdownRow[]; totalPoints?: number; level: 2 | 3 }) {
  const count = rows.reduce((sum, row) => sum + row.count, 0)
  const points = rows.reduce((sum, row) => sum + row.points, 0)

  return (
    <section aria-label={label}>
      <SectionLabel level={level}>{label}</SectionLabel>
      {rows.length === 0 ? <EmptyLine text="Onaylı görev yok." /> : (
        <table aria-label={label} className="w-full border-collapse text-body">
          <thead>
            <tr className="border-b border-hairline">
              <th scope="col" className="py-2 text-left text-section-label">Barem</th>
              <th scope="col" className={numberHeading}>Adet</th>
              <th scope="col" className={numberHeading}>Puan</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.label} className="border-b border-hairline align-baseline">
                <th scope="row" className="py-2 pr-3 text-left wrap-anywhere [font-weight:inherit]">{row.label}</th>
                <td className={`${numberCell} text-ink-muted`}>{row.count}</td>
                <td className={numberCell}>{row.points}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="align-baseline">
              <th scope="row" className="py-2 pr-3 text-left font-semibold text-ink wrap-anywhere">Döküm toplamı</th>
              <td className={`${numberCell} text-ink-muted`}>{count}</td>
              <td className={`${numberCell} font-semibold text-ink`}>{points}</td>
            </tr>
          </tfoot>
        </table>
      )}
      {totalPoints !== undefined && points !== totalPoints && (
        <p className="mt-2 text-meta">Döküm tüm onaylı görevleri kapsar. Döküm toplamı ile toplam puan farklı olabilir.</p>
      )}
    </section>
  )
}
