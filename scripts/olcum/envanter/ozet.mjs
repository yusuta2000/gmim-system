// sonuc-<rol>-<w>.json → sonuc.json + tablolar.md + yan-yana.html; sayıyı temel-cizgi.json ile karşılaştırır.
// Çıkış kodu 1: bir kalıbın uygulama sayısı arttı ya da temel çizgideki bir durum ölçülemedi (kırmızı).
// --temel: bu koşunun sayılarını temel-cizgi.json'a yazar (yalnız sayı düştüğünde ya da kabul edilmiş değişiklikte).
// Runbook: docs/runbooks/arayuz-envanteri.md
import fs from 'node:fs'
import path from 'node:path'
import { execSync } from 'node:child_process'
import { acilisSapmalari, KALIPLAR, temelleKarsilastir, say } from './sayim.mjs'

const HERE = path.dirname(new URL(import.meta.url).pathname)
const OUT = process.env.OLCUM_CIKTI ?? path.resolve(HERE, '../../../local-artifacts/olcum/envanter', new Date().toISOString().slice(0, 10))
const TEMEL = path.join(HERE, 'temel-cizgi.json')
const sadeceAcilis = process.argv.includes('--acilis')
const files = fs.readdirSync(OUT).filter((f) => (sadeceAcilis ? /^sonuc-(admin|user)-\d+.*\.json$/ : /^sonuc-(admin|user)-\d+\.json$/).test(f))
if (!files.length) { console.error(`sonuç yok: ${OUT}`); process.exit(2) }
const runs = files.map((f) => JSON.parse(fs.readFileSync(path.join(OUT, f), 'utf8')))
const olcumler = runs.flatMap((r) => r.olcumler.map((m) => ({ ...m, rol: r.rol, w: r.genislik })))
const simdi = say(olcumler)
fs.writeFileSync(path.join(OUT, 'sonuc.json'), JSON.stringify({ kosular: runs.map(({ olcumler: o, ...r }) => ({ ...r, olcum: o.length })), sayim: simdi, olcumler }, null, 1))

const CIHAZ = { masaustu: 'Masaüstü (1440, 1280)', telefon: 'Telefon (390)' }
const md = [`# Arayüz envanteri — ${path.basename(OUT)}`, '', `Ölçüm: ${olcumler.length} · engellenen yazma isteği: ${runs.map((r) => `${r.rol} ${r.genislik}: ${r.engellenen}`).join(', ')}`, '']
const html = [`<!doctype html><meta charset="utf-8"><title>Arayüz envanteri ${path.basename(OUT)}</title><style>body{font:13px system-ui;margin:24px;background:#f6f6f6}h2{margin-top:40px}.g{display:flex;flex-wrap:wrap;gap:16px;align-items:flex-start}figure{margin:0;background:#fff;border:1px solid #ddd;padding:8px;max-width:720px}figure img{max-width:700px;max-height:420px;display:block}figcaption{margin-top:6px;color:#444}</style><h1>Arayüz envanteri — ${path.basename(OUT)}</h1><p>Kalıp ve cihaz başına her farklı uygulamanın bir örnek görüntüsü.</p>`]
for (const [k, ad] of Object.entries(KALIPLAR)) for (const [d, c] of Object.entries(simdi.kaliplar[k])) {
  if (!c.sayi) continue
  md.push(`## ${ad} · ${CIHAZ[d]}: ${c.sayi}`, '')
  html.push(`<h2>${ad} · ${CIHAZ[d]}: ${c.sayi}</h2><div class="g">`)
  for (const a of c.anahtarlar) {
    const { ornek, goruntu } = c.ornekler[a]
    md.push(`- \`${a}\` — ${ornek.length} örnek: ${ornek.join(', ')}${goruntu ? ` · \`ekran/${goruntu}\`` : ''}`)
    if (goruntu) html.push(`<figure><img src="ekran/${goruntu}" loading="lazy"><figcaption>${a}<br>${ornek.length} örnek, ilki ${ornek[0]}</figcaption></figure>`)
  }
  md.push('')
  html.push('</div>')
}
const hatalar = runs.flatMap((r) => r.hatalar.map((h) => `${r.rol} ${r.genislik}: ${h}`))
const acilis = acilisSapmalari(olcumler)
const kuyruklar = { sira: 'Görevlendirme sırası', onaylar: 'Onaylar', personel: 'Personel' }
const acilisHtml = ['<!doctype html><html lang="tr"><meta charset="utf-8"><title>Kuyruk açılışları</title><style>body{font:16px system-ui;margin:24px}table{width:100%;table-layout:fixed;border-collapse:collapse}table col.durum{width:8rem}td,th{text-align:left;vertical-align:top;padding:6px}img{display:block;width:100%}</style><h1>Kuyruk açılışları</h1>']
for (const { rol, genislik, tema = 'acik', olcumler: ekranlar } of runs) {
  const olculen = Object.keys(kuyruklar).filter((ekran) => ekranlar.some((m) => m.ekran === ekran))
  if (!olculen.length) continue
  const baslik = `${rol === 'admin' ? 'Temsilci' : 'Ar.Gör'} · ${genislik} px · ${tema === 'koyu' ? 'Koyu' : 'Açık'}`
  acilisHtml.push(`<h2>${baslik}</h2><table><colgroup><col class="durum"><col span="${olculen.length}"></colgroup><thead><tr><th scope="col">Durum</th>${olculen.map((e) => `<th scope="col">${kuyruklar[e]}</th>`).join('')}</tr></thead><tbody>`)
  for (const [durum, ad] of [['liste', 'Açılış'], ['kayit', 'Kayıt açık']]) {
    acilisHtml.push(`<tr><th scope="row">${ad}</th>${olculen.map((ekran) => {
      const m = ekranlar.find((m) => m.ekran === ekran && m.durum === durum)
      const resim = m?.goruntu?.yerlesim
      if (!resim) return '<td>Ölçülemedi</td>'
      const alt = `${kuyruklar[ekran]} · ${ad}`
      const boyut = m.yerlesim.liste ? ` · liste ${m.yerlesim.liste} px · kayıt ${m.yerlesim.kayit} px` : ''
      return `<td><a href="ekran/${resim}"><img src="ekran/${resim}" alt="${alt}"></a>${m.yerlesim.tur}${boyut}</td>`
    }).join('')}</tr>`)
  }
  acilisHtml.push('</tbody></table>')
}
fs.writeFileSync(path.join(OUT, 'acilis-yan-yana.html'), acilisHtml.join('\n') + '</html>\n')
md.push('## Kuyruk açılışları', '', ...(acilis.length ? acilis.map((s) => `- ${s}`) : ['Ölçülen açılışlarda sapma yok.']), '')
if (sadeceAcilis) {
  if (!olcumler.some((m) => m.durum === 'liste' && m.w >= 1280 && Object.hasOwn(kuyruklar, m.ekran))) hatalar.push('Masaüstü açılışı ölçülmedi')
  for (const s of [...acilis, ...hatalar]) console.error(s)
  const kirmizi = acilis.length > 0 || hatalar.length > 0
  console.log(kirmizi ? 'KIRMIZI · kuyruk açılışı' : 'YEŞİL · kuyruk açılışı')
  process.exit(kirmizi ? 1 : 0)
}
if (hatalar.length) md.push('## Hatalar', '', ...hatalar.map((h) => `- ${h}`), '')
fs.writeFileSync(path.join(OUT, 'tablolar.md'), md.join('\n'))
fs.writeFileSync(path.join(OUT, 'yan-yana.html'), html.join('\n') + '</html>')

if (process.argv.includes('--temel')) {
  if (acilis.length) {
    for (const s of acilis) console.error(s)
    console.error('KIRMIZI · kuyruk açılışı')
    process.exit(1)
  }
  const sade = Object.fromEntries(Object.entries(simdi.kaliplar).map(([k, c]) => [k, Object.fromEntries(Object.entries(c).map(([d, { sayi, anahtarlar }]) => [d, { sayi, anahtarlar }]))]))
  const commit = execSync('git rev-parse --short HEAD', { cwd: HERE }).toString().trim()
  fs.writeFileSync(TEMEL, JSON.stringify({ _aciklama: 'Arayüz envanteri temel çizgisi: kalıp ve cihaz başına farklı uygulama sayısı. Yalnız ozet.mjs --temel yazar; runbook docs/runbooks/arayuz-envanteri.md.', tarih: new Date().toISOString().slice(0, 10), commit, kaliplar: sade, kapsam: simdi.kapsam }, null, 1) + '\n')
  console.log(`temel çizgi yazıldı: ${path.relative(process.cwd(), TEMEL)} (${commit})`)
}

const temel = JSON.parse(fs.readFileSync(TEMEL, 'utf8'))
const k = temelleKarsilastir(temel, simdi)
const KIR = '\x1b[31m', YES = '\x1b[32m', SON = '\x1b[0m'
console.log(`\nTemel çizgi ${temel.tarih} (${temel.commit}) → bu koşu\n`)
for (const s of k.satirlar) {
  if (!s.temel && !s.simdi) continue
  const renk = s.durum === 'artış' ? KIR : s.durum === 'azalış' ? YES : ''
  console.log(`${renk}${KALIPLAR[s.kalip].padEnd(36)} ${CIHAZ[s.cihaz].padEnd(22)} ${String(s.temel).padStart(2)} → ${String(s.simdi).padEnd(2)} ${s.durum}${SON}`)
  for (const a of s.yeni) console.log(`    + ${a}`)
  for (const a of s.giden) console.log(`    - ${a}`)
}
if (k.eksik.length) console.log(`${KIR}\nTemel çizgide ölçülüp bu koşuda ölçülemeyen ${k.eksik.length} durum:${SON}\n  ${k.eksik.join('\n  ')}`)
if (hatalar.length) console.log(`\nHatalar (${hatalar.length}):\n  ${hatalar.join('\n  ')}`)
for (const s of acilis) console.error(s)
const kirmizi = k.kirmizi || acilis.length > 0
console.log(kirmizi ? `\n${KIR}KIRMIZI: uygulama sayısı arttı, açılış kuralı bozuldu ya da ölçüm eksik.${SON}` : `\n${YES}YEŞİL: hiçbir kalıpta artış yok.${SON}${k.satirlar.some((s) => s.durum === 'azalış') ? ' Sayı düştü: kabul edilen değişiklikse temel çizgiyi güncelle (ozet.mjs --temel).' : ''}`)
console.log(`Ayrıntı: ${path.join(OUT, 'tablolar.md')} · görüntüler: ${path.join(OUT, 'yan-yana.html')}`)
process.exit(kirmizi ? 1 : 0)
