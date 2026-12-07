// Kanıt betiği: bir işin biletleri için "Skill sırası" ile alt ajan kayıtlarında gerçekten çağrılan skill'leri karşılaştırır.
// Kullanım: node scripts/olcum/skill-kaniti/kanit.mjs <.scratch/<is>/issues klasörü> [kayıt kökü]
// Kayıt kökü varsayılanı ~/.claude/projects; altında <repo yolu, '/' ve '.' yerine '-'>*/<oturum>/subagents/*.jsonl okunur
// (ana checkout'un yolu: worktree'den çalışınca da aynı önek).
// Çıktı yalnız bilet no ve skill adlarıdır. Çıkış: 0 eksik yok, 1 eksik skill ya da kaydı olmayan bilet, 2 kullanım/biçim hatası.
// Runbook: docs/runbooks/skill-kaniti.md
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { karsilastir, kayitCoz, kayitOneki, skillSirasi } from './skill.mjs'

function dur(mesaj) {
  console.error(`HATA: ${mesaj}`)
  process.exit(2)
}

const [biletKlasoru, kok = path.join(os.homedir(), '.claude/projects')] = process.argv.slice(2)
if (!biletKlasoru) dur('bilet klasörü verilmedi (ör. .scratch/e3-5-gezinme-denetimi/issues)')
const is = path.basename(path.dirname(path.resolve(biletKlasoru)))

// Ana checkout'un kökü: worktree'de --show-toplevel worktree'yi verir, ortak .git klasörünün üstü ise ana checkout'u.
const ortakGit = execFileSync('git', ['rev-parse', '--path-format=absolute', '--git-common-dir'], { cwd: import.meta.dirname, encoding: 'utf8', timeout: 10_000 }).trim()
const onek = kayitOneki(path.dirname(ortakGit))

const kayitDosyalari = fs
  .readdirSync(kok)
  .filter((d) => d.startsWith(onek))
  .flatMap((d) => fs.readdirSync(path.join(kok, d), { withFileTypes: true }).filter((o) => o.isDirectory()).map((o) => path.join(kok, d, o.name, 'subagents')))
  .filter((s) => fs.existsSync(s))
  .flatMap((s) => fs.readdirSync(s).filter((f) => f.endsWith('.jsonl')).map((f) => path.join(s, f)))

const cagrilar = new Map() // bilet no → çağrılan skill adları
let kayitSayisi = 0
const ortak = [] // istemi birden çok bileti anan kayıtlar: çağrıları her birine yazılır
try {
  for (const f of kayitDosyalari) {
    const jsonl = fs.readFileSync(f, 'utf8')
    if (!jsonl.includes(`.scratch/${is}/issues/`)) continue
    const k = kayitCoz(jsonl, path.relative(kok, f))
    const bu = k.biletler.filter((b) => b.is === is)
    if (!bu.length) continue
    kayitSayisi++
    if (bu.length > 1) ortak.push(bu.map((b) => b.no).join(' + '))
    for (const { no } of bu) cagrilar.set(no, [...(cagrilar.get(no) ?? []), ...k.cagrilan])
  }
} catch (e) {
  dur(e.message)
}
if (!kayitSayisi) dur(`${kok} altında istemi ${is} biletini anan alt ajan kaydı yok; kayıt yeri ya da biçimi değişmiş olabilir`)

const satirlar = []
let kirmizi = false
for (const f of fs.readdirSync(biletKlasoru).filter((f) => /^\d\d-.*\.md$/.test(f)).sort()) {
  const no = f.slice(0, 2)
  let beklenen
  try {
    beklenen = skillSirasi(fs.readFileSync(path.join(biletKlasoru, f), 'utf8'), f)
  } catch (e) {
    dur(e.message)
  }
  const liste = (a) => (a.length ? a.join(', ') : '—')
  if (!cagrilar.has(no)) {
    kirmizi = true
    satirlar.push(`| ${no} | ${liste(beklenen)} | kayıt yok | — | — |`)
    continue
  }
  const { cagrilan, eksik, fazla } = karsilastir(beklenen, cagrilar.get(no))
  if (eksik.length) kirmizi = true
  satirlar.push(`| ${no} | ${liste(beklenen)} | ${liste(cagrilan)} | ${liste(eksik)} | ${liste(fazla)} |`)
}

console.log(`${is}: ${satirlar.length} bilet, ${kayitSayisi} alt ajan kaydı\n`)
console.log('| Bilet | Beklenen | Çağrılan | Eksik | Fazla |\n|---|---|---|---|---|')
console.log(satirlar.join('\n'))
for (const o of ortak) console.log(`\nNot: ${o} tek alt ajan kaydında; çağrılar her birine yazıldı, "Fazla" sütunu öbürünün skill'lerini de içerebilir.`)
process.exit(kirmizi ? 1 : 0)
