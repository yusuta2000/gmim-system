import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { describe, expect, it } from 'vitest'
import { screenTypeOf } from '@/components/entity/record-opening'
import { EKRANLAR, KALIPLAR, KIPLER, type KalipKimligi } from './kalip-manifestosu'

// E3.6 K3: a record opens in the part the manifesto names for its screen, the shared parts carry no layout mode the
// manifesto does not name, and screen files write no raw pixel, type size, weight or colour (gezinme modeli §8.1).
// The manifesto (kalip-manifestosu.ts) is written from the rules (kalıp kataloğu taslağı, ADR-0029 m2, ADR-0031), not
// from what the code does today. Prior art: gezinme-kurali.test.ts (SERBEST/IZIN).
//
// IZIN is the deviations of main before E3.5 (46d0d56) that are still there; it only shrinks. A deviation E3.5 brought
// is never allowed. GIDERILDI is the rest of that baseline, fixed since: it must not come back.

type Izin = { yer: string; neden: string }

// Measured at 46d0d56 with this file (E3.6 bilet 04): 16 raw values, all still here; nothing else. The 17th is the
// same baseline's, found when the scan took in src/app's root files (E3.6 review 18).
const IZIN: Izin[] = [
  { yer: 'src/features/approvals/components/approvals-screen.tsx › bottom-[calc(var(--phone-tabs-space)+var(--keyboard-inset)+0.75rem)]', neden: 'toplu karar çubuğu telefonda sekmelerin üstünde' },
  { yer: 'src/features/approvals/components/approvals-screen.tsx › h-[calc(var(--control-h)-2px)]', neden: 'çubuktaki puan alanı denetim yüksekliğine oturur' },
  { yer: 'src/features/approvals/components/approvals-screen.tsx › not-any-pointer-coarse:text-sm', neden: 'puan alanı: yazı rolü yerine Tailwind ölçeği' },
  { yer: 'src/features/approvals/components/approvals-screen.tsx › text-base', neden: 'puan alanı telefonda 16 px (yakınlaşma olmasın)' },
  { yer: 'src/features/calendar/components/exam-edit.tsx › font-medium', neden: 'gözetmen adı: yazı rolü yerine ağırlık' },
  { yer: 'src/features/management/periods/periods-screen.tsx › font-normal', neden: 'Label ağırlığını geri alır' },
  { yer: 'src/features/tasks/components/task-compose.tsx › any-pointer-coarse:text-base', neden: 'görev penceresi alanı telefonda 16 px (yakınlaşma olmasın)' },
  { yer: 'src/features/tasks/components/task-compose.tsx › any-pointer-coarse:text-base', neden: 'görev penceresi notu telefonda 16 px (yakınlaşma olmasın)' },
  { yer: 'src/features/tasks/components/task-compose.tsx › pb-[calc(1rem+var(--sheet-safe))]', neden: 'görev penceresi kendi kabını çiziyor (katalog: görev penceresi, ADR yok)' },
  { yer: 'src/features/tasks/components/task-compose.tsx › pr-[calc(var(--edge-right)-0.75rem)]', neden: 'görev penceresi kendi kabını çiziyor' },
  { yer: 'src/features/reports/reports-screen.tsx › lg:size-[18px]', neden: 'açılır satır oku; ikon boyu parçada yok' },
  { yer: 'src/features/tasks/components/task-compose.tsx › lg:size-[18px]', neden: 'görev penceresi kalemi; ikon boyu parçada yok' },
  { yer: 'src/features/tasks/components/task-compose.tsx › max-h-[calc(100dvh-3rem-var(--keyboard-inset))]', neden: 'görev penceresi kendi kabını çiziyor (katalog: görev penceresi, ADR yok)' },
  { yer: 'src/features/tasks/components/task-compose.tsx › lg:max-h-[calc(88dvh-3rem)]', neden: 'görev penceresi kendi kabını çiziyor' },
  { yer: 'src/features/tasks/components/task-compose.tsx › lg:w-[40rem]', neden: 'görev penceresi kendi kabını çiziyor' },
  { yer: 'src/features/tasks/components/task-compose.tsx › lg:max-w-[calc(100vw-3rem)]', neden: 'görev penceresi kendi kabını çiziyor' },
  // In 46d0d56 too; seen once the scan reached src/app's root files (E3.6 review 18).
  { yer: 'src/app/portal-client.tsx › font-semibold', neden: 'giriş ekranında bölüm kısaltması: yazı rolü yerine ağırlık (ADR-0007 kapağı)' },
]
const TAVAN = 17

// 46d0d56 baseline fixed by E3.5: the Sıra's person opened in the Peek (person-record-page), bilet 13 → queue layout.
const GIDERILDI: Izin[] = [
  { yer: '/points › src/features/points/components/points-screen.tsx: QueueLayout yok (kuyruk-bolmesi)', neden: 'E3.5 bilet 13' },
]

// Findings of E3.5 that are not allowed and not fixed: a decision for Fatih (fix the code or the rule), never IZIN.
// Empty since the review fixes (E3.6): the Sıra pane's close button is RecordContainer's own (RecordClose).
const KARAR_BEKLEYEN: Izin[] = []

const ROOT = process.cwd()
const read = (path: string): string | null => (existsSync(join(ROOT, path)) ? readFileSync(join(ROOT, path), 'utf8') : null)

function files(dir: string): string[] {
  if (!existsSync(dir)) return []
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return files(path)
    return /\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name) ? [path] : []
  })
}

// Screen files: the features' screens, the portal routes and the app's root files (the login screen, error and not-found
// pages; E3.6 review 18). Design-system parts own their values.
const rootFiles = (dir: string) => readdirSync(dir).filter((name) => /\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name)).map((name) => join(dir, name))
const screenFiles = () => [...files(join(ROOT, 'src/features')), ...files(join(ROOT, 'src/app/(portal)')), ...rootFiles(join(ROOT, 'src/app'))].map((path) => relative(ROOT, path)).sort()

// A record-opening screen renders its pattern's part; the opening table (ADR-0029 m2) gives each screen type the
// manifesto's opening. Before the table existed (46d0d56) only the part is checked.
function kalipSapmalari(read: (path: string) => string | null): string[] {
  const out: string[] = []
  for (const ekran of EKRANLAR) {
    const kalip = KALIPLAR[ekran.kalip]
    if (ekran.dosya && kalip.imza) {
      const source = read(ekran.dosya)
      if (source === null || !kalip.imza.test(source)) out.push(`${ekran.adres} › ${ekran.dosya}: ${kalip.parca} yok (${ekran.kalip})`)
    }
  }
  const table = read(KIPLER.acilis.dosya)
  if (table !== null) {
    const body = table.slice(table.indexOf('const table'), table.indexOf('}', table.indexOf('const table')))
    for (const [, tip, acilis] of body.matchAll(/'?([a-z-]+)'?:\s*'([a-z-]+)'/g)) {
      // Only a screen that opens records says how its type opens them (Hesap names its head instead).
      const acilisKaliplari = Object.values(KIPLER.acilis.kipler)
      const beklenen = EKRANLAR.find((ekran) => screenTypeOf(ekran.adres) === tip && acilisKaliplari.includes(ekran.kalip))?.kalip
      const kip = KIPLER.acilis.kipler[acilis]
      if (!kip) continue // an opening the manifesto does not name: kipSapmalari reports it
      if (beklenen && kip !== beklenen) out.push(`${KIPLER.acilis.dosya} › ${tip}: '${acilis}' (${kip}; manifesto: ${beklenen})`)
    }
  }
  return out
}

// Every value of a shared part's layout mode is a pattern in the manifesto; a new mode is a design decision (ADR).
function kipSapmalari(read: (path: string) => string | null): string[] {
  return Object.values(KIPLER).flatMap(({ dosya, tur, kipler }) => {
    const source = read(dosya)
    const union = source?.match(tur)?.[1]
    if (!union) return []
    return [...union.matchAll(/'([a-z-]+)'/g)].map((m) => m[1]).filter((kip) => !(kip in kipler)).map((kip) => `${dosya} › kip '${kip}' manifestoda yok`)
  })
}

const RAW_TOKEN = [
  /\[[^\]]*\d(px|rem)\b/, // a hand-written length
  /(^|:)(text|font|leading|tracking)-\[/, // a hand-written type size, weight or line
  /(^|:)(bg|border|fill|stroke|ring|outline|decoration|shadow)-\[(#|rgb|hsl|oklch|color)/, // a hand-written colour
  /(^|:)text-(xs|sm|base|lg|[2-9]?xl)$/, // Tailwind's type scale instead of a text role
  /(^|:)font-(thin|extralight|light|normal|medium|semibold|bold|extrabold|black)$/, // a weight instead of a text role
  /(^|:)(text|bg|border|fill|stroke|ring|outline|divide|decoration)-(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|black|white)(-\d+)?(\/\d+)?$/,
  /(^|\[)#[0-9a-fA-F]{3,8}\]?$/, // a hex colour
  /(^|:)(animate|duration|delay)-\[[^\]]*\d(m?s)(?=[_\]])/, // a hand-written duration instead of a --dur-* token
]
const RAW_STYLE = /\b(fontSize|fontWeight|color|backgroundColor)\s*:/

function hamDegerler(path: string, source: string): string[] {
  return source.split('\n').flatMap((line) => {
    const tokens = line.split(/[\s"'`]+/).filter((token) => RAW_TOKEN.some((pattern) => pattern.test(token)))
    const style = /style=\{/.test(line) ? [...line.matchAll(new RegExp(RAW_STYLE, 'g'))].map((m) => `style ${m[1]}`) : []
    return [...tokens, ...style].map((found) => `${path} › ${found}`)
  })
}

// DESIGN.md's pattern catalogue (E3.6 bilet 11, ADR-0033 madde 5) names the manifesto's patterns: each row of its
// tables carries the pattern id in backticks and, in the next cell, the pattern's name in bold. Same ids, same names, each once.
function katalogSapmalari(design: string | null): string[] {
  const start = design?.indexOf('\n## Kalıp kataloğu') ?? -1
  if (!design || start === -1) return ['DESIGN.md › "## Kalıp kataloğu" bölümü yok']
  const end = design.indexOf('\n## ', start + 1)
  const section = design.slice(start, end === -1 ? undefined : end)
  const rows = [...section.matchAll(/^\|(?:[^|\n]*\|)*?\s*`([a-z-]+)`\s*\|\s*\*\*([^*]+)\*\*\s*\|/gm)].map(([, id, ad]) => ({ id, ad }))
  const out: string[] = []
  for (const [id, kalip] of Object.entries(KALIPLAR)) {
    const found = rows.filter((row) => row.id === id)
    if (found.length === 0) out.push(`katalog › ${id} yok`)
    if (found.length > 1) out.push(`katalog › ${id} ${found.length} kez`)
    for (const row of found) if (row.ad !== kalip.ad) out.push(`katalog › ${id}: "${row.ad}" (manifesto: "${kalip.ad}")`)
  }
  for (const row of rows) if (!(row.id in KALIPLAR)) out.push(`katalog › ${row.id} manifestoda yok`)
  return out
}

function without(found: string[], known: string[]): string[] {
  const left = [...known]
  return found.filter((item) => {
    const i = left.indexOf(item)
    if (i === -1) return true
    left.splice(i, 1)
    return false
  })
}

describe('kalıp uygunluğu (E3.6 K3)', () => {
  const found = [
    ...kalipSapmalari(read),
    ...kipSapmalari(read),
    ...screenFiles().flatMap((path) => hamDegerler(path, read(path) ?? '')),
  ].sort()
  const known = [...IZIN, ...KARAR_BEKLEYEN].map((entry) => entry.yer)

  it('every record-opening screen uses its pattern\'s part, every layout mode is in the manifesto, no raw value', () => {
    // Use the manifesto's part. A new mode or pattern is an ADR and a manifesto line; a raw value is a design token.
    expect(without(found, known)).toEqual([])
  })

  it.each(EKRANLAR.filter((ekran) => ekran.acilis))('$adres: ilk seçimden önce kuyruk bölmesi', ({ dosya }) => {
    // Statik kapı: QueueLayout dalı seçimden değil, masaüstü eşiğinden açılmalı.
    // İlk seçimin ve yerleşimin kendisini tarayıcı envanteri ölçer.
    expect(read(dosya!)).toMatch(/\bsplit\s*\?\s*\(\s*<QueueLayout\b/)
  })

  it('every allowed line still exists (a fixed deviation leaves IZIN)', () => {
    expect(without(known, found)).toEqual([])
  })

  it('IZIN only shrinks and comes from 46d0d56; a fixed deviation does not come back', () => {
    expect(IZIN.length).toBeLessThanOrEqual(TAVAN)
    expect(found.filter((item) => GIDERILDI.some((entry) => entry.yer === item))).toEqual([])
  })

  it('the manifesto is whole: each pattern\'s part exists, each exception names its end and reason', () => {
    for (const [id, kalip] of Object.entries(KALIPLAR)) {
      for (const dosya of kalip.dosyalar) expect(read(dosya), `${id}: ${dosya}`).not.toBeNull()
    }
    // The end is a real screen work (E4–E7, ADR-0033 madde 4), never a dash or a promise.
    for (const ekran of EKRANLAR.filter((e) => KALIPLAR[e.kalip].istisna)) {
      expect(ekran.bitis, ekran.adres).toMatch(/^E[4-7]$/)
      expect(ekran.gerekce, ekran.adres).toBeTruthy()
    }
    // A pattern has at most two named exceptions (spec K2).
    const istisnalar = new Set(Object.values(KALIPLAR).filter((k) => k.istisna).map((k) => k.istisna))
    for (const aile of istisnalar) expect(Object.values(KALIPLAR).filter((k) => k.istisna === aile).length).toBeLessThanOrEqual(2)
    for (const { kipler } of Object.values(KIPLER)) for (const kalip of Object.values(kipler)) expect(KALIPLAR[kalip as KalipKimligi]).toBeDefined()
  })

  it('DESIGN.md\'s pattern catalogue carries the manifesto\'s ids and names, each once (ADR-0033 madde 5)', () => {
    // A pattern added, renamed or removed changes the catalogue row and the manifesto line in the same commit.
    expect(katalogSapmalari(read('DESIGN.md'))).toEqual([])
  })

  it('sees a catalogue off the manifesto', () => {
    const satir = (id: string, ad: string) => `| niyet | tip | \`${id}\` | **${ad}** | \`Row\` |`
    const tam = Object.entries(KALIPLAR).map(([id, kalip]) => satir(id, kalip.ad))
    const katalog = (rows: string[]) => `# D\n\n## Kalıp kataloğu\n\n${rows.join('\n')}\n\n## Sonra\n\n${satir('yan-kap', 'Yan kap')}\n`
    expect(katalogSapmalari(katalog(tam))).toEqual([])
    expect(katalogSapmalari('# D\n')).toEqual(['DESIGN.md › "## Kalıp kataloğu" bölümü yok'])
    expect(katalogSapmalari(katalog([...tam.slice(1), satir('yan-kap', 'Yan kap'), tam[1], satir('peek', 'Önizleme')]))).toEqual([
      'katalog › kuyruk-bolmesi yok', 'katalog › peek 3 kez', 'katalog › peek: "Önizleme" (manifesto: "Peek")', 'katalog › yan-kap manifestoda yok',
    ])
  })

  it('sees a screen without its part, an unnamed mode, a table off the manifesto and raw values', () => {
    const fake = (sources: Record<string, string>) => (path: string) => sources[path] ?? null
    const queue = EKRANLAR.find((e) => e.kalip === 'kuyruk-bolmesi' && e.dosya)!
    expect(kalipSapmalari(fake({ [queue.dosya!]: '<RecordNavigation list={list} />' }))).toContain(`${queue.adres} › ${queue.dosya}: QueueLayout yok (kuyruk-bolmesi)`)
    // Hesap opens no record: its file is checked for its own head (mutabakat ikinci koşu #89).
    expect(kalipSapmalari(fake({ 'src/features/account/account-screen.tsx': '<div><BackLink /></div>' }))).toContain('/account › src/features/account/account-screen.tsx: PageHeader yok (sayfa-basi)')
    expect(kalipSapmalari(fake({ [KIPLER.acilis.dosya]: "const table: Record<ScreenType, Opening> = {\n  liste: 'sayfa',\n}" })))
      .toContain(`${KIPLER.acilis.dosya} › liste: 'sayfa' (tam-sayfa-kayit; manifesto: peek)`)
    expect(kipSapmalari(fake({ [KIPLER.kap.dosya]: "  mode: 'panel' | 'side' | 'page' | 'sheet'" }))).toEqual([`${KIPLER.kap.dosya} › kip 'side' manifestoda yok`])
    expect(hamDegerler('a.tsx', '<p className="text-[13px] font-semibold text-gray-500 lg:w-[420px] text-meta">')).toEqual([
      'a.tsx › text-[13px]', 'a.tsx › font-semibold', 'a.tsx › text-gray-500', 'a.tsx › lg:w-[420px]',
    ])
    expect(hamDegerler('a.tsx', '<div style={{ color: \'#333\', width }} className="bg-[#fff] size-4 text-ink">')).toEqual(['a.tsx › #333', 'a.tsx › bg-[#fff]', 'a.tsx › style color'])
    expect(hamDegerler('a.tsx', '<Row title={t} className="w-(--peek-w) text-list-title min-h-[50dvh]" />')).toEqual([])
    expect(hamDegerler('a.tsx', '<i className="animate-spin motion-reduce:animate-[spin_6s_linear_infinite] duration-[300ms] motion-reduce:animate-spin-reduced" />')).toEqual([
      'a.tsx › motion-reduce:animate-[spin_6s_linear_infinite]', 'a.tsx › duration-[300ms]',
    ])
  })
})
