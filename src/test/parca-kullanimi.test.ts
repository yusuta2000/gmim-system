import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { describe, expect, it } from 'vitest'

// Parça kullanımı (ADR-0047): ekran kodu kataloğun form, pencere ve seçici parçasını ve ortak işlevleri kullanır,
// kendi kopyasını yazmaz. Kalıp uygunluğu testi (kalip-uygunlugu.test.ts) kalıbın kabını ve ham değeri denetler;
// bu test parçanın yerine yazılmış kopyayı yakalar. Her kural DESIGN.md "Kalıp kataloğu"nun satırını ya da ortak
// işlevin evini adıyla söyler; brif şablonu (docs/agents/brif.md "Parçalar ve ortak işlevler") aynı listeyi verir.
//
// IZIN, bu test yazıldığında (ee91816) ana kodda olan sapmalardır; yalnız küçülür. Yeni sapma testi düşürür.

type Kural = {
  kimlik: string
  // Ne yazılmalıydı: katalog parçası ya da ortak işlev, ve kuralın kaynağı.
  yerine: string
  // Kuralın bakmadığı dosyalar: parçanın ya da işlevin kendi evi.
  ev: RegExp
  // Satır başına arama; `dosya` verilirse kaynak bütün olarak sınanır.
  satir?: RegExp
  dosya?: (kaynak: string) => boolean
}

const KURALLAR: Kural[] = [
  {
    kimlik: 'pencere-kabi',
    yerine: '`DecisionDialog` (katalog `pencere`; ADR-0009 madde 4, ADR-0016 madde 1)',
    ev: /^src\/components\/(design-system|ui)\//,
    satir: /from '(@radix-ui\/react-(alert-)?dialog|@ui-sdk\/react\/(dialog|alert-dialog|drawer)|@\/components\/ui\/(dialog|sheet|alert-dialog|drawer))'|<dialog\b/,
  },
  {
    kimlik: 'form-etiketi',
    yerine: '`Field` (katalog: kayıt gövdesinin parçaları, "Field (form alanı)")',
    // The parts showcase (src/app/parcalar) draws the parts themselves.
    ev: /^src\/(components\/(design-system|ui)|app\/parcalar)\//,
    satir: /<label\b[^>]*\btext-label\b|from '@\/components\/ui\/label'/,
  },
  {
    // Kendi aramalı seçicisini kuran dosya: adı Select/Combobox/Autocomplete ile biten bileşen tanımlar ve
    // PropertySelect çizmez.
    kimlik: 'secici',
    yerine: '`PropertySelect` (katalog `gorev-penceresi`: "seçiciler PropertySelect"; ADR-0038)',
    ev: /^src\/components\/design-system\//,
    dosya: (kaynak) =>
      /\b(function|const)\s+[A-Z]\w*(Select|Combobox|Autocomplete)\b/.test(kaynak) && !/<PropertySelect\b/.test(kaynak),
  },
  {
    kimlik: 'sayi-alani',
    yerine: 'metin alanı + `inputMode="numeric"` (ADR-0047 madde 3; tarayıcının +/- oku Safari ve Chrome\'da farklı)',
    ev: /^src\/components\/ui\//,
    satir: /type=["'{]+number\b/,
  },
  {
    kimlik: 'normalizeTr-kopyasi',
    yerine: '`normalizeTr` (`src/features/calendar/barem.ts`)',
    ev: /^src\/features\/calendar\/barem\.ts$/,
    satir: /replace\(\/ı\/g/,
  },
  {
    kimlik: 'isExamRelated-kopyasi',
    yerine: '`isExamRelated` (`src/features/calendar/barem.ts`)',
    ev: /^src\/features\/calendar\/barem\.ts$/,
    satir: /includes\(\s*["'`](sınav|sinav|gözetmen|gozetmen)["'`]|\/[^/\n]*(gözetmen|gozetmen|sınav|sinav)[^/\n]*\/[a-z]*\.test\(/,
  },
  {
    kimlik: 'tarih-bicimi',
    yerine: '`src/lib/format.ts` biçimleyicileri (`formatDay` …; brif: "Biçimler src/lib/format.ts\'ten")',
    ev: /^src\/lib\/format\.ts$/,
    // Turkish display formatting, or the Istanbul day key (`istanbulDay`) rebuilt with en-CA.
    satir: /toLocale(Date|Time)?String\(\s*'tr|Intl\.DateTimeFormat\(\s*'en-CA'/,
  },
]

type Izin = { yer: string; neden: string }

// Measured at ee91816 with this file. Each line ends with the screen work that removes it.
const IZIN: Izin[] = [
  { yer: 'pencere-kabi › src/components/app-shell/notification-panel.tsx', neden: 'bildirim paneli telefonda kendi alttan sayfasını çiziyor; adlı istisna "Alttan sayfa üç parça", E6' },
  { yer: 'pencere-kabi › src/features/tasks/components/task-compose.tsx', neden: 'adlı istisna "Görev penceresi kendi kabını çiziyor", E6 (ADR-0049 taslağı)' },
  { yer: 'form-etiketi › src/features/account/password-form.tsx', neden: 'ui/label; Field öncesi, E6' },
  { yer: 'form-etiketi › src/features/calendar/components/calendar-screen.tsx', neden: '"Kimin takvimi" düz seçicisi; düz seçici katalogda yok, E5 artığı' },
  { yer: 'form-etiketi › src/features/calendar/components/exam-form.tsx', neden: 'ders seçicisi PropertySelect\'i Field dışında etiketliyor, E6' },
  { yer: 'form-etiketi › src/features/calendar/components/supervisor-actions.tsx', neden: 'CandidatePicker PropertySelect\'i Field dışında etiketliyor, E6' },
  { yer: 'form-etiketi › src/features/management/periods/periods-screen.tsx', neden: 'ui/label; Field öncesi, E6' },
  { yer: 'sayi-alani › src/features/approvals/components/approvals-screen.tsx', neden: 'Onaylar puan kutusu, E6' },
  { yer: 'sayi-alani › src/features/calendar/components/exam-form.tsx', neden: 'gerekli gözetmen sayısı, E6' },
  { yer: 'sayi-alani › src/features/management/categories/categories-screen.tsx', neden: 'barem puanı, E6' },
  { yer: 'sayi-alani › src/features/tasks/components/task-compose.tsx', neden: 'görev penceresi puanı, E6' },
  { yer: 'normalizeTr-kopyasi › src/features/tasks/period-tasks.ts', neden: 'dönem görevleri arama katlaması (NFD); normalizeTr\'ye geçer' },
  { yer: 'isExamRelated-kopyasi › src/components/app-shell/notification-link.ts', neden: 'bildirim bağlamı sınav mı; isExamRelated\'e geçer' },
  { yer: 'tarih-bicimi › src/app/api/export-excel/route.ts', neden: 'Excel tarihi; formatDay\'e geçer' },
  { yer: 'tarih-bicimi › src/app/api/export-excel/route.ts', neden: 'Excel tarihi; formatDay\'e geçer' },
  { yer: 'tarih-bicimi › src/components/app-shell/notification-list.ts', neden: 'istanbulDay kopyası' },
  { yer: 'tarih-bicimi › src/features/calendar/exam-date.ts', neden: 'gün ve ay adı; formatDay\'e geçer' },
  { yer: 'tarih-bicimi › src/features/reports/fix-plan.ts', neden: 'uzun tarih; formatDay\'e geçer' },
  { yer: 'tarih-bicimi › src/features/tasks/components/task-form.tsx', neden: 'today(): istanbulDay kopyası' },
]
const TAVAN = 19

function parcaSapmalari(yol: string, kaynak: string): string[] {
  return KURALLAR.flatMap((kural) => {
    if (kural.ev.test(yol)) return []
    if (kural.dosya) return kural.dosya(kaynak) ? [`${kural.kimlik} › ${yol}`] : []
    return kaynak.split('\n').flatMap((line, i) => (kural.satir!.test(line) ? [`${kural.kimlik} › ${yol}:${i + 1}`] : []))
  })
}

const ROOT = process.cwd()
function files(dir: string): string[] {
  if (!existsSync(dir)) return []
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return files(path)
    return /\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name) ? [path] : []
  })
}

// Line numbers move with every edit; IZIN keys a deviation by rule and file and counts it.
const anahtar = (sapma: string) => sapma.replace(/:\d+$/, '')

function without(found: string[], known: string[]): string[] {
  const left = [...known]
  return found.filter((item) => {
    const i = left.indexOf(item)
    if (i === -1) return true
    left.splice(i, 1)
    return false
  })
}

describe('parça kullanımı (ADR-0047)', () => {
  const found = files(join(ROOT, 'src'))
    .map((path) => relative(ROOT, path))
    .sort()
    .flatMap((yol) => parcaSapmalari(yol, readFileSync(join(ROOT, yol), 'utf8')))
  const keys = found.map(anahtar)
  const known = IZIN.map((entry) => entry.yer)

  it('ekran kodu katalog parçasının ve ortak işlevin kopyasını yazmaz', () => {
    // Bir sapma çıktıysa: satırdaki kuralın `yerine`sini kullan. Parça yetmiyorsa dur, karar notu yaz (ADR-0033 madde 3).
    const yeni = without(keys, known)
    const ileti = yeni.map((key) => `${key} → ${KURALLAR.find((k) => key.startsWith(`${k.kimlik} ›`))!.yerine}`)
    expect(ileti).toEqual([])
  })

  it('her izinli satır hâlâ var (düzelen sapma IZIN\'den çıkar)', () => {
    expect(without(known, keys)).toEqual([])
  })

  it('IZIN yalnız küçülür', () => {
    expect(IZIN.length).toBeLessThanOrEqual(TAVAN)
  })

  // The görev penceresi prototype's third round (535a604) wrote these; the rules were written to catch them.
  it('prototip 3. turun kaçışlarını görür', () => {
    const tur3 = [
      "import * as DialogPrimitive from '@radix-ui/react-dialog'",
      'const isSupervision = (name: string) => /gözetmen/i.test(name)',
      'function Labeled({ id, text, children }: { id: string; text: string; children: ReactNode }) {',
      '      <label htmlFor={id} className="text-label">{text}</label>',
      'function SearchableSelect({',
      '            type="number"',
      'const sinavMi = (s: string) => s.includes("gözetmen")',
    ].join('\n')
    expect(parcaSapmalari('src/features/tasks/components/prototype-task-window.tsx', tur3)).toEqual([
      'pencere-kabi › src/features/tasks/components/prototype-task-window.tsx:1',
      'form-etiketi › src/features/tasks/components/prototype-task-window.tsx:4',
      'secici › src/features/tasks/components/prototype-task-window.tsx',
      'sayi-alani › src/features/tasks/components/prototype-task-window.tsx:6',
      'isExamRelated-kopyasi › src/features/tasks/components/prototype-task-window.tsx:2',
      'isExamRelated-kopyasi › src/features/tasks/components/prototype-task-window.tsx:7',
    ])
  })

  // Round 4 (e7c687c) used the catalogue's parts; none of its lines is a deviation.
  it('prototip 4. turun katalog parçalarını sapma saymaz', () => {
    const tur4 = [
      "import { DecisionDialog, Field, fieldControl, fieldTextarea } from '@/components/design-system'",
      "import { isExamRelated, normalizeTr } from '@/features/calendar/barem'",
      '<Field label="Puan">{(control) => <input {...control} inputMode="numeric" className={fieldControl} />}</Field>',
      '<PropertySelect id={id} label="Kişi" value={value} onValueChange={setValue} />',
      'function PersonSelect() { return <PropertySelect id="k" label="Kişi" /> }',
      '<label key={mode.key} className="inline-flex cursor-pointer items-center gap-2 text-meta text-ink">',
    ].join('\n')
    expect(parcaSapmalari('src/features/tasks/components/prototype-task-window.tsx', tur4)).toEqual([])
  })

  it('parçanın kendi evinde kural uygulanmaz', () => {
    expect(parcaSapmalari('src/components/design-system/field.tsx', '<label htmlFor={id} className="text-label">{label}</label>')).toEqual([])
    expect(parcaSapmalari('src/features/calendar/barem.ts', "return n.includes('sinav') || n.includes('gozetmen')")).toEqual([])
  })
})
