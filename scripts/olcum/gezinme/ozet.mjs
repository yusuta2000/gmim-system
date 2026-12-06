// <çıktı>/sonuc-<rol>.json dosyalarını sonuc.json'da birleştirir ve ozet.md'yi üretir. Koşu: node ozet.mjs
// Elle notlar (isteğe bağlı): <çıktı>/elle-notlar.md özetin sonuna eklenir.
import fs from 'node:fs'
import path from 'node:path'
import { execSync } from 'node:child_process'
import { HERE, OUT, ROOT } from './lib.mjs'

const ROLLER = ['user', 'admin', 'baskan', 'dekan']
const OLCUTLER = ['ekran_kimligi', 'geri_baglantisi', 'geri_donus_adresi', 'secim_korundu', 'kaydirma_korundu', 'odak_donusu', 'tarayici_geri', 'derin_baglanti', 'ekran_degisimi']
const KISA = { ekran_kimligi: '1 kimlik', geri_baglantisi: '2 geri bağ.', geri_donus_adresi: '3 dönüş adr.', secim_korundu: '4 seçim', kaydirma_korundu: '5 kaydırma', odak_donusu: '6 odak', tarayici_geri: '7 tar. geri', derin_baglanti: '8 derin', ekran_degisimi: '9 ekran değ.' }
const { gecisler } = JSON.parse(fs.readFileSync(path.join(HERE, 'gecisler.json'), 'utf8'))
const files = ROLLER.map((r) => path.join(OUT, `sonuc-${r}.json`)).filter((f) => fs.existsSync(f)).map((f) => JSON.parse(fs.readFileSync(f, 'utf8')))
const rows = files.flatMap((f) => f.sonuclar)
const blocked = Object.fromEntries(files.map((f) => [f.rol, f.engellenen_yazma_istegi]))
const git = (args) => { try { return execSync(`git -C "${ROOT}" ${args}`).toString().trim() } catch { return '?' } }
const commit = git('rev-parse --short HEAD')
const branch = git('rev-parse --abbrev-ref HEAD')
fs.writeFileSync(path.join(OUT, 'sonuc.json'), JSON.stringify({ tarih: new Date().toISOString(), dal: branch, commit, engellenen_yazma_istegi: blocked, satirlar: rows }, null, 1))

const fails = (r) => OLCUTLER.filter((k) => r.olcutler?.[k]?.durum === 'kaldi')
const measured = rows.filter((r) => r.durum === 'olculdu')
const ids = [...new Set(rows.map((r) => r.gecis))]
const measuredIds = ids.filter((id) => measured.some((r) => r.gecis === id))
const brokenIds = measuredIds.filter((id) => measured.some((r) => r.gecis === id && fails(r).length))
const brokenNonExempt = brokenIds.filter((id) => !gecisler.find((g) => g.id === id)?.muaf)
const L = []
const p = (s = '') => L.push(s)
p('# Gezinme yürüyüşü — özet')
p()
p(`Üretildi: ${new Date().toISOString().slice(0, 16).replace('T', ' ')} · ${branch} \`${commit}\` · tekrar: \`scripts/olcum/gezinme/kosu.sh\` (ayrıntı \`sonuc.json\`, ekran görüntüleri \`ekran/\`, yalnız kalan satırlar).`)
p(`Engellenen yazma isteği (GET dışı, ağ katmanında durduruldu): ${Object.entries(blocked).map(([k, v]) => `${k} ${v}`).join(', ')}.`)
p()
p('## Sayılar')
p()
p(`- Satır (geçiş × rol × genişlik): ${rows.length}; ölçülen ${measured.length}; ölçülemeyen ${rows.filter((r) => r.durum === 'olculemedi').length}; hata ${rows.filter((r) => r.durum === 'hata').length}.`)
p(`- Geçiş: ${ids.length} tanımlı, **${measuredIds.length} ölçüldü**, en az bir rolde/genişlikte en az bir ölçütte kopuk: **${brokenIds.length}** (muaf olmayanlardan ${brokenNonExempt.length}).`)
p(`- Kopuk satır: ${measured.filter((r) => fails(r).length).length} / ${measured.length}.`)
const perCrit = Object.fromEntries(OLCUTLER.map((k) => [k, measured.filter((r) => r.olcutler?.[k]?.durum === 'kaldi').length]))
p(`- Ölçüte göre kalan satır: ${OLCUTLER.map((k) => `${KISA[k]} ${perCrit[k]}`).join(' · ')}.`)
p()
p('## Geçiş × ölçüt')
p()
p('Hücre: kalan/ölçülen satır (uygulanamaz sayılmaz); `—` hiç uygulanamadı; `ok` hepsi geçti. Satır = rol × genişlik.')
p()
p(`| Geçiş | Ad | Satır | ${OLCUTLER.map((k) => KISA[k]).join(' | ')} |`)
p(`|---|---|---|${OLCUTLER.map(() => '---').join('|')}|`)
for (const id of ids) {
  const g = gecisler.find((x) => x.id === id)
  const rs = rows.filter((r) => r.gecis === id)
  const ms = rs.filter((r) => r.durum === 'olculdu')
  const cells = OLCUTLER.map((k) => {
    const a = ms.filter((r) => r.olcutler?.[k] && r.olcutler[k].durum !== 'uygulanamaz')
    if (!a.length) return '—'
    const f = a.filter((r) => r.olcutler[k].durum === 'kaldi').length
    return f ? `**${f}/${a.length}**` : 'ok'
  })
  const status = ms.length ? `${ms.length}/${rs.length}` : `0/${rs.length} (${rs[0]?.durum === 'olculemedi' ? 'ölçülemedi' : 'hata'})`
  p(`| ${id}${g?.muaf ? ' (muaf)' : ''} | ${g?.ad ?? ''} | ${status} | ${cells.join(' | ')} |`)
}
p()
p('## Rol ve genişlik farkları')
p()
let diffs = 0
for (const id of measuredIds) for (const k of OLCUTLER) {
  const ms = measured.filter((r) => r.gecis === id && r.olcutler?.[k])
  const vals = new Set(ms.map((r) => r.olcutler[k].durum))
  if (vals.size > 1) { diffs++; p(`- ${id} ${KISA[k]}: ${ms.map((r) => `${r.rol}/${r.cihaz}=${r.olcutler[k].durum}`).join(', ')}`) }
}
if (!diffs) p('- Fark yok.')
p()
p('## En çok kopan geçişler')
p()
const score = measuredIds.map((id) => {
  const ms = measured.filter((r) => r.gecis === id)
  const byCrit = {}
  for (const r of ms) for (const k of fails(r)) byCrit[k] = (byCrit[k] ?? 0) + 1
  return { id, n: Object.values(byCrit).reduce((a, b) => a + b, 0), byCrit, ms }
}).filter((x) => x.n).sort((a, b) => b.n - a.n)
for (const x of score.slice(0, 8)) {
  const ex = x.ms.find((r) => fails(r).length)
  p(`- **${x.id}** (${x.n} kalan hücre): ${Object.entries(x.byCrit).map(([k, v]) => `${KISA[k]} ×${v}`).join(', ')}. Örnek ${ex.rol}/${ex.cihaz}: ${ex.kanit.kaynak} → ${ex.kanit.hedef ?? ''}; ${fails(ex).map((k) => `${KISA[k]}: ${ex.olcutler[k].kanit}`).join(' · ')}`)
}
p()
p('## Kök neden adayları (statik envanter K1–K3)')
p()
const K = {
  K1: { ad: 'Ekranın kimliği değişiyor (kişi kaydı Personel\'e geçer)', ids: ['G5', 'G14', 'G19', 'G20', 'G27', 'G28', 'G29', 'G32'], crit: ['ekran_kimligi', 'ekran_degisimi'], satir: (r) => r.gecis !== 'G32' || r.rol !== 'user' },
  K2: { ad: 'Oturumu atlayan geçişler (geri yok / sabit adlı)', ids: ['G7', 'G9', 'G22', 'G36', 'G36b'], crit: ['geri_baglantisi', 'geri_donus_adresi', 'secim_korundu', 'kaydirma_korundu', 'odak_donusu'] },
  K3: { ad: 'Takvimde Peek düz bağlantı', ids: ['G25', 'G26'], crit: OLCUTLER },
}
const explained = new Set()
for (const [k, d] of Object.entries(K)) {
  const ms = measured.filter((r) => d.ids.includes(r.gecis) && (!d.satir || d.satir(r)))
  const hit = ms.filter((r) => d.crit.some((c) => r.olcutler?.[c]?.durum === 'kaldi'))
  const hitIds = [...new Set(hit.map((r) => r.gecis))]
  hitIds.forEach((i) => explained.add(i))
  const notMeasured = d.ids.filter((i) => !measured.some((r) => r.gecis === i))
  p(`- **${k} — ${d.ad}.** Ölçülen satır ${ms.length}, ilgili ölçütte kalan ${hit.length}. Kopan geçişler: ${hitIds.join(', ') || 'yok'}.${notMeasured.length ? ` Ölçülemeyen: ${notMeasured.join(', ')}.` : ''} Kanıt: ${hit.slice(0, 3).map((r) => `${r.gecis} ${r.rol}/${r.cihaz} ${d.crit.filter((c) => r.olcutler?.[c]?.durum === 'kaldi').map((c) => r.olcutler[c].kanit).join('; ')}`).join(' · ') || '—'}`)
}
const share = brokenIds.length ? Math.round((100 * brokenIds.filter((i) => explained.has(i)).length) / brokenIds.length) : 0
p(`- Kopuk geçişlerin K1–K3 kümelerine düşen payı: ${brokenIds.filter((i) => explained.has(i)).length}/${brokenIds.length} (%${share}). Kümeye düşmeyen kopuklar: ${brokenIds.filter((i) => !explained.has(i)).join(', ') || 'yok'}.`)
p()
p('## Ölçülen örüntüler (veriden)')
p()
const PAT = {
  'P1 ekran değişiyor (kimlik/ekran değişimi)': ['ekran_kimligi', 'ekran_degisimi'],
  'P2 geri yolu kopuk (geri bağlantısı yok/yanlış ad, dönüş adresi farklı)': ['geri_baglantisi', 'geri_donus_adresi'],
  'P3 odak dönmüyor': ['odak_donusu'],
  'P4 seçim/süzgeç/kaydırma kayboluyor': ['secim_korundu', 'kaydirma_korundu'],
  'P5 tarayıcı geri / derin bağlantı': ['tarayici_geri', 'derin_baglanti'],
}
for (const [ad, cs] of Object.entries(PAT)) {
  const hit = measuredIds.filter((id) => measured.some((r) => r.gecis === id && cs.some((c) => r.olcutler?.[c]?.durum === 'kaldi')))
  p(`- ${ad}: ${hit.length} geçiş — ${hit.join(', ') || 'yok'}`)
}
const noFocus = measuredIds.filter((id) => measured.some((r) => r.gecis === id && fails(r).some((k) => k !== 'odak_donusu')))
p(`- Odak ölçütü dışarıda bırakılınca kopuk geçiş: ${noFocus.length}/${measuredIds.length}.`)
const p12 = brokenIds.filter((id) => measured.some((r) => r.gecis === id && ['ekran_kimligi', 'ekran_degisimi', 'geri_baglantisi', 'geri_donus_adresi'].some((c) => r.olcutler?.[c]?.durum === 'kaldi')))
p(`- P1 ya da P2 taşıyan kopuk geçiş: ${p12.length}/${brokenIds.length} (%${brokenIds.length ? Math.round(100 * p12.length / brokenIds.length) : 0}).`)
p()
p('## Tahminle karşılaştırma')
p()
const pct = measuredIds.length ? Math.round((100 * brokenIds.length) / measuredIds.length) : 0
const top = Object.entries(perCrit).sort((a, b) => b[1] - a[1])
p(`| Tahmin | Ölçülen |`)
p(`|---|---|`)
p(`| 40–60 geçiş | ${ids.length} tanımlı, ${measuredIds.length} ölçüldü |`)
p(`| ~%25'i en az bir ölçütte kopuk | %${pct} (${brokenIds.length}/${measuredIds.length}); odak hariç %${measuredIds.length ? Math.round(100 * noFocus.length / measuredIds.length) : 0} (${noFocus.length}) |`)
p(`| kopukların ≥%70'i 2–3 kök nedenden | statik K1–K3 kümelerinde %${share}; ölçülen P1+P2 örüntüsünde %${brokenIds.length ? Math.round(100 * p12.length / brokenIds.length) : 0} |`)
p(`| en sık kopuk ölçüt seçim/kaydırma | en sık: ${top.slice(0, 3).map(([k, v]) => `${KISA[k]} (${v})`).join(', ')} |`)
p()
p('## Ölçülemeyenler')
p()
for (const id of ids) {
  const rs = rows.filter((r) => r.gecis === id && r.durum !== 'olculdu')
  if (!rs.length) continue
  const reasons = [...new Set(rs.map((r) => r.neden ?? r.hata))]
  p(`- ${id}: ${rs.map((r) => `${r.rol}/${r.cihaz}`).join(', ')} — ${reasons.join(' | ')}`)
}
const notes = path.join(OUT, 'elle-notlar.md')
if (fs.existsSync(notes)) { p(); p(fs.readFileSync(notes, 'utf8').trim()) }
fs.writeFileSync(path.join(OUT, 'ozet.md'), L.join('\n') + '\n')
console.log('ozet.md yazıldı:', measuredIds.length, 'geçiş ölçüldü,', brokenIds.length, 'kopuk')
