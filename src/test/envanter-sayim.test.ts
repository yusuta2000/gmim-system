import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { acilisSapmalari, temelleKarsilastir, say, YERLESIM } from '../../scripts/olcum/envanter/sayim.mjs'

// Arayüz envanteri: kalıp başına farklı uygulama sayısı ve temel çizgiyle karşılaştırma.
// Runbook: docs/runbooks/arayuz-envanteri.md. Tarayıcı ölçümü scripts/olcum/envanter/envanter.mjs'tedir; burada yalnız sayım.

type Olcum = Record<string, unknown>
const olcum = (o: Olcum): Olcum => ({ rol: 'admin', w: 1440, durum: 'liste', yerlesim: { tur: 'yalnız liste' }, satir: [], geri: [], bolum: [], bas: null, ...o })
const tam = { eleman: 'div[slot=line-box]', zemin: 'surface-hover', kose: '8px', satirOrani: 1.07, solTasma: 12, sagEksik: -12 }

describe('say: kalıp kural tablosu', () => {
  it('Takvim olay kartı liste + kayıt kabı sayılmaz, kendi kalıbıdır (ADR-0017 madde 4)', () => {
    const s = say([
      olcum({ ekran: 'gelen', durum: 'kayit', yerlesim: { tur: 'Peek (yüzen panel)' } }),
      olcum({ ekran: 'takvim', durum: 'kart', yerlesim: { tur: 'olay kartı (açılır)' } }),
      olcum({ ekran: 'takvim', durum: 'kart', w: 390, yerlesim: { tur: 'alttan sayfa' } }),
      olcum({ ekran: 'gorevler', durum: 'kayit', w: 390, yerlesim: { tur: 'tam sayfa' } }),
    ])
    expect(s.kaliplar['liste-kayit'].masaustu.sayi).toBe(1)
    expect(s.kaliplar['liste-kayit'].telefon.sayi).toBe(1)
    expect(s.kaliplar['olay-karti'].masaustu.sayi).toBe(1)
    expect(s.kaliplar['olay-karti'].telefon.sayi).toBe(1)
  })

  it('üzerine gelme zemini yapıya göre sayılır, piksel oranına göre değil', () => {
    const s = say([
      olcum({ ekran: 'gelen', hover: [tam] }),
      olcum({ ekran: 'gorevler', w: 1280, hover: [{ ...tam, satirOrani: 1.06, solTasma: 12, sagEksik: -12 }] }),
      olcum({ ekran: 'onaylar', hover: [{ ...tam, eleman: 'a', satirOrani: 0.68, solTasma: -24, sagEksik: 89 }] }),
      olcum({ ekran: 'onaylar', w: 1280, hover: [{ ...tam, eleman: 'a', satirOrani: 0.66, solTasma: -24, sagEksik: 95 }] }),
      olcum({ ekran: 'personel', hover: [{ ...tam, eleman: 'a', satirOrani: 0.93, solTasma: 0, sagEksik: 30 }] }),
    ])
    expect(s.kaliplar['uzerine-gelme'].masaustu.sayi).toBe(3)
  })

  it('kapsam, ölçülen ekran-durum-rol-genişlik dörtlüleridir', () => {
    const s = say([olcum({ ekran: 'gelen' }), olcum({ ekran: 'gelen', rol: 'user', w: 390 })])
    expect(s.kapsam).toEqual(['gelen|liste|admin|1440', 'gelen|liste|user|390'])
  })
})

describe('temelleKarsilastir: temel çizgiye göre', () => {
  const temel = say([
    olcum({ ekran: 'onaylar', durum: 'kayit', yerlesim: { tur: 'kuyruk' } }),
    olcum({ ekran: 'gorevler', durum: 'kayit', yerlesim: { tur: 'Peek (yüzen panel)' } }),
  ])

  it('aynı sayı yeşildir', () => {
    expect(temelleKarsilastir(temel, temel).kirmizi).toBe(false)
  })

  it('bir kalıba ikinci uygulama eklenince kırmızıdır ve yeni anahtarı söyler', () => {
    const simdi = say([
      olcum({ ekran: 'onaylar', durum: 'kayit', yerlesim: { tur: 'kuyruk' } }),
      olcum({ ekran: 'gorevler', durum: 'kayit', yerlesim: { tur: 'tam sayfa' } }),
      olcum({ ekran: 'sira', durum: 'kayit', yerlesim: { tur: 'yan kap' } }),
    ])
    const k = temelleKarsilastir(temel, simdi)
    expect(k.kirmizi).toBe(true)
    const satir = k.satirlar.find((x) => x.kalip === 'liste-kayit' && x.cihaz === 'masaustu')
    expect(satir).toMatchObject({ temel: 2, simdi: 3, durum: 'artış' })
    expect(satir?.yeni).toHaveLength(2)
    expect(satir?.giden).toHaveLength(1)
  })

  it('azalma kırmızı değildir, temel çizginin güncellenmesi önerilir', () => {
    const simdi = say([
      olcum({ ekran: 'onaylar', durum: 'kayit', yerlesim: { tur: 'kuyruk' } }),
      olcum({ ekran: 'gorevler', durum: 'kayit', yerlesim: { tur: 'kuyruk' } }),
    ])
    const k = temelleKarsilastir(temel, simdi)
    expect(k.kirmizi).toBe(false)
    expect(k.satirlar.find((x) => x.kalip === 'liste-kayit' && x.cihaz === 'masaustu')).toMatchObject({ durum: 'azalış' })
  })

  it('temel çizgide ölçülüp bu koşuda ölçülemeyen durum kırmızıdır (eksik ölçüm sayıyı yalancı düşürür)', () => {
    const simdi = say([olcum({ ekran: 'onaylar', durum: 'kayit', yerlesim: { tur: 'kuyruk' } })])
    const k = temelleKarsilastir(temel, simdi)
    expect(k.kirmizi).toBe(true)
    expect(k.eksik).toEqual(['gorevler|kayit|admin|1440'])
  })
})

// E3.6 review 21: the layout labels the browser writes and the ones the count reads are one constant (sayim.mjs). A label
// changed on one side must stop the count, not move a measurement silently into a pattern of its own.
describe('yerleşim etiketleri tek kaynaktan', () => {
  it('bilinmeyen etiket sayımı durdurur', () => {
    expect(() => say([olcum({ ekran: 'gorevler', durum: 'kayit', yerlesim: { tur: 'Peek (yüzen)' } })])).toThrow(/yerleşim etiketi/)
  })

  it('ölçüm betiği etiketleri ortak sabitten alır, kendisi yazmaz', () => {
    const betik = readFileSync(join(process.cwd(), 'scripts/olcum/envanter/envanter.mjs'), 'utf8')
    for (const etiket of Object.values(YERLESIM) as string[]) expect(betik, etiket).not.toContain(`'${etiket}'`)
  })
})

describe('kuyruk açılışı', () => {
  const bolme = { tur: YERLESIM.kuyruk, liste: 400, kayit: 600 }
  const acilis = { ...olcum({ ekran: 'sira', yerlesim: bolme }), seciliSatir: 0, kayitBasligi: { metin: 'Birinci kişi' }, kapat: false }
  const secim = { ...acilis, durum: 'kayit', seciliSatir: 1, kayitBasligi: { metin: 'İkinci kişi' } }

  it('ilk kayıt seçili, kapat yok ve seçimle bölmeler yerinde kalır', () => {
    expect(acilisSapmalari([acilis, secim])).toEqual([])
  })

  it('tam genişlik açılışını, yanlış ilk seçimi, kapat düğmesini ve yerleşim kaymasını yakalar', () => {
    expect(acilisSapmalari([{ ...acilis, yerlesim: { tur: YERLESIM.liste } }, secim]).join()).toContain('bölme')
    expect(acilisSapmalari([{ ...acilis, seciliSatir: 1, kapat: true }, secim]).join()).toMatch(/ilk kayıt.*kapat/)
    expect(acilisSapmalari([acilis, { ...secim, yerlesim: { ...bolme, liste: 460 } }]).join()).toContain('yeniden dizildi')
  })
})
