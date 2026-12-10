// Commit birimi denetimi (ADR-0048; kural docs/runbooks/commit-birimi.md). Salt okuma: hiçbir dosyayı değiştirmez.
//
//   bun scripts/commit-birimi.ts mesaj <mesaj dosyası>   commit-msg kancası: sahnelenen değişikliği denetler (çıkış 1 = red)
//   bun scripts/commit-birimi.ts aralik <a..b>           aralıktaki her commit'i denetler (birleşimler muaf)
//   bun scripts/commit-birimi.ts geri-al <sha>           geri almanın kuru denemesi: temiz → `git revert`, değilse ileri düzelt
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

export type Tur = 'kod' | 'kayit' | 'iz' | 'belge'
export type Dosya = { yol: string; satir: number | null }

// The changelog is not a record: reverting a change takes its entry with it.
const KAYIT = [/^docs\/logbook\//, /^docs\/status\//]
const BELGE = [/^src\/features\/reports\/changelog\.ts$/]
const IZ = [/\.(png|jpe?g|webp|gif|webm|mp4|log)$/]
const KOD = [/^src\//, /^scripts\//, /^prisma\//, /^\.claude\/hooks\//, /^public\//, /^[^/]+\.(json|ts|mjs|cjs|js|lock)$/]

export function tur(yol: string): Tur {
  if (KAYIT.some((d) => d.test(yol))) return 'kayit'
  if (BELGE.some((d) => d.test(yol))) return 'belge'
  if (IZ.some((d) => d.test(yol))) return 'iz'
  if (KOD.some((d) => d.test(yol))) return 'kod'
  return 'belge'
}

const TURLER = ['feat', 'fix', 'test', 'docs', 'refactor', 'chore', 'perf', 'style', 'build', 'ci', 'prototype', 'revert']
const BASLIK = new RegExp(`^(${TURLER.join('|')})(\\([^)]+\\))?!?: \\S`)
const KARMA = /^Karma:\s*\S/m
const BUYUK = 400

export function denetle(dosyalar: Dosya[], mesaj: string, muaf = false): { red: string[]; uyari: string[] } {
  const red: string[] = []
  const uyari: string[] = []
  if (muaf) return { red, uyari }
  const govde = mesaj.split('\n').filter((s) => !s.startsWith('#')).join('\n').trim()
  if (!BASLIK.test(govde.split('\n')[0] ?? '')) red.push(`başlık "tür(kapsam): özet" değil (türler: ${TURLER.join(', ')})`)
  const kod = dosyalar.filter((d) => tur(d.yol) === 'kod')
  if (kod.length > 0) {
    const karma = (['kayit', 'iz'] as const)
      .map((t) => [t, dosyalar.filter((d) => tur(d.yol) === t).map((d) => d.yol)] as const)
      .filter(([, yollar]) => yollar.length > 0)
      .map(([t, yollar]) => `kod + ${t === 'kayit' ? 'kayıt' : 'iz'}: ${yollar.slice(0, 6).join(', ')}`)
    if (KARMA.test(govde)) uyari.push(...karma.map((k) => `Karma: ${k}`))
    else red.push(...karma)
    const satir = kod.reduce((n, d) => n + (d.satir ?? 0), 0)
    if (satir > BUYUK) uyari.push(`kod değişikliği ${satir} satır (> ${BUYUK}); bölünebilir mi?`)
  }
  return { red, uyari }
}

const git = (args: string[], cwd?: string) => execFileSync('git', args, { cwd, encoding: 'utf8' })

function numstat(args: string[]): Dosya[] {
  // core.quotepath=false: git otherwise quotes paths with non-ASCII letters ("docs/logbook/g\303\266rev.md").
  return git(['-c', 'core.quotepath=false', 'diff', '--no-renames', '--numstat', ...args])
    .split('\n')
    .filter(Boolean)
    .map((l) => {
      const [a, d, yol] = l.split('\t')
      return { yol, satir: a === '-' ? null : Number(a) + Number(d) }
    })
}

export function geriAlKuru(ref: string, cwd?: string): { durum: 'temiz' | 'ileri-duzelt'; cakisan: string[]; sonraki: string[] } {
  const sha = git(['rev-parse', ref], cwd).trim()
  const ebeveyn = git(['rev-list', '--parents', '-n', '1', sha], cwd).trim().split(' ')[1]
  // Revert = merge the parent into HEAD with the commit as base; merge-tree does it in memory (no working tree change).
  const r = spawnSync('git', ['merge-tree', '--write-tree', '--name-only', '--no-messages', `--merge-base=${sha}`, 'HEAD', ebeveyn], { cwd, encoding: 'utf8' })
  if (r.status !== 0 && r.status !== 1) throw new Error(`merge-tree: ${r.stderr.trim()}`)
  const cakisan = r.status === 1 ? [...new Set(r.stdout.split('\n').slice(1).filter(Boolean))].sort() : []
  if (cakisan.length === 0) return { durum: 'temiz', cakisan, sonraki: [] }
  const sonraki = git(['log', '--format=%h %s', `${sha}..HEAD`, '--', ...cakisan], cwd).split('\n').filter(Boolean)
  return { durum: 'ileri-duzelt', cakisan, sonraki }
}

function yaz({ red, uyari }: { red: string[]; uyari: string[] }, onek: string) {
  for (const u of uyari) console.error(`${onek}uyarı: ${u}`)
  for (const r of red) console.error(`${onek}RED: ${r}`)
}

function main(argv: string[]): number {
  const [komut, arg] = argv
  if (komut === 'mesaj' && arg) {
    const gitDir = git(['rev-parse', '--git-dir']).trim()
    const muaf = ['MERGE_HEAD', 'REVERT_HEAD'].some((f) => existsSync(join(gitDir, f)))
    const sonuc = denetle(numstat(['--cached']), readFileSync(arg, 'utf8'), muaf)
    yaz(sonuc, 'commit-msg: ')
    if (sonuc.red.length) console.error('commit-msg: kural docs/runbooks/commit-birimi.md; kod ayrı commit: git commit -- <yollar>')
    return sonuc.red.length ? 1 : 0
  }
  if (komut === 'aralik' && arg) {
    let hata = 0
    for (const satir of git(['log', '--reverse', '--format=%H %P', arg]).split('\n').filter(Boolean)) {
      const [sha, ...ebeveynler] = satir.split(' ')
      const sonuc = denetle(numstat([`${sha}^`, sha]), git(['log', '-1', '--format=%B', sha]), ebeveynler.length > 1)
      const baslik = git(['log', '-1', '--format=%h %s', sha]).trim()
      console.log(`${sonuc.red.length ? 'RED  ' : 'tamam'} ${baslik}`)
      yaz(sonuc, '      ')
      hata += sonuc.red.length
    }
    return hata ? 1 : 0
  }
  if (komut === 'geri-al' && arg) {
    const sonuc = geriAlKuru(arg)
    if (sonuc.durum === 'temiz') console.log(`temiz: git revert ${arg}${git(['rev-list', '--parents', '-n', '1', arg]).trim().split(' ').length > 2 ? ' -m 1' : ''}`)
    else console.log(`ileri düzelt: ${sonuc.cakisan.join(', ')} sonra değişti\n${sonuc.sonraki.join('\n')}`)
    return sonuc.durum === 'temiz' ? 0 : 2
  }
  console.error('kullanım: bun scripts/commit-birimi.ts mesaj <dosya> | aralik <a..b> | geri-al <sha>')
  return 2
}

if (import.meta.main) process.exit(main(process.argv.slice(2)))
