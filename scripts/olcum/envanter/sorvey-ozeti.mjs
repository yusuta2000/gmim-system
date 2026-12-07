import { execFileSync } from 'node:child_process'
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { KALIPLAR } from '../../../src/test/kalip-manifestosu.ts'
import { kapsamHucreleri, sorveySonucu } from './sorvey.mjs'
import { YUZEYLER, KURALLAR } from './sorvey-kapsami.mjs'
import { OUT, ROOT } from '../gezinme/lib.mjs'

const git = (...args) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' }).trim()
const alet = process.env.OLCUM_ALET_COMMIT || git('rev-parse', 'HEAD')
const kod = process.env.OLCUM_KOD_COMMIT || alet
const secilen = process.env.SADECE?.split(',')
const dilim = process.env.OLCUM_DILIMI
const kosuKimligi = process.env.OLCUM_KOSU_KIMLIGI
const yuzeyler = YUZEYLER.filter((y) => !secilen || secilen.includes(y.kimlik))
if (!yuzeyler.length || secilen?.some((kimlik) => !yuzeyler.some((y) => y.kimlik === kimlik))) throw new Error('Bilinmeyen sörvey yüzeyi')
if (dilim && !/^(admin|user):(1440|1280|390):(acik|koyu)$/.test(dilim)) throw new Error('Bilinmeyen ölçüm dilimi')
const kapsam = kapsamHucreleri(yuzeyler).filter((h) => !dilim || `${h.rol}:${h.w}:${h.tema}` === dilim)
const kosular = readdirSync(OUT).filter((f) => /^sorvey-(admin|user)-(1440|1280|390).*\.json$/.test(f))
  .map((f) => JSON.parse(readFileSync(path.join(OUT, f), 'utf8')))
  .filter((r) => (!kosuKimligi || r.kosuKimligi === kosuKimligi) &&
    (!dilim || `${r.rol}:${r.genislik}:${r.tema}` === dilim) &&
    (r.sadece ?? []).slice().sort().join(',') === (secilen ?? []).slice().sort().join(','))
const olcumler = kosular.flatMap((r) => r.hucreler ?? []).map((m) => {
  if (m.sonuc !== 'ölçüldü') return m
  const goruntu = m.iz?.goruntu
  const dosya = goruntu && statSync(path.join(OUT, 'ekran', goruntu), { throwIfNoEntry: false })
  if (dosya?.isFile() && dosya.size > 0) return m
  return { ...m, sonuc: 'ölçülemedi', neden: 'Ekran görüntüsü dosyası bulunamadı veya boş.' }
})
const sonuc = sorveySonucu(kapsam, olcumler, KURALLAR, Object.keys(KALIPLAR))
const kismi = !!(secilen || dilim)
const engellenen = kosular.reduce((sayi, r) => sayi + r.engellenen, 0)
const olcumHatalari = olcumler.filter((m) => m.sonuc === 'ölçülemedi')
const nedenler = new Map(olcumHatalari.map((m) => [`${m.yuzey}|${m.durum}|${m.rol}|${m.w}|${m.tema}`, m.neden]))
const satir = ({ yuzey, durum, rol, w, tema }) => `${yuzey}|${durum}|${rol}|${w}|${tema}`
const temiz = (s) => String(s).replaceAll('|', '\\|')
writeFileSync(path.join(OUT, 'sorvey.json'), JSON.stringify({ alet, kod, kismi, kapsam, olcumler, engellenen, ...sonuc }, null, 2))
const md = [
  '# Arayüz sörveyi', '',
  `Alet: \`${alet}\` · Ölçülen kod: \`${kod}\` · Kapsam: ${kismi ? 'kısmi' : 'tam'}`,
  `Ölçüldü: ${sonuc.olculdu} · Uygulanmaz: ${sonuc.uygulanmaz} · Ölçülemedi: ${sonuc.olculemeyen.length} · Engellenen yazma isteği: ${engellenen}`, '',
  '| Bulgu | Yüzey ve durum | Kural ve beklenen | Kanıt | Yeniden koşma | Kapanış | Yer | Sahip | Vade |',
  '|---|---|---|---|---|---|---|---|---|',
]
for (const b of sonuc.bulgular) {
  const durumlar = [...new Set(b.kanitlar.map((m) => m.durum))].join(', ')
  const iz = b.kanitlar.map((m) => `${m.durum}, ${m.rol} ${m.w} ${m.tema}: ${temiz(m.deger)} ([ekran](ekran/${m.goruntu}))`).join('<br>')
  md.push(`| ${b.kimlik} | ${b.yuzey} · ${durumlar} | ${b.kaynak}, \`${b.kalip}\` · ${b.alan} = ${b.beklenen} | ${iz} | \`${b.kanitlar[0].komut}\` | ${b.kapanis} | ${b.yer} | ${b.sahip} | ${b.vade} |`)
}
md.push('', '## Ölçülemeyen hücreler', '', ...sonuc.olculemeyen.map((h) => {
  const id = satir(h)
  return `- \`${id}\` — ${nedenler.get(id) ?? 'Ölçüm ya da kuralın okuduğu değer kayıp.'}`
}), '', '## Uygulanmayan hücreler', '', ...kapsam.filter((h) => h.uygulanmaz).map((h) => `- \`${satir(h)}\` — ${h.uygulanmaz}`))
writeFileSync(path.join(OUT, 'sorvey.md'), md.join('\n') + '\n')
console.log(`${kismi ? 'KISMİ ' : ''}${sonuc.kirmizi ? 'KIRMIZI' : 'YEŞİL'} · ${sonuc.olculdu} ölçüldü · ${sonuc.olculemeyen.length} ölçülemedi · ${sonuc.bulgular.length} bulgu · ${path.join(OUT, 'sorvey.md')}`)
process.exitCode = sonuc.kirmizi ? 1 : 0
