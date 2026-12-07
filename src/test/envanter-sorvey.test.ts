import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { KALIPLAR } from './kalip-manifestosu'
import { KURALLAR } from '../../scripts/olcum/envanter/sorvey-kapsami.mjs'
import { kapsamHucreleri, saltOkunurOnizleme, sorveySonucu } from '../../scripts/olcum/envanter/sorvey.mjs'

const iz = { komut: 'BASE=http://localhost:3017 scripts/olcum/envanter/kosu.sh --sorvey', goruntu: 'sira.png' }
const ilk = { yuzey: 'sira', durum: 'acilis', rol: 'admin', w: 1440, tema: 'acik' }
const ikinci = { ...ilk, w: 1280 }
const kural = {
  kimlik: 'ilk-secim', yuzey: 'sira', durum: 'acilis', alan: 'ilkSecili', beklenen: true,
  kalip: 'kuyruk-bolmesi', kaynak: 'DESIGN.md · Ekran tipleri ve gezinme', kapanis: 'İlk kayıt açık ve seçili.',
  yer: 'E3.5', sahip: 'E3.5 uygulayıcısı', vade: 'E3.7-03 öncesi',
}
const bilinen = Object.keys(KALIPLAR)

describe('sörvey kapsamı', () => {
  it('kapsamı önceden genişletir ve yetkisi olmayan hücreye gerekçe koyar', () => {
    const kapsam = kapsamHucreleri([{ kimlik: 'onaylar', roller: ['admin'], durumlar: ['acilis', 'kayit'] }])
    expect(kapsam).toHaveLength(36)
    expect(kapsam.find((h) => h.durum === 'acilis' && h.rol === 'user')?.uygulanmaz).toMatch(/erişim/)
    expect(kapsam.find((h) => h.durum === 'yigin' && h.rol === 'admin')?.uygulanmaz).toBeTruthy()
  })

  it('eksik hücre, ölçülemedi ve gerekçesiz uygulanmaz koşuyu kırmızı yapar', () => {
    expect(sorveySonucu([ilk], [], [], bilinen)).toMatchObject({ kirmizi: true, olculemeyen: [ilk] })
    for (const sonuc of [
      { ...ilk, sonuc: 'ölçülemedi', neden: 'kayıt yüklenmedi' },
      { ...ilk, sonuc: 'uygulanmaz' },
    ]) {
      expect(sorveySonucu([ilk], [sonuc], [], bilinen).kirmizi).toBe(true)
    }
  })

  it('önceden gerekçelendirilmiş hücrede ölçüm aramaz', () => {
    expect(sorveySonucu([{ ...ilk, uygulanmaz: 'Bu rolde erişim yok.' }], [], [], bilinen))
      .toMatchObject({ kirmizi: false, olculemeyen: [], uygulanmaz: 1 })
  })

  it('dosyası eksik ekran görüntüsüyle gelen ölçümü kabul etmez', ({ onTestFinished }) => {
    const cikti = mkdtempSync(join(tmpdir(), 'gmim-sorvey-'))
    onTestFinished(() => rmSync(cikti, { recursive: true, force: true }))
    const hucre = { ...ilk, yuzey: 'giris' }
    writeFileSync(join(cikti, 'sorvey-admin-1440-giris.json'), JSON.stringify({
      rol: 'admin', genislik: 1440, tema: 'acik', sadece: ['giris'], engellenen: 0,
      hucreler: [{ ...hucre, sonuc: 'ölçüldü', degerler: { yatayTasma: false }, iz }],
    }))

    const kosu = spawnSync('bun', ['scripts/olcum/envanter/sorvey-ozeti.mjs'], {
      env: { ...process.env, OLCUM_CIKTI: cikti, SADECE: 'giris', OLCUM_DILIMI: 'admin:1440:acik' },
    })

    expect(kosu.status).toBe(1)
    expect(JSON.parse(readFileSync(join(cikti, 'sorvey.json'), 'utf8'))).toMatchObject({
      kirmizi: true, olculdu: 0, olculemeyen: [hucre],
    })
    expect(readFileSync(join(cikti, 'sorvey.md'), 'utf8')).toContain('Ekran görüntüsü dosyası bulunamadı veya boş.')
  })

  it('yeniden koşu başarısızsa önceki dilimi ölçülmüş saymaz', ({ onTestFinished }) => {
    const cikti = mkdtempSync(join(tmpdir(), 'gmim-sorvey-tekrar-'))
    onTestFinished(() => rmSync(cikti, { recursive: true, force: true }))
    const hucre = { ...ilk, yuzey: 'giris' }
    const onceki = JSON.stringify({
      rol: 'admin', genislik: 1440, tema: 'acik', sadece: ['giris'], engellenen: 0,
      hucreler: [{ ...hucre, sonuc: 'ölçüldü', degerler: { yatayTasma: false }, iz }],
    })
    const dilimDosyasi = join(cikti, 'sorvey-admin-1440-giris.json')
    writeFileSync(dilimDosyasi, onceki)
    mkdirSync(join(cikti, 'ekran'))
    writeFileSync(join(cikti, 'ekran', iz.goruntu), Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZ0AAAAASUVORK5CYII=',
      'base64',
    ))

    const kosu = spawnSync('scripts/olcum/envanter/kosu.sh', ['--sorvey'], {
      env: {
        ...process.env, OLCUM_CIKTI: cikti, SADECE: 'giris', OLCUM_DILIMI: 'admin:1440:acik',
        BASE: 'http://127.0.0.1:1', OLCUM_ARACLARI: join(cikti, 'olmayan-araclar'),
      },
    })

    expect(kosu.status).toBe(1)
    expect(JSON.parse(readFileSync(join(cikti, 'sorvey.json'), 'utf8'))).toMatchObject({
      kirmizi: true, olculdu: 0, olculemeyen: [hucre],
    })
    expect(readFileSync(dilimDosyasi, 'utf8')).toBe(onceki)
  })
})

describe('sörvey bulguları', () => {
  it('aynı yüzey ve kuralın farklı genişliklerdeki kanıtlarını tek bulguda birleştirir', () => {
    const olcumler = [ilk, ikinci].map((h) => ({ ...h, sonuc: 'ölçüldü', degerler: { ilkSecili: false }, iz }))
    const sonuc = sorveySonucu([ilk, ikinci], olcumler, [kural], bilinen)
    expect(sonuc.kirmizi).toBe(true)
    expect(sonuc.bulgular).toEqual([
      expect.objectContaining({ kimlik: 'sira-ilk-secim', yer: 'E3.5', kanitlar: expect.arrayContaining([{ ...ilk, deger: false, ...iz }, { ...ikinci, deger: false, ...iz }]) }),
    ])
  })

  it('beklentiye uyan değer sıfır bulgu verir, kayıp değer ölçülemedi sayılır', () => {
    const m = { ...ilk, sonuc: 'ölçüldü', iz }
    expect(sorveySonucu([ilk], [{ ...m, degerler: { ilkSecili: true } }], [kural], bilinen))
      .toMatchObject({ kirmizi: false, bulgular: [] })
    expect(sorveySonucu([ilk], [{ ...m, degerler: {} }], [kural], bilinen))
      .toMatchObject({ kirmizi: true, olculemeyen: [ilk] })
  })

  it('açık kayıt ve yığındaki yatay taşmayı yüzey başına tek bulguda toplar', () => {
    const kayit = { ...ilk, yuzey: 'onaylar', durum: 'kayit' }
    const yigin = { ...kayit, durum: 'yigin' }
    const olcumler = [kayit, yigin].map((hucre) => ({
      ...hucre,
      sonuc: 'ölçüldü',
      degerler: { bolmeSabit: true, kapat: false, yatayTasma: true },
      iz,
    }))
    expect(sorveySonucu([kayit, yigin], olcumler, KURALLAR, bilinen)).toMatchObject({
      kirmizi: true,
      olculdu: 2,
      bulgular: [{
        kimlik: 'onaylar-yatay-tasma',
        yer: 'E3.7',
        kanitlar: [expect.objectContaining(kayit), expect.objectContaining(yigin)],
      }],
    })
  })

  it('bilinmeyen kalıp ve yeri boş kuralı reddeder', () => {
    expect(() => sorveySonucu([ilk], [], [{ ...kural, kalip: 'uydurma' }], bilinen)).toThrow(/kalıp/)
    expect(() => sorveySonucu([ilk], [], [{ ...kural, yer: '' }], bilinen)).toThrow(/yer/)
  })
})


it('yalnız aynı yerel sunucudaki GMİM Excel önizlemesini geçirir', async () => {
  const base = 'http://localhost:3017'
  const url = base + '/api/sync-workbook'
  async function gecerMi(mode: string, department: string, hedef = url) {
    const form = new FormData()
    form.append('mode', mode)
    form.append('department', department)
    const req = new Request(hedef, { method: 'POST', body: form })
    return saltOkunurOnizleme('POST', hedef, base, req.headers.get('content-type'), await req.arrayBuffer())
  }
  expect(await gecerMi('preview', 'GMIM')).toBe(true)
  expect(await gecerMi('commit', 'GMIM')).toBe(false)
  expect(await gecerMi('preview', 'DUIM')).toBe(false)
  expect(await gecerMi('preview', 'GMIM', base + '/api/absence-compensation')).toBe(false)
  expect(await gecerMi('preview', 'GMIM', 'https://example.test/api/sync-workbook')).toBe(false)
})
