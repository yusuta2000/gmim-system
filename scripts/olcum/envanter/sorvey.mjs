// Sörvey kapsama göre değerlendirilir. Ölçülen çıktının kendi kapsamını belirlemesine izin verilmez.
export const ROLLER = ['admin', 'user']
export const GENISLIKLER = [1440, 1280, 390]
export const TEMALAR = ['acik', 'koyu']
export const DURUMLAR = ['acilis', 'kayit', 'yigin']

/**
 * @typedef {{ yuzey: string, durum: string, rol: string, w: number, tema: string, uygulanmaz?: string }} Hucre
 * @param {{ kimlik: string, durumlar: string[], roller?: string[], genislikler?: number[], uygulanmaz?: (hucre: Hucre) => string | undefined }[]} yuzeyler
 * @returns {Hucre[]}
 */
export function kapsamHucreleri(yuzeyler) {
  return yuzeyler.flatMap((y) => DURUMLAR.flatMap((durum) =>
    ROLLER.flatMap((rol) => GENISLIKLER.flatMap((w) => TEMALAR.map((tema) => {
      const hucre = { yuzey: y.kimlik, durum, rol, w, tema }
      const uygulanmaz =
        (y.roller && !y.roller.includes(rol) && 'Bu rolde yüzeye erişim yok.') ||
        (y.genislikler && !y.genislikler.includes(w) && 'Bu genişlikte yüzey gösterilmez.') ||
        (!y.durumlar.includes(durum) && 'Yüzey bu durumda açılmaz.') ||
        y.uygulanmaz?.(hucre)
      return uygulanmaz ? { ...hucre, uygulanmaz } : hucre
    }))),
  ))
}

const kimlik = ({ yuzey, durum, rol, w, tema }) => [yuzey, durum, rol, w, tema].join('|')
const dolu = (s) => typeof s === 'string' && !!s.trim()

export function sorveySonucu(kapsam, olcumler, kurallar, katalog) {
  for (const kural of kurallar) {
    if (!katalog.includes(kural.kalip)) throw new Error(`${kural.kimlik}: bilinmeyen kalıp ${kural.kalip}`)
    for (const alan of ['yer', 'sahip', 'vade']) {
      if (!dolu(kural[alan])) throw new Error(`${kural.kimlik}: ${alan} boş`)
    }
  }

  const olculenler = new Map()
  const tekrar = new Set()
  for (const olcum of olcumler) {
    const id = kimlik(olcum)
    if (olculenler.has(id)) tekrar.add(id)
    else olculenler.set(id, olcum)
  }
  const olculemeyen = []
  const bulgular = new Map()
  let uygulanmaz = 0
  let olculdu = 0

  for (const hucre of kapsam) {
    if (dolu(hucre.uygulanmaz)) {
      uygulanmaz++
      continue
    }
    const id = kimlik(hucre)
    const olcum = olculenler.get(id)
    const kurallarHucrede = kurallar.filter((kural) =>
      kural.yuzey === hucre.yuzey && kural.durum === hucre.durum && (!kural.gecerli || kural.gecerli(hucre)),
    )
    if (
      !olcum || olcum.sonuc !== 'ölçüldü' || tekrar.has(id) ||
      !olcum.degerler || kurallarHucrede.some((kural) => olcum.degerler[kural.alan] === undefined)
    ) {
      olculemeyen.push(hucre)
      continue
    }
    olculdu++
    for (const kural of kurallarHucrede) {
      const deger = olcum.degerler[kural.alan]
      if (Object.is(kural.beklenen, deger)) continue
      const id = `${hucre.yuzey}-${kural.kimlik}`
      if (!bulgular.has(id)) {
        const { gecerli: _gecerli, ...bilgi } = kural
        bulgular.set(id, { ...bilgi, kimlik: id, kanitlar: [] })
      }
      bulgular.get(id).kanitlar.push({ ...hucre, deger, ...olcum.iz })
    }
  }

  return {
    kirmizi: olculemeyen.length > 0 || bulgular.size > 0,
    olculdu, uygulanmaz, olculemeyen, bulgular: [...bulgular.values()],
  }
}

// Workbook preview parses the in-memory sample and only reads staging. No commit or other non-GET is forwarded.
export async function saltOkunurOnizleme(method, url, base, contentType, body) {
  if (method !== 'POST' || url !== new URL('/api/sync-workbook', base).href || !body || !contentType) return false
  try {
    const form = await new Response(body, { headers: { 'Content-Type': contentType } }).formData()
    return form.getAll('mode').length === 1 && form.get('mode') === 'preview' &&
      form.getAll('department').length === 1 && form.get('department') === 'GMIM' && !form.has('previewHash')
  } catch {
    return false
  }
}
