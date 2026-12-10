import { execFileSync, spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { denetle, geriAlKuru, tur } from '../../scripts/commit-birimi'

// Commit birimi (ADR-0048, docs/runbooks/commit-birimi.md): bir commit tek mantıksal değişiklik; kod ile kayıt ve iz
// karışmaz; mesaj `tür(kapsam): özet`. Neptun'un düzeninden uyarlandı (K-2026-12-07-commit-birimi).

describe('tur: dosyanın türü', () => {
  it('kod, kayıt, iz ve belgeyi ayırır', () => {
    expect(['src/features/tasks/task-service.ts', 'scripts/seed.ts', 'prisma/schema.prisma', 'package.json', '.claude/hooks/tasarim-kapisi.sh'].map(tur))
      .toEqual(['kod', 'kod', 'kod', 'kod', 'kod'])
    expect(['docs/logbook/2026/2026-12-10-x.md', 'docs/status/CURRENT.md', 'docs/status/duzeltme-defteri.md'].map(tur))
      .toEqual(['kayit', 'kayit', 'kayit'])
    // The changelog entry goes with its change: reverting the change takes the entry too.
    expect(tur('src/features/reports/changelog.ts')).toBe('belge')
    expect(['docs/istisare/x/ekran.png', 'docs/design/olcum/kosu.log'].map(tur)).toEqual(['iz', 'iz'])
    expect(['DESIGN.md', 'docs/decisions/ADR-0048-x.md', 'docs/agents/brif.md'].map(tur)).toEqual(['belge', 'belge', 'belge'])
  })
})

describe('denetle: tek commit', () => {
  const kod = (yol = 'src/a.ts', satir = 10) => ({ yol, satir })

  it('kod ve testi, kod ve belgesi bir arada geçer', () => {
    expect(denetle([kod(), kod('src/a.test.ts'), { yol: 'DESIGN.md', satir: 3 }], 'feat(gorev): süre satırı').red).toEqual([])
  })

  it('kod ile kayıt ya da iz karışırsa reddeder', () => {
    expect(denetle([kod(), { yol: 'docs/logbook/2026/x.md', satir: 5 }], 'fix(x): y').red).toEqual([
      'kod + kayıt: docs/logbook/2026/x.md',
    ])
    expect(denetle([kod(), { yol: 'docs/x/ekran.png', satir: null }], 'fix(x): y').red).toEqual(['kod + iz: docs/x/ekran.png'])
  })

  it('Karma: satırı karışımı reddetmez, uyarır', () => {
    const sonuc = denetle([kod(), { yol: 'docs/status/CURRENT.md', satir: 1 }], 'fix(x): y\n\nKarma: tek satırlık durum düzeltmesi')
    expect(sonuc.red).toEqual([])
    expect(sonuc.uyari).toEqual(['Karma: kod + kayıt: docs/status/CURRENT.md'])
  })

  it('başlık tür(kapsam): özet değilse reddeder', () => {
    expect(denetle([kod()], 'süre satırı eklendi').red).toEqual(['başlık "tür(kapsam): özet" değil (türler: feat, fix, test, docs, refactor, chore, perf, style, build, ci, prototype, revert)'])
    expect(denetle([kod()], 'docs: ADR-0048').red).toEqual([])
    expect(denetle([kod()], 'prototype(gorev-penceresi): tur 4').red).toEqual([])
  })

  it('400 satırı aşan kod değişikliğinde uyarır', () => {
    expect(denetle([kod('src/a.ts', 300), kod('src/b.ts', 150)], 'feat(x): y').uyari).toEqual(['kod değişikliği 450 satır (> 400); bölünebilir mi?'])
  })

  it('birleşim ve revert muaftır', () => {
    expect(denetle([kod(), { yol: 'docs/logbook/x.md', satir: 1 }], "Merge branch 'main'", true).red).toEqual([])
  })
})

describe('aralik: commit geçmişi', () => {
  it('Türkçe harfli yolu da türüyle tanır (git yolu tırnaklamaz)', () => {
    const dir = mkdtempSync(join(tmpdir(), 'aralik-'))
    const git = (...args: string[]) => execFileSync('git', args, { cwd: dir, encoding: 'utf8' })
    git('init', '-q', '-b', 'main')
    git('config', 'user.email', 'test@example.test')
    git('config', 'user.name', 'test')
    mkdirSync(join(dir, 'src'))
    mkdirSync(join(dir, 'docs/logbook'), { recursive: true })
    writeFileSync(join(dir, 'src/a.ts'), '1\n')
    git('add', '.')
    git('commit', '-q', '-m', 'feat: a')
    writeFileSync(join(dir, 'src/a.ts'), '2\n')
    writeFileSync(join(dir, 'docs/logbook/görev-süresi.md'), 'x\n')
    git('add', '.')
    git('commit', '-q', '-m', 'fix(a): iki')
    const r = spawnSync('bun', [join(process.cwd(), 'scripts/commit-birimi.ts'), 'aralik', 'HEAD~1..HEAD'], { cwd: dir, encoding: 'utf8' })
    expect(r.status).toBe(1)
    expect(r.stderr).toContain('RED: kod + kayıt: docs/logbook/görev-süresi.md')
  })
})

describe('geriAlKuru: geri almanın kuru denemesi', () => {
  const git = (dir: string, ...args: string[]) => execFileSync('git', args, { cwd: dir, encoding: 'utf8' }).trim()
  function depo() {
    const dir = mkdtempSync(join(tmpdir(), 'geri-al-'))
    git(dir, 'init', '-q', '-b', 'main')
    git(dir, 'config', 'user.email', 'test@example.test')
    git(dir, 'config', 'user.name', 'test')
    const yaz = (yol: string, metin: string, mesaj: string) => {
      writeFileSync(join(dir, yol), metin)
      git(dir, 'add', yol)
      git(dir, 'commit', '-q', '-m', mesaj)
      return git(dir, 'rev-parse', 'HEAD')
    }
    return { dir, yaz }
  }

  it('sonraki iş üstüne kurmadıysa temiz', () => {
    const { dir, yaz } = depo()
    yaz('a.ts', '1\n', 'feat: a')
    const hedef = yaz('b.ts', '1\n', 'feat: b')
    yaz('c.ts', '1\n', 'feat: c')
    expect(geriAlKuru(hedef, dir)).toEqual({ durum: 'temiz', cakisan: [], sonraki: [] })
  })

  it('sonraki commit aynı satırları değiştirdiyse ileri düzelt ve o commit\'i adıyla ver', () => {
    const { dir, yaz } = depo()
    yaz('a.ts', '1\n', 'feat: a')
    const hedef = yaz('a.ts', '2\n', 'feat: a iki')
    yaz('a.ts', '3\n', 'fix: a üç')
    const sonuc = geriAlKuru(hedef, dir)
    expect(sonuc.durum).toBe('ileri-duzelt')
    expect(sonuc.cakisan).toEqual(['a.ts'])
    expect(sonuc.sonraki.map((s) => s.replace(/^\w+ /, ''))).toEqual(['fix: a üç'])
  })
})
