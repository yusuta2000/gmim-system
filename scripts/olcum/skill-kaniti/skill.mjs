// Kanıt betiğinin saf parçası: alt ajan kaydından bilet ve skill adı çıkarır, biletin "Skill sırası"yla karşılaştırır.
// Kayıttan yalnız bilet yolu ve skill adı alınır; başka içerik döndürülmez. Runbook: docs/runbooks/skill-kaniti.md.

const BILET = /\.scratch\/([\w.-]+)\/issues\/(\d\d)-[\w.-]*?\.md/g

// "mattpocock-skills:tdd" ve "/tdd" → "tdd": bilet kısa adı yazar, kayıt eklenti önekli adı.
const sade = (ad) => ad.replace(/^\//, '').split(':').pop()

const metin = (icerik) =>
  typeof icerik === 'string' ? icerik : Array.isArray(icerik) ? icerik.map((c) => (c && typeof c.text === 'string' ? c.text : '')).join(' ') : null

// Claude Code bir projenin kayıtlarını, yolundaki '/' ve '.' yerine '-' yazılmış klasörde tutar; worktree'ler aynı
// önekle başlar (…-gmim-system--claude-worktrees-…). Repo kökünden türetilir, makineye bağlı sabit yok.
export const kayitOneki = (repoKoku) => repoKoku.replace(/[/.]/g, '-')

export function kayitCoz(jsonl, ad) {
  let istem = null
  let asistan = false
  const cagrilan = []
  jsonl.split('\n').forEach((s, i) => {
    if (!s.trim()) return
    let o
    try {
      o = JSON.parse(s)
    } catch {
      throw new Error(`${ad}:${i + 1}: satır JSON değil; kayıt biçimi değişmiş olabilir`)
    }
    const m = o?.message
    if (o?.type === 'user' && istem === null) {
      istem = metin(m?.content)
      if (istem === null) throw new Error(`${ad}:${i + 1}: ilk kullanıcı iletisinin içeriği tanınmadı`)
    }
    if (o?.type === 'assistant') {
      asistan = true
      if (!Array.isArray(m?.content)) throw new Error(`${ad}:${i + 1}: asistan iletisinin içeriği dizi değil`)
      for (const c of m.content) {
        if (c?.type !== 'tool_use' || c.name !== 'Skill') continue
        if (typeof c.input?.skill !== 'string') throw new Error(`${ad}:${i + 1}: Skill çağrısında input.skill yok`)
        cagrilan.push(sade(c.input.skill))
      }
    }
  })
  if (istem === null) throw new Error(`${ad}: kullanıcı iletisi (istem) bulunamadı; kayıt biçimi değişmiş olabilir`)
  if (!asistan) throw new Error(`${ad}: hiç asistan iletisi yok; kayıt biçimi değişmiş olabilir`)
  const gorulen = new Set()
  const biletler = []
  for (const [, is, no] of istem.matchAll(BILET)) {
    if (gorulen.has(`${is}/${no}`)) continue
    gorulen.add(`${is}/${no}`)
    biletler.push({ is, no })
  }
  return { biletler, cagrilan }
}

export function skillSirasi(bilet, ad) {
  const satir = bilet.split('\n').find((s) => s.startsWith('Skill sırası:'))
  if (!satir) throw new Error(`${ad}: "Skill sırası:" satırı yok`)
  const adlar = [...satir.replace(/\([^)]*\)/g, '').matchAll(/`([^`]+)`/g)].map(([, s]) => sade(s))
  if (!adlar.length) throw new Error(`${ad}: "Skill sırası:" satırında skill adı yok`)
  return adlar
}

export function karsilastir(beklenen, cagrilar) {
  const cagrilan = [...new Set(cagrilar)]
  return {
    cagrilan,
    eksik: beklenen.filter((s) => !cagrilan.includes(s)),
    fazla: cagrilan.filter((s) => !beklenen.includes(s)),
  }
}
